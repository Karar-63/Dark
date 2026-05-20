import { EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

const afkVoiceTimers = new Map();
const afkVoiceData = new Map();

export default {
  name: 'voiceStateUpdate',
  once: false,
  async execute(oldState, newState, client) {
    const member = newState.member || oldState.member;
    if (!member || member.user.bot) return;

    const guild = newState.guild || oldState.guild;
    const afkChannel = guild.afkChannel;
    const key = `${guild.id}-${member.id}`;

    // ─── دخل قناة صوتية ───
    if (!oldState.channelId && newState.channelId) {
      afkVoiceData.set(key, { joinedAt: Date.now(), channelId: newState.channelId });
    }

    // ─── غادر قناة صوتية ───
    if (oldState.channelId && !newState.channelId) {
      if (afkVoiceTimers.has(key)) {
        clearTimeout(afkVoiceTimers.get(key));
        afkVoiceTimers.delete(key);
      }
      afkVoiceData.delete(key);
    }

    // ─── نظام AFK الصوتي المحسّن ───
    if (!afkChannel) return;

    // دخل قناة AFK
    if (newState.channelId === afkChannel.id && oldState.channelId !== afkChannel.id) {
      const afkTimeout = (guild.afkTimeout || 300) * 1000;

      const timer = setTimeout(async () => {
        try {
          const freshMember = await guild.members.fetch(member.id);
          if (freshMember.voice.channelId !== afkChannel.id) return;

          await freshMember.voice.disconnect('فصل تلقائي — AFK');

          const config = db.config.get(guild.id);
          const logCh = config.logChannel ? guild.channels.cache.get(config.logChannel) : null;

          if (logCh) {
            const joinData = afkVoiceData.get(key);
            const inAfkSince = joinData ? Math.floor((Date.now() - joinData.joinedAt) / 60000) : '؟';

            await logCh.send({ embeds: [new EmbedBuilder()
              .setColor(0xFF6B35)
              .setTitle('💤 فصل AFK تلقائي')
              .setThumbnail(member.user.displayAvatarURL())
              .addFields(
                { name: '👤 العضو', value: `${member.user.tag}`, inline: true },
                { name: '⏱️ مدة الغياب', value: `${inAfkSince} دقيقة`, inline: true }
              )
              .setTimestamp()] });
          }
        } catch {}

        afkVoiceTimers.delete(key);
        afkVoiceData.delete(key);
      }, afkTimeout);

      afkVoiceTimers.set(key, timer);

      // إشعار العضو
      try {
        await member.user.send({ embeds: [new EmbedBuilder()
          .setColor(0xFF6B35)
          .setTitle('💤 أنت في قناة AFK')
          .setDescription(`أنت في قناة AFK في **${guild.name}**\nسيتم فصلك تلقائياً إذا بقيت ${Math.floor((guild.afkTimeout || 300) / 60)} دقيقة`)
          .setTimestamp()] });
      } catch {}
    }

    // غادر قناة AFK
    if (oldState.channelId === afkChannel.id && newState.channelId !== afkChannel.id) {
      if (afkVoiceTimers.has(key)) {
        clearTimeout(afkVoiceTimers.get(key));
        afkVoiceTimers.delete(key);
      }
    }

    // ─── كتم صوت تلقائي عند التحدث وحده ───
    if (newState.channelId && newState.channel) {
      const ch = newState.channel;
      if (ch.members.size === 1 && newState.selfDeaf) {
        // عضو وحيد ومكتوم — لا حاجة لفعل شيء
      }
    }
  }
};

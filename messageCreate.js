import { EmbedBuilder } from 'discord.js';
import { db, xpForLevel } from '../utils/db.js';

const spamTracker = new Map();
const URL_REGEX = /https?:\/\/[^\s]+/gi;
const INVITE_REGEX = /(discord\.gg|discord\.com\/invite)\/\S+/gi;

export default {
  name: 'messageCreate',
  once: false,
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;

    const authorKey = `${message.guild.id}-${message.author.id}`;

    // ─── AFK رجوع ───
    if (client.afkUsers.has(authorKey)) {
      const afkData = client.afkUsers.get(authorKey);
      client.afkUsers.delete(authorKey);
      try { await message.member.setNickname(afkData.originalName); } catch {}

      const elapsed = Math.floor((Date.now() - afkData.time) / 1000);
      const timeStr = elapsed < 60 ? `${elapsed} ثانية` : elapsed < 3600 ? `${Math.floor(elapsed / 60)} دقيقة` : `${Math.floor(elapsed / 3600)} ساعة`;
      const embed = new EmbedBuilder().setColor(0x00FF7F).setDescription(`✅ ${message.author} مرحباً بعودتك! تم إلغاء AFK — كنت غائباً **${timeStr}**`);
      message.channel.send({ embeds: [embed] }).then(m => setTimeout(() => m.delete().catch(() => {}), 5000));
    }

    // ─── AFK ذكر ───
    if (message.mentions.members?.size) {
      for (const [, member] of message.mentions.members) {
        const targetKey = `${message.guild.id}-${member.id}`;
        if (client.afkUsers.has(targetKey)) {
          const d = client.afkUsers.get(targetKey);
          const elapsed = Math.floor((Date.now() - d.time) / 1000);
          const timeStr = elapsed < 60 ? `${elapsed} ثانية` : elapsed < 3600 ? `${Math.floor(elapsed / 60)} دقيقة` : `${Math.floor(elapsed / 3600)} ساعة`;
          const embed = new EmbedBuilder().setColor(0x808080).setDescription(`💤 **${member.displayName}** في وضع AFK منذ **${timeStr}**\n📋 السبب: ${d.reason}`);
          message.channel.send({ embeds: [embed] }).then(m => setTimeout(() => m.delete().catch(() => {}), 8000));
        }
      }
    }

    // ─── أوتو-مود ───
    const automod = db.automod.get(message.guild.id);
    const member = message.member;
    const ismod = member?.permissions?.has('ManageMessages');

    if (!ismod) {
      // ضد الكلمات المحظورة
      if (automod.badWords.length > 0) {
        const content = message.content.toLowerCase();
        if (automod.badWords.some(w => content.includes(w))) {
          await message.delete().catch(() => {});
          const warn = await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription(`⚠️ ${message.author}، رسالتك تحتوي على كلمات محظورة!`)] });
          setTimeout(() => warn.delete().catch(() => {}), 4000);
          await logAutomod(message, 'كلمة محظورة', message.content, client, automod);
          return;
        }
      }

      // ضد الروابط الدعوية
      if (automod.antiLinks && INVITE_REGEX.test(message.content)) {
        await message.delete().catch(() => {});
        const warn = await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription(`🔗 ${message.author}، لا يُسمح بروابط الدعوة هنا!`)] });
        setTimeout(() => warn.delete().catch(() => {}), 4000);
        await logAutomod(message, 'رابط دعوة', message.content, client, automod);
        return;
      }

      // ضد السبام
      if (automod.antiSpam) {
        if (!spamTracker.has(authorKey)) spamTracker.set(authorKey, []);
        const timestamps = spamTracker.get(authorKey);
        const now = Date.now();
        timestamps.push(now);
        const recent = timestamps.filter(t => now - t < 5000);
        spamTracker.set(authorKey, recent);
        if (recent.length >= 6) {
          await message.delete().catch(() => {});
          try { await member.timeout(30000, 'سبام تلقائي'); } catch {}
          const warn = await message.channel.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription(`🚨 ${message.author}، تم كتمك 30 ثانية بسبب السبام!`)] });
          setTimeout(() => warn.delete().catch(() => {}), 5000);
          spamTracker.set(authorKey, []);
          await logAutomod(message, 'سبام', 'إرسال أكثر من 5 رسائل في 5 ثواني', client, automod);
          return;
        }
      }
    }

    // ─── نظام المستويات (XP) ───
    const xpCooldownKey = `xp-${authorKey}`;
    if (client.xpCooldown?.has(xpCooldownKey)) return;
    if (!client.xpCooldown) client.xpCooldown = new Set();
    client.xpCooldown.add(xpCooldownKey);
    setTimeout(() => client.xpCooldown.delete(xpCooldownKey), 60000);

    const lvl = db.levels.get(message.guild.id, message.author.id);
    const gained = Math.floor(Math.random() * 10) + 10;
    lvl.xp += gained;
    lvl.messages = (lvl.messages || 0) + 1;

    const needed = xpForLevel(lvl.level);
    if (lvl.xp >= needed) {
      lvl.xp -= needed;
      lvl.level += 1;
      db.levels.set(message.guild.id, message.author.id, lvl);

      const embed = new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle('⬆️ ترقية مستوى!')
        .setDescription(`${message.author} وصل للمستوى **${lvl.level}**! 🎉`)
        .setThumbnail(message.author.displayAvatarURL());

      message.channel.send({ embeds: [embed] }).then(m => setTimeout(() => m.delete().catch(() => {}), 8000));
    } else {
      db.levels.set(message.guild.id, message.author.id, lvl);
    }
  }
};

async function logAutomod(message, type, content, client, automod) {
  if (!automod.logChannel) return;
  try {
    const ch = await client.channels.fetch(automod.logChannel);
    await ch.send({ embeds: [new EmbedBuilder()
      .setColor(0xFF6B35)
      .setTitle(`🛡️ أوتو-مود: ${type}`)
      .addFields(
        { name: '👤 العضو', value: `${message.author.tag} (${message.author.id})`, inline: true },
        { name: '📍 القناة', value: `${message.channel}`, inline: true },
        { name: '📝 المحتوى', value: content.slice(0, 1000) }
      )
      .setTimestamp()] });
  } catch {}
}

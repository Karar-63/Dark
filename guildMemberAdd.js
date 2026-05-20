import { db } from '../utils/db.js';
import { buildWelcomeEmbed } from '../commands/ترحيب.js';

export default {
  name: 'guildMemberAdd',
  once: false,
  async execute(member, client) {
    const guild = member.guild;
    const cfg   = db.config.get(guild.id);

    // ─── رتبة تلقائية ───
    if (cfg.autoRole?.enabled && cfg.autoRole.roleId) {
      const role = guild.roles.cache.get(cfg.autoRole.roleId);
      if (role) member.roles.add(role).catch(() => {});
    }

    // ─── نظام الترحيب المُعَدّ بـ /ترحيب تفعيل ───
    const wCfg = cfg.welcome;
    if (wCfg?.enabled && wCfg.channelId) {
      const ch = guild.channels.cache.get(wCfg.channelId);
      if (ch) {
        try {
          const embed = buildWelcomeEmbed(member, guild, wCfg);
          await ch.send({ embeds: [embed] });
        } catch {}
        return;
      }
    }

    // ─── ترحيب تلقائي إذا لم يُعَدّ النظام ───
    const fallbackCh = guild.channels.cache.find(
      c => c.type === 0 && (
        c.name.includes('welcome') || c.name.includes('ترحيب') ||
        c.name.includes('اهلا')   || c.name.includes('general') ||
        c.name.includes('عام')
      )
    );
    if (!fallbackCh) return;

    const { EmbedBuilder } = await import('discord.js');
    const embed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('👋 عضو جديد!')
      .setDescription(`أهلاً وسهلاً **${member.user.username}** في سيرفر **${guild.name}**! 🎉`)
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '👤 العضو',      value: `${member}`,                inline: true },
        { name: '🆔 الآيدي',     value: member.id,                  inline: true },
        { name: '👥 العضو رقم',  value: `${guild.memberCount}`,     inline: true },
        { name: '📅 الحساب منشأ', value: `<t:${Math.floor(member.user.createdTimestamp/1000)}:R>` }
      )
      .setFooter({ text: guild.name, iconURL: guild.iconURL() })
      .setTimestamp();

    fallbackCh.send({ embeds: [embed] }).catch(() => {});
  }
};

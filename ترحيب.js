import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ترحيب')
    .setNameLocalizations({ 'en-US': 'welcome' })
    .setDescription('إعداد نظام الترحيب بالأعضاء الجدد')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand(s => s
      .setName('تفعيل')
      .setDescription('تفعيل الترحيب وضبط القناة')
      .addChannelOption(o => o.setName('القناة').setDescription('قناة الترحيب').setRequired(true))
      .addStringOption(o => o.setName('الرسالة').setDescription('رسالة الترحيب — استخدم {user} {server} {count}').setRequired(false))
      .addStringOption(o => o.setName('اللون').setDescription('لون الإمبد hex مثال: #57F287').setRequired(false))
      .addStringOption(o => o.setName('الصورة').setDescription('رابط صورة بانر للترحيب').setRequired(false))
    )
    .addSubcommand(s => s.setName('تعطيل').setDescription('إيقاف رسائل الترحيب'))
    .addSubcommand(s => s.setName('عرض').setDescription('عرض إعدادات الترحيب الحالية'))
    .addSubcommand(s => s
      .setName('اختبار')
      .setDescription('إرسال رسالة ترحيب تجريبية')
    ),

  async execute(interaction) {
    const sub  = interaction.options.getSubcommand();
    const cfg  = db.config.get(interaction.guild.id);
    const wCfg = cfg.welcome || {};

    if (sub === 'تفعيل') {
      const channel = interaction.options.getChannel('القناة');
      const msg     = interaction.options.getString('الرسالة') || 'أهلاً وسهلاً {user} في سيرفر **{server}**! 🎉 أنت العضو رقم **{count}**';
      const color   = interaction.options.getString('اللون') || '#57F287';
      const image   = interaction.options.getString('الصورة') || null;

      db.config.set(interaction.guild.id, {
        welcome: { enabled: true, channelId: channel.id, message: msg, color, image }
      });

      await interaction.reply({ embeds: [new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('✅ تم تفعيل الترحيب')
        .addFields(
          { name: '📍 القناة',     value: `${channel}`,   inline: true },
          { name: '🎨 اللون',      value: color,           inline: true },
          { name: '📝 الرسالة',    value: msg },
          { name: '🖼️ الصورة',    value: image || 'بدون صورة', inline: true }
        )
        .setFooter({ text: 'الكلمات المتاحة: {user} {server} {count} {username}' })
        .setTimestamp()], flags: 64 });
    }

    else if (sub === 'تعطيل') {
      db.config.set(interaction.guild.id, { welcome: { ...wCfg, enabled: false } });
      await interaction.reply({ content: '✅ تم تعطيل نظام الترحيب.', flags: 64 });
    }

    else if (sub === 'عرض') {
      if (!wCfg.channelId)
        return interaction.reply({ content: '❌ الترحيب غير مُعَدّ بعد. استخدم /ترحيب تفعيل', flags: 64 });

      await interaction.reply({ embeds: [new EmbedBuilder()
        .setColor(wCfg.color ? parseInt(wCfg.color.replace('#',''), 16) : 0x57F287)
        .setTitle('👋 إعدادات الترحيب')
        .addFields(
          { name: '🔘 الحالة',     value: wCfg.enabled ? '✅ مفعّل' : '❌ معطّل', inline: true },
          { name: '📍 القناة',     value: `<#${wCfg.channelId}>`,                  inline: true },
          { name: '🎨 اللون',      value: wCfg.color || '—',                       inline: true },
          { name: '📝 الرسالة',    value: wCfg.message || '—' },
          { name: '🖼️ الصورة',    value: wCfg.image  || 'بدون', inline: true }
        )
        .setTimestamp()], flags: 64 });
    }

    else if (sub === 'اختبار') {
      if (!wCfg.channelId || !wCfg.enabled)
        return interaction.reply({ content: '❌ فعّل الترحيب أولاً بـ /ترحيب تفعيل', flags: 64 });

      const ch = interaction.guild.channels.cache.get(wCfg.channelId);
      if (!ch) return interaction.reply({ content: '❌ القناة المحددة غير موجودة', flags: 64 });

      const embed = buildWelcomeEmbed(interaction.member, interaction.guild, wCfg);
      await ch.send({ embeds: [embed] });
      await interaction.reply({ content: `✅ تم إرسال رسالة ترحيب تجريبية في ${ch}`, flags: 64 });
    }
  }
};

export function buildWelcomeEmbed(member, guild, wCfg) {
  const color   = wCfg.color  ? parseInt(wCfg.color.replace('#',''), 16) : 0x57F287;
  const rawMsg  = wCfg.message || 'أهلاً وسهلاً {user} في **{server}**! 🎉 أنت العضو رقم **{count}**';
  const message = rawMsg
    .replace(/{user}/g,     `<@${member.id}>`)
    .replace(/{username}/g, member.user.username)
    .replace(/{server}/g,   guild.name)
    .replace(/{count}/g,    guild.memberCount.toString());

  const embed = new EmbedBuilder()
    .setColor(color)
    .setTitle(`👋 عضو جديد في ${guild.name}!`)
    .setDescription(message)
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: '👤 العضو',    value: `${member}`,                                    inline: true },
      { name: '🆔 الآيدي',   value: member.id,                                       inline: true },
      { name: '👥 العدد',    value: `${guild.memberCount}`,                          inline: true },
      { name: '📅 الحساب',   value: `<t:${Math.floor(member.user.createdTimestamp/1000)}:R>`, inline: false }
    )
    .setFooter({ text: guild.name, iconURL: guild.iconURL() })
    .setTimestamp();

  if (wCfg.image) embed.setImage(wCfg.image);
  return embed;
}

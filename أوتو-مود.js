import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('أوتو-مود')
    .setNameLocalizations({ 'en-US': 'automod' })
    .setDescription('إعداد نظام الأوتو-مود')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('عرض').setDescription('عرض إعدادات الأوتو-مود الحالية'))
    .addSubcommand(s => s.setName('ضد-السبام').setDescription('تفعيل/تعطيل الحماية من السبام')
      .addBooleanOption(o => o.setName('الحالة').setDescription('تفعيل أو تعطيل').setRequired(true)))
    .addSubcommand(s => s.setName('ضد-الروابط').setDescription('تفعيل/تعطيل حذف الروابط')
      .addBooleanOption(o => o.setName('الحالة').setDescription('تفعيل أو تعطيل').setRequired(true)))
    .addSubcommand(s => s.setName('كلمات-محظورة').setDescription('إضافة كلمة محظورة')
      .addStringOption(o => o.setName('الكلمة').setDescription('الكلمة المراد حظرها').setRequired(true)))
    .addSubcommand(s => s.setName('قناة-السجل').setDescription('تحديد قناة سجل الأوتو-مود')
      .addChannelOption(o => o.setName('القناة').setDescription('قناة السجل').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const cfg = db.automod.get(interaction.guild.id);

    if (sub === 'عرض') {
      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('🛡️ إعدادات الأوتو-مود')
        .addFields(
          { name: '🚫 ضد السبام', value: cfg.antiSpam ? '✅ مفعّل' : '❌ معطّل', inline: true },
          { name: '🔗 ضد الروابط', value: cfg.antiLinks ? '✅ مفعّل' : '❌ معطّل', inline: true },
          { name: '🤬 الكلمات المحظورة', value: cfg.badWords.length > 0 ? cfg.badWords.join(', ') : 'لا توجد', inline: false },
          { name: '📋 قناة السجل', value: cfg.logChannel ? `<#${cfg.logChannel}>` : 'لم تُحدد', inline: true }
        )
        .setTimestamp();
      return interaction.reply({ embeds: [embed], flags: 64 });
    }

    if (sub === 'ضد-السبام') {
      cfg.antiSpam = interaction.options.getBoolean('الحالة');
      db.automod.set(interaction.guild.id, cfg);
      return interaction.reply({ content: `✅ الحماية من السبام: ${cfg.antiSpam ? 'مفعّلة' : 'معطّلة'}`, flags: 64 });
    }

    if (sub === 'ضد-الروابط') {
      cfg.antiLinks = interaction.options.getBoolean('الحالة');
      db.automod.set(interaction.guild.id, cfg);
      return interaction.reply({ content: `✅ حذف الروابط: ${cfg.antiLinks ? 'مفعّل' : 'معطّل'}`, flags: 64 });
    }

    if (sub === 'كلمات-محظورة') {
      const word = interaction.options.getString('الكلمة').toLowerCase();
      if (!cfg.badWords.includes(word)) cfg.badWords.push(word);
      db.automod.set(interaction.guild.id, cfg);
      return interaction.reply({ content: `✅ تمت إضافة \`${word}\` للكلمات المحظورة`, flags: 64 });
    }

    if (sub === 'قناة-السجل') {
      const ch = interaction.options.getChannel('القناة');
      cfg.logChannel = ch.id;
      db.automod.set(interaction.guild.id, cfg);
      return interaction.reply({ content: `✅ تم تحديد ${ch} كقناة سجل الأوتو-مود`, flags: 64 });
    }
  }
};

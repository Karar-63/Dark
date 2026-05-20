import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('إعداد-اللوقز')
    .setNameLocalizations({ 'en-US': 'setlogs' })
    .setDescription('تحديد قناة السجلات (لوقز) للسيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addChannelOption(o => o.setName('القناة').setDescription('قناة السجلات').setRequired(true)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('القناة');
    db.config.set(interaction.guild.id, { logChannel: channel.id });

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('📋 قناة السجلات')
      .setDescription(`✅ تم تحديد ${channel} كقناة السجلات\n\nستظهر فيها:\n• انضمام/مغادرة الأعضاء\n• حذف/تعديل الرسائل\n• الدخول/الخروج من الصوت\n• قرارات الإشراف`)
      .setTimestamp()] });
  }
};

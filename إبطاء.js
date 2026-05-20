import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('إبطاء')
    .setNameLocalizations({ 'en-US': 'slowmode' })
    .setDescription('تفعيل وضع التأخير في القناة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption(o => o.setName('الثواني').setDescription('مدة الانتظار بالثواني (0 = إيقاف)').setMinValue(0).setMaxValue(21600).setRequired(true))
    .addChannelOption(o => o.setName('القناة').setDescription('القناة المستهدفة (الحالية إذا فارغ)').setRequired(false)),

  async execute(interaction) {
    const secs = interaction.options.getInteger('الثواني');
    const channel = interaction.options.getChannel('القناة') || interaction.channel;

    await channel.setRateLimitPerUser(secs);

    const desc = secs === 0
      ? `✅ تم إيقاف وضع التأخير في ${channel}`
      : `⏱️ تم تفعيل التأخير في ${channel} — كل عضو ينتظر **${secs} ثانية** بين كل رسالة`;

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(secs === 0 ? 0x57F287 : 0xFFA500)
      .setTitle('⏱️ وضع الإبطاء')
      .setDescription(desc)
      .setTimestamp()] });
  }
};

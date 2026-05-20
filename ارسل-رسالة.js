import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('ارسل-رسالة')
    .setNameLocalizations({ 'en-US': 'send-message' })
    .setDescription('البوت يرسل رسالة أو إمبد لقناة معينة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addChannelOption(o => o.setName('القناة').setDescription('القناة المستهدفة').addChannelTypes(ChannelType.GuildText).setRequired(true))
    .addStringOption(o => o.setName('الرسالة').setDescription('نص الرسالة').setRequired(true))
    .addStringOption(o => o.setName('العنوان').setDescription('عنوان الإمبد (اختياري — إذا فارغ ترسل رسالة عادية)').setRequired(false))
    .addStringOption(o => o.setName('اللون').setDescription('لون الإمبد hex مثال: #5865F2').setRequired(false))
    .addStringOption(o => o.setName('الصورة').setDescription('رابط صورة تُضاف في الإمبد').setRequired(false)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('القناة');
    const text    = interaction.options.getString('الرسالة');
    const title   = interaction.options.getString('العنوان');
    const colorHex= interaction.options.getString('اللون') || '#5865F2';
    const image   = interaction.options.getString('الصورة');

    if (!channel.permissionsFor(interaction.guild.members.me).has(PermissionFlagsBits.SendMessages)) {
      return interaction.reply({ content: `❌ ليس لديّ صلاحية الإرسال في ${channel}`, flags: 64 });
    }

    try {
      if (title) {
        // إرسال كـ إمبد
        const color = parseInt(colorHex.replace('#', ''), 16) || 0x5865F2;
        const embed = new EmbedBuilder()
          .setColor(color)
          .setTitle(title)
          .setDescription(text)
          .setFooter({ text: `بواسطة: ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() })
          .setTimestamp();
        if (image) embed.setImage(image);
        await channel.send({ embeds: [embed] });
      } else {
        await channel.send(text);
      }

      await interaction.reply({ embeds: [new EmbedBuilder()
        .setColor(0x57F287)
        .setDescription(`✅ تم إرسال الرسالة في ${channel} بنجاح`)
        .setTimestamp()], flags: 64 });

    } catch (err) {
      await interaction.reply({ content: `❌ فشل الإرسال: ${err.message}`, flags: 64 });
    }
  }
};

import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('تغيير-اسم-البوت')
    .setNameLocalizations({ 'en-US': 'change-bot-name' })
    .setDescription('تغيير اسم البوت (يتطلب صلاحية إدارة السيرفر)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o =>
      o.setName('الاسم')
       .setDescription('الاسم الجديد للبوت')
       .setRequired(true)
       .setMinLength(2)
       .setMaxLength(32)
    ),

  async execute(interaction, client) {
    const newName = interaction.options.getString('الاسم');
    const oldName = client.user.username;

    await interaction.deferReply({ flags: 64 });

    try {
      await client.user.setUsername(newName);
      await interaction.editReply({ embeds: [new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('✅ تم تغيير اسم البوت')
        .setThumbnail(client.user.displayAvatarURL())
        .addFields(
          { name: '📝 الاسم القديم', value: `\`${oldName}\``, inline: true },
          { name: '✨ الاسم الجديد', value: `\`${newName}\``, inline: true },
        )
        .setFooter({ text: `بواسطة: ${interaction.user.username}` })
        .setTimestamp()] });
    } catch (err) {
      await interaction.editReply({
        content: `❌ فشل التغيير: \`${err.message}\`\n> ⚠️ Discord يسمح بتغيير اسم البوت مرتين فقط كل ساعة.`
      });
    }
  }
};

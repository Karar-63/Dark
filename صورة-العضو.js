import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('صورة-العضو')
    .setNameLocalizations({ 'en-US': 'avatar' })
    .setDescription('عرض صورة بروفايل عضو بجودة عالية')
    .addUserOption(o => o.setName('العضو').setDescription('العضو (اتركه فارغاً لعرض صورتك)').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو') || interaction.member;
    const user = target.user;

    const globalAvatar = user.displayAvatarURL({ size: 4096, extension: 'png' });
    const serverAvatar = target.displayAvatarURL({ size: 4096, extension: 'png' });

    const embed = new EmbedBuilder()
      .setColor(target.displayHexColor !== '#000000' ? target.displayHexColor : '#5865F2')
      .setTitle(`🖼️ صورة ${user.username}`)
      .setImage(serverAvatar)
      .addFields(
        { name: '🌐 صورة الحساب', value: `[اضغط هنا](${globalAvatar})`, inline: true },
        { name: '🏠 صورة السيرفر', value: serverAvatar !== globalAvatar ? `[اضغط هنا](${serverAvatar})` : 'نفس صورة الحساب', inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

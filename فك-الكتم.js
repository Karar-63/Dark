import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('فك-الكتم')
    .setNameLocalizations({ 'en-US': 'unmute' })
    .setDescription('فك كتم عضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt =>
      opt.setName('العضو').setDescription('العضو المراد فك كتمه').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');

    if (!target) return interaction.reply({ content: '❌ العضو غير موجود.', flags: 64 });
    if (!target.isCommunicationDisabled()) return interaction.reply({ content: '❌ هذا العضو غير مكتوم.', flags: 64 });

    await target.timeout(null);

    const embed = new EmbedBuilder()
      .setColor(0x00FF7F)
      .setTitle('🔊 تم فك الكتم')
      .addFields(
        { name: '👤 العضو', value: `${target.user.tag}`, inline: true },
        { name: '🛡️ المشرف', value: `${interaction.user.tag}`, inline: true }
      )
      .setThumbnail(target.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

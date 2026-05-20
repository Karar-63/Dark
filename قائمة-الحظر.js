import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('قائمة-الحظر')
    .setNameLocalizations({ 'en-US': 'banlist' })
    .setDescription('عرض قائمة المحظورين في السيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  async execute(interaction) {
    await interaction.deferReply({ flags: 64 });

    const bans = await interaction.guild.bans.fetch();

    if (bans.size === 0) {
      return interaction.editReply('✅ لا يوجد أحد محظور في السيرفر.');
    }

    const banList = [...bans.values()]
      .slice(0, 20)
      .map((ban, i) => `${i + 1}. **${ban.user.tag}** — ${ban.reason || 'لا سبب'}`)
      .join('\n');

    const embed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle(`🔨 قائمة المحظورين (${bans.size})`)
      .setDescription(banList + (bans.size > 20 ? `\n\n...و${bans.size - 20} آخرين` : ''))
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
};

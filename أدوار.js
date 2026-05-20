import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('أدوار')
    .setNameLocalizations({ 'en-US': 'role' })
    .setDescription('إضافة أو إزالة رتبة من عضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true))
    .addRoleOption(o => o.setName('الرتبة').setDescription('الرتبة المراد إضافتها/إزالتها').setRequired(true))
    .addStringOption(o => o.setName('العملية').setDescription('إضافة أو إزالة').addChoices(
      { name: 'إضافة ➕', value: 'add' },
      { name: 'إزالة ➖', value: 'remove' }
    ).setRequired(true)),

  async execute(interaction) {
    const member = interaction.options.getMember('العضو');
    const role = interaction.options.getRole('الرتبة');
    const action = interaction.options.getString('العملية');

    if (role.position >= interaction.guild.members.me.roles.highest.position)
      return interaction.reply({ content: '❌ هذه الرتبة أعلى من رتبتي!', flags: 64 });

    if (action === 'add') {
      await member.roles.add(role);
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x57F287)
        .setDescription(`✅ تم إضافة رتبة ${role} لـ ${member}`)
        .setTimestamp()] });
    } else {
      await member.roles.remove(role);
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xFF6B6B)
        .setDescription(`✅ تم إزالة رتبة ${role} من ${member}`)
        .setTimestamp()] });
    }
  }
};

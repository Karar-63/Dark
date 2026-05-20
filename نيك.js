import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('نيك')
    .setNameLocalizations({ 'en-US': 'nickname' })
    .setDescription('تغيير لقب عضو في السيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true))
    .addStringOption(o => o.setName('اللقب').setDescription('اللقب الجديد (فارغ = إزالة اللقب)').setRequired(false)),

  async execute(interaction) {
    const member = interaction.options.getMember('العضو');
    const nick = interaction.options.getString('اللقب') || null;

    if (!member.manageable) return interaction.reply({ content: '❌ لا أستطيع تغيير لقب هذا العضو', flags: 64 });

    await member.setNickname(nick);
    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0x5865F2)
      .setDescription(nick
        ? `✅ تم تغيير لقب ${member} إلى **${nick}**`
        : `✅ تم إزالة لقب ${member}`)
      .setTimestamp()] });
  }
};

import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('مسح')
    .setNameLocalizations({ 'en-US': 'purge' })
    .setDescription('مسح رسائل من القناة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(opt =>
      opt.setName('العدد').setDescription('عدد الرسائل (1-100)').setMinValue(1).setMaxValue(100).setRequired(true))
    .addUserOption(opt =>
      opt.setName('العضو').setDescription('مسح رسائل عضو معين فقط').setRequired(false)),

  async execute(interaction) {
    const amount = interaction.options.getInteger('العدد');
    const targetUser = interaction.options.getUser('العضو');

    await interaction.deferReply({ flags: 64 });

    let messages = await interaction.channel.messages.fetch({ limit: 100 });

    if (targetUser) {
      messages = messages.filter(m => m.author.id === targetUser.id);
    }

    const toDelete = [...messages.values()].slice(0, amount);
    const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
    const deletable = toDelete.filter(m => m.createdTimestamp > twoWeeksAgo);

    if (deletable.length === 0) {
      return interaction.editReply('❌ لا توجد رسائل قابلة للحذف (أقدم من أسبوعين).');
    }

    const deleted = await interaction.channel.bulkDelete(deletable, true);

    const embed = new EmbedBuilder()
      .setColor(0x00BFFF)
      .setTitle('🗑️ تم المسح')
      .setDescription(`تم حذف **${deleted.size}** رسالة${targetUser ? ` من ${targetUser.tag}` : ''} بواسطة ${interaction.user.tag}`)
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
};

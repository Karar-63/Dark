import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('كيك')
    .setNameLocalizations({ 'en-US': 'kick' })
    .setDescription('طرد عضو من السيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption(opt =>
      opt.setName('العضو').setDescription('العضو المراد طرده').setRequired(true))
    .addStringOption(opt =>
      opt.setName('السبب').setDescription('سبب الطرد').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const reason = interaction.options.getString('السبب') || 'لم يُحدد سبب';

    if (!target) return interaction.reply({ content: '❌ العضو غير موجود في السيرفر.', flags: 64 });
    if (!target.kickable) return interaction.reply({ content: '❌ لا أستطيع طرد هذا العضو (صلاحياته أعلى مني).', flags: 64 });
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ لا تقدر تطرد نفسك!', flags: 64 });

    await target.kick(reason);

    const embed = new EmbedBuilder()
      .setColor(0xFF6B35)
      .setTitle('👢 تم الطرد')
      .addFields(
        { name: '👤 العضو', value: `${target.user.tag}`, inline: true },
        { name: '🛡️ المشرف', value: `${interaction.user.tag}`, inline: true },
        { name: '📋 السبب', value: reason }
      )
      .setThumbnail(target.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    try {
      await target.user.send(`**تم طردك من سيرفر ${interaction.guild.name}**\nالسبب: ${reason}`);
    } catch {}
  }
};

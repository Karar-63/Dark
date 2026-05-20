import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('كتم')
    .setNameLocalizations({ 'en-US': 'mute' })
    .setDescription('كتم عضو مؤقتاً (timeout)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(opt =>
      opt.setName('العضو').setDescription('العضو المراد كتمه').setRequired(true))
    .addIntegerOption(opt =>
      opt.setName('المدة').setDescription('المدة بالدقائق').setMinValue(1).setMaxValue(40320).setRequired(true))
    .addStringOption(opt =>
      opt.setName('السبب').setDescription('سبب الكتم').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const duration = interaction.options.getInteger('المدة');
    const reason = interaction.options.getString('السبب') || 'لم يُحدد سبب';

    if (!target) return interaction.reply({ content: '❌ العضو غير موجود.', flags: 64 });
    if (!target.moderatable) return interaction.reply({ content: '❌ لا أستطيع كتم هذا العضو.', flags: 64 });

    await target.timeout(duration * 60 * 1000, reason);

    const embed = new EmbedBuilder()
      .setColor(0xFFA500)
      .setTitle('🔇 تم الكتم')
      .addFields(
        { name: '👤 العضو', value: `${target.user.tag}`, inline: true },
        { name: '🛡️ المشرف', value: `${interaction.user.tag}`, inline: true },
        { name: '⏱️ المدة', value: `${duration} دقيقة`, inline: true },
        { name: '📋 السبب', value: reason }
      )
      .setThumbnail(target.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    try {
      await target.user.send(`**تم كتمك في سيرفر ${interaction.guild.name}**\nالمدة: ${duration} دقيقة\nالسبب: ${reason}`);
    } catch {}
  }
};

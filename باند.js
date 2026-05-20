import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('باند')
    .setNameLocalizations({ 'en-US': 'ban' })
    .setDescription('حظر عضو من السيرفر')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(opt =>
      opt.setName('العضو').setDescription('العضو المراد حظره').setRequired(true))
    .addStringOption(opt =>
      opt.setName('السبب').setDescription('سبب الحظر').setRequired(false))
    .addIntegerOption(opt =>
      opt.setName('حذف_الرسائل').setDescription('حذف رسائل آخر كم يوم (0-7)').setMinValue(0).setMaxValue(7).setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const reason = interaction.options.getString('السبب') || 'لم يُحدد سبب';
    const days = interaction.options.getInteger('حذف_الرسائل') ?? 0;

    if (!target) return interaction.reply({ content: '❌ العضو غير موجود في السيرفر.', flags: 64 });
    if (!target.bannable) return interaction.reply({ content: '❌ لا أستطيع حظر هذا العضو (صلاحياته أعلى مني).', flags: 64 });
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ لا تقدر تحظر نفسك!', flags: 64 });

    try {
      await target.user.send(`**تم حظرك من سيرفر ${interaction.guild.name}**\nالسبب: ${reason}`);
    } catch {}

    await target.ban({ reason, deleteMessageSeconds: days * 86400 });

    const embed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('🔨 تم الحظر')
      .addFields(
        { name: '👤 العضو', value: `${target.user.tag}`, inline: true },
        { name: '🛡️ المشرف', value: `${interaction.user.tag}`, inline: true },
        { name: '📋 السبب', value: reason },
        { name: '🗑️ حذف الرسائل', value: `${days} يوم`, inline: true }
      )
      .setThumbnail(target.user.displayAvatarURL())
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

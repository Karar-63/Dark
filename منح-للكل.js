import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('منح-للكل')
    .setNameLocalizations({ 'en-US': 'give-all-role' })
    .setDescription('أعطِ رتبة لجميع الأعضاء أو اسحبها منهم (عملية ثقيلة)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(o =>
      o.setName('العملية').setDescription('إضافة أم سحب الرتبة').setRequired(true)
       .addChoices({ name: '➕ إضافة', value: 'add' }, { name: '➖ سحب', value: 'remove' }))
    .addRoleOption(o => o.setName('الرتبة').setDescription('الرتبة المراد إضافتها أو سحبها').setRequired(true))
    .addRoleOption(o => o.setName('فلتر-رتبة').setDescription('طبّق فقط على من عنده هذه الرتبة').setRequired(false)),

  async execute(interaction) {
    const op         = interaction.options.getString('العملية');
    const role       = interaction.options.getRole('الرتبة');
    const filterRole = interaction.options.getRole('فلتر-رتبة');

    if (role.position >= interaction.guild.members.me.roles.highest.position)
      return interaction.reply({ content: '❌ رتبة البوت أدنى من الرتبة المختارة! ارفع رتبة البوت.', flags: 64 });

    await interaction.deferReply();
    await interaction.guild.members.fetch();

    let members = interaction.guild.members.cache.filter(m => !m.user.bot);
    if (filterRole) members = members.filter(m => m.roles.cache.has(filterRole.id));

    let success = 0, fail = 0;
    const BATCH = 5;

    const arr = [...members.values()];
    for (let i = 0; i < arr.length; i += BATCH) {
      const batch = arr.slice(i, i + BATCH);
      await Promise.allSettled(batch.map(async m => {
        try {
          if (op === 'add')    await m.roles.add(role);
          else                  await m.roles.remove(role);
          success++;
        } catch { fail++; }
      }));
      if (i + BATCH < arr.length) await new Promise(r => setTimeout(r, 800));
    }

    await interaction.editReply({ embeds: [new EmbedBuilder()
      .setColor(success > 0 ? 0x57F287 : 0xFF6B6B)
      .setTitle(`${op === 'add' ? '➕' : '➖'} ${op === 'add' ? 'منح' : 'سحب'} الرتبة الجماعي`)
      .addFields(
        { name: '🏷️ الرتبة',   value: `${role}`,    inline: true },
        { name: '✅ نجح',       value: `${success}`, inline: true },
        { name: '❌ فشل',       value: `${fail}`,    inline: true },
        { name: '👥 الإجمالي', value: `${success+fail}`, inline: true },
      )
      .setTimestamp()] });
  }
};

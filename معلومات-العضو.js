import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('معلومات-العضو')
    .setNameLocalizations({ 'en-US': 'userinfo' })
    .setDescription('عرض معلومات عضو')
    .addUserOption(opt =>
      opt.setName('العضو').setDescription('العضو (اتركه فارغاً لعرض معلوماتك)').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو') || interaction.member;
    const user = target.user;

    const roles = target.roles.cache
      .filter(r => r.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => `<@&${r.id}>`)
      .slice(0, 10)
      .join(', ') || 'لا توجد رتب';

    const statusMap = { online: '🟢 متصل', idle: '🌙 غائب', dnd: '🔴 لا تزعج', offline: '⚫ غير متصل' };
    const status = statusMap[target.presence?.status || 'offline'];

    const embed = new EmbedBuilder()
      .setColor(target.displayHexColor !== '#000000' ? target.displayHexColor : '#5865F2')
      .setTitle(`👤 معلومات ${user.username}`)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: '🏷️ الاسم', value: user.tag, inline: true },
        { name: '🆔 الآيدي', value: user.id, inline: true },
        { name: '📡 الحالة', value: status, inline: true },
        { name: '📅 تاريخ الإنشاء', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '📥 تاريخ الانضمام', value: `<t:${Math.floor(target.joinedTimestamp / 1000)}:D>`, inline: true },
        { name: '🤖 بوت؟', value: user.bot ? 'نعم' : 'لا', inline: true },
        { name: `🏷️ الرتب (${target.roles.cache.size - 1})`, value: roles }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

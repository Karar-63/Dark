import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('مقياس-الحب')
    .setNameLocalizations({ 'en-US': 'lovemeter' })
    .setDescription('اعرف نسبة الحب بينك وبين عضو آخر 💕')
    .addUserOption(o => o.setName('العضو').setDescription('من تريد قياس الحب معه').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getUser('العضو');
    const seed = parseInt(interaction.user.id.slice(-4)) + parseInt(target.id.slice(-4));
    const percent = seed % 101;

    const bar = '█'.repeat(Math.floor(percent / 10)) + '░'.repeat(10 - Math.floor(percent / 10));
    const msg = percent >= 80 ? '💞 حب حقيقي!' : percent >= 60 ? '💕 علاقة رائعة' : percent >= 40 ? '🙂 فيه شيء' : percent >= 20 ? '😐 محتاج شغل' : '💔 ما في شيء';

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0xFF69B4)
      .setTitle('💘 مقياس الحب')
      .setDescription(`**${interaction.user.username}** ❤️ **${target.username}**\n\n\`[${bar}]\` **${percent}%**\n\n${msg}`)
      .setTimestamp()] });
  }
};

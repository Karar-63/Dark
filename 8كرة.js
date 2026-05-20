import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

const ANSWERS = [
  '✅ نعم بالتأكيد!', '✅ بكل تأكيد', '✅ يمكنك الاعتماد عليه',
  '✅ كما أراه، نعم', '✅ التوقعات جيدة', '🤔 الجواب غير واضح، حاول لاحقاً',
  '🤔 من الأفضل عدم الإجابة الآن', '🤔 لا أستطيع التنبؤ الآن', '🤔 ركّز واسأل مجدداً',
  '❌ لا تعتمد عليه', '❌ جوابي لا', '❌ التوقعات غير جيدة', '❌ مشكوك فيه جداً'
];

export default {
  data: new SlashCommandBuilder()
    .setName('8كرة')
    .setNameLocalizations({ 'en-US': 'eightball' })
    .setDescription('اسأل الكرة السحرية سؤالاً')
    .addStringOption(o => o.setName('السؤال').setDescription('سؤالك للكرة السحرية').setRequired(true)),

  async execute(interaction) {
    const q = interaction.options.getString('السؤال');
    const answer = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0x1a1a2e)
      .setTitle('🎱 الكرة السحرية')
      .addFields({ name: '❓ السؤال', value: q }, { name: '🔮 الجواب', value: answer })
      .setTimestamp()] });
  }
};

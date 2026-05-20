import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

const FORTUNES = [
  'اليوم يوم مميز، ستتحقق أمنية قريبة منك 🌟',
  'فرصة ذهبية تنتظرك، لا تتركها تفوت 💎',
  'ابتسامتك اليوم ستفتح لك أبواباً مغلقة 😊',
  'تجنب المجادلات اليوم، الصمت أحياناً ذهب 🤐',
  'الصبر مفتاحك اليوم، الخير قادم 🔑',
  'ستلتقي بشخص مهم سيغير مجرى أمور كثيرة 🤝',
  'المال يقترب منك، استعد لمفاجأة سارة 💰',
  'أكثر من شرب الماء، صحتك أغلى ما تملك 💧',
  'فكرتك الجديدة ستنجح، اتخذ الخطوة الأولى 🚀',
  'يوم هادئ ومريح، استمتع بأبسط الأشياء 🌸'
];

const COLORS = [0xFFD700, 0x57F287, 0x5865F2, 0xFF69B4, 0xFF6B35, 0x00CED1];
const LUCK = ['⭐⭐⭐⭐⭐ ممتاز!', '⭐⭐⭐⭐ جيد جداً', '⭐⭐⭐ متوسط', '⭐⭐ مقبول', '⭐ اليوم صعب قليلاً'];

export default {
  data: new SlashCommandBuilder()
    .setName('حظك-اليوم')
    .setNameLocalizations({ 'en-US': 'fortune' })
    .setDescription('اعرف ما يخبئه الحظ لك اليوم 🔮'),

  async execute(interaction) {
    const fortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    const luck = LUCK[Math.floor(Math.random() * LUCK.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const luckNum = Math.floor(Math.random() * 100) + 1;

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(color)
      .setTitle('🔮 حظك اليوم')
      .setDescription(`**${interaction.user.username}**، هذا ما تخبئه النجوم لك اليوم:\n\n*${fortune}*`)
      .addFields(
        { name: '🍀 درجة الحظ', value: luck, inline: true },
        { name: '🎲 رقم الحظ', value: `**${luckNum}**`, inline: true }
      )
      .setTimestamp()] });
  }
};

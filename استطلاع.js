import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';

const polls = new Map();

export default {
  data: new SlashCommandBuilder()
    .setName('استطلاع')
    .setNameLocalizations({ 'en-US': 'poll' })
    .setDescription('إنشاء استطلاع رأي')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(o => o.setName('السؤال').setDescription('سؤال الاستطلاع').setRequired(true))
    .addStringOption(o => o.setName('الخيار1').setDescription('الخيار الأول').setRequired(true))
    .addStringOption(o => o.setName('الخيار2').setDescription('الخيار الثاني').setRequired(true))
    .addStringOption(o => o.setName('الخيار3').setDescription('خيار ثالث اختياري').setRequired(false))
    .addStringOption(o => o.setName('الخيار4').setDescription('خيار رابع اختياري').setRequired(false))
    .addBooleanOption(o => o.setName('مجهول').setDescription('إخفاء هوية المصوتين').setRequired(false)),

  async execute(interaction) {
    const question = interaction.options.getString('السؤال');
    const opts = [
      interaction.options.getString('الخيار1'),
      interaction.options.getString('الخيار2'),
      interaction.options.getString('الخيار3'),
      interaction.options.getString('الخيار4'),
    ].filter(Boolean);
    const anonymous = interaction.options.getBoolean('مجهول') ?? true;

    const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];
    const pollId = Date.now().toString();

    polls.set(pollId, { votes: opts.map(() => []), anonymous });

    const desc = opts.map((o, i) => `${emojis[i]} **${o}**`).join('\n\n');
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`📊 ${question}`)
      .setDescription(desc)
      .setFooter({ text: `أنشأه: ${interaction.user.tag} | ${anonymous ? 'تصويت سري' : 'تصويت علني'}` })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      opts.map((_, i) => new ButtonBuilder()
        .setCustomId(`poll_${pollId}_${i}`)
        .setLabel(emojis[i])
        .setStyle(ButtonStyle.Secondary))
    );

    await interaction.reply({ embeds: [embed], components: [row] });
  },

  polls
};

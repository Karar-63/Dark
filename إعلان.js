import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('إعلان')
    .setNameLocalizations({ 'en-US': 'announce' })
    .setDescription('إرسال إعلان في قناة محددة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(opt =>
      opt.setName('العنوان').setDescription('عنوان الإعلان').setRequired(true))
    .addStringOption(opt =>
      opt.setName('النص').setDescription('نص الإعلان').setRequired(true))
    .addChannelOption(opt =>
      opt.setName('القناة').setDescription('القناة التي سيُرسل فيها الإعلان').setRequired(false))
    .addStringOption(opt =>
      opt.setName('اللون').setDescription('لون الإعلان (hex) مثال: #FF0000').setRequired(false))
    .addStringOption(opt =>
      opt.setName('الصورة').setDescription('رابط صورة للإعلان').setRequired(false))
    .addBooleanOption(opt =>
      opt.setName('منشن_الكل').setDescription('هل تريد منشن @everyone؟').setRequired(false)),

  async execute(interaction) {
    const title = interaction.options.getString('العنوان');
    const text = interaction.options.getString('النص');
    const channel = interaction.options.getChannel('القناة') || interaction.channel;
    const colorInput = interaction.options.getString('اللون') || '#5865F2';
    const image = interaction.options.getString('الصورة');
    const mentionAll = interaction.options.getBoolean('منشن_الكل') ?? false;

    const color = parseInt(colorInput.replace('#', ''), 16) || 0x5865F2;

    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle(`📢 ${title}`)
      .setDescription(text)
      .setFooter({ text: `أعلن عنه: ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
      .setTimestamp();

    if (image) embed.setImage(image);

    const content = mentionAll ? '@everyone' : null;

    await channel.send({ content, embeds: [embed] });
    await interaction.reply({ content: `✅ تم إرسال الإعلان في ${channel}`, flags: 64 });
  }
};

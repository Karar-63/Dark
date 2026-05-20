import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('نسخ-رسالة')
    .setNameLocalizations({ 'en-US': 'forward-message' })
    .setDescription('انسخ/أعد توجيه رسالة بالـ ID إلى قناة أخرى')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(o => o.setName('id-الرسالة').setDescription('الـ ID الخاص بالرسالة').setRequired(true))
    .addChannelOption(o => o.setName('القناة-الهدف').setDescription('القناة التي تُرسَل إليها').addChannelTypes(ChannelType.GuildText).setRequired(true))
    .addChannelOption(o => o.setName('القناة-المصدر').setDescription('القناة التي تحتوي الرسالة (الحالية إذا فارغ)').addChannelTypes(ChannelType.GuildText).setRequired(false)),

  async execute(interaction) {
    const msgId   = interaction.options.getString('id-الرسالة');
    const srcCh   = interaction.options.getChannel('القناة-المصدر') || interaction.channel;
    const dstCh   = interaction.options.getChannel('القناة-الهدف');

    try {
      const original = await srcCh.messages.fetch(msgId);

      const embed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setAuthor({ name: original.author.username, iconURL: original.author.displayAvatarURL() })
        .setDescription(original.content || '*رسالة بدون نص*')
        .addFields(
          { name: '📍 المصدر', value: `[اضغط للانتقال](${original.url})`, inline: true },
          { name: '🕐 التاريخ', value: `<t:${Math.floor(original.createdTimestamp/1000)}:F>`, inline: true },
        )
        .setTimestamp();

      if (original.attachments.size > 0) {
        const img = original.attachments.find(a => a.contentType?.startsWith('image/'));
        if (img) embed.setImage(img.url);
      }

      await dstCh.send({ embeds: [embed] });
      await interaction.reply({ content: `✅ تم نقل الرسالة إلى ${dstCh}`, flags: 64 });
    } catch (err) {
      await interaction.reply({ content: `❌ تعذّر جلب الرسالة: ${err.message}`, flags: 64 });
    }
  }
};

import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('رسالة-خاصة')
    .setNameLocalizations({ 'en-US': 'dm-member' })
    .setDescription('أرسل رسالة خاصة لعضو عن طريق البوت')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true))
    .addStringOption(o => o.setName('الرسالة').setDescription('نص الرسالة').setRequired(true))
    .addBooleanOption(o => o.setName('سري').setDescription('إخفاء اسم المُرسِل (البوت فقط)').setRequired(false)),

  async execute(interaction) {
    const target  = interaction.options.getUser('العضو');
    const text    = interaction.options.getString('الرسالة');
    const secret  = interaction.options.getBoolean('سري') ?? false;

    if (target.bot) return interaction.reply({ content: '❌ لا يمكن إرسال رسالة خاصة لبوت.', flags: 64 });

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`📩 رسالة من سيرفر ${interaction.guild.name}`)
      .setDescription(text)
      .setThumbnail(interaction.guild.iconURL())
      .setTimestamp();

    if (!secret) embed.setFooter({ text: `بواسطة: ${interaction.user.username}`, iconURL: interaction.user.displayAvatarURL() });

    try {
      await target.send({ embeds: [embed] });
      await interaction.reply({ embeds: [new EmbedBuilder()
        .setColor(0x57F287)
        .setDescription(`✅ تم إرسال الرسالة الخاصة لـ **${target.username}** بنجاح`)
        .setTimestamp()], flags: 64 });
    } catch {
      await interaction.reply({ content: `❌ تعذّر الإرسال — **${target.username}** أغلق الرسائل الخاصة.`, flags: 64 });
    }
  }
};

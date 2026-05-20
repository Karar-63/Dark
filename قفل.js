import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('قفل')
    .setNameLocalizations({ 'en-US': 'lock' })
    .setDescription('قفل قناة ومنع الأعضاء من الكتابة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addChannelOption(o => o.setName('القناة').setDescription('القناة المراد قفلها (الحالية إذا فارغ)').setRequired(false))
    .addStringOption(o => o.setName('السبب').setDescription('سبب القفل').setRequired(false)),

  async execute(interaction) {
    const channel = interaction.options.getChannel('القناة') || interaction.channel;
    const reason = interaction.options.getString('السبب') || 'لم يُحدد سبب';

    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('🔒 القناة مقفولة')
      .setDescription(`تم قفل ${channel}\n📋 السبب: ${reason}`)
      .setFooter({ text: `بواسطة: ${interaction.user.tag}` })
      .setTimestamp()] });
  }
};

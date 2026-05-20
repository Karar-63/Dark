import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('قفل-مؤقت')
    .setNameLocalizations({ 'en-US': 'temp-lock' })
    .setDescription('قفل القناة مؤقتاً ثم فتحها تلقائياً بعد مدة')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption(o => o.setName('الدقائق').setDescription('مدة القفل بالدقائق (1-60)').setRequired(true).setMinValue(1).setMaxValue(60))
    .addStringOption(o => o.setName('السبب').setDescription('سبب القفل').setRequired(false))
    .addChannelOption(o => o.setName('القناة').setDescription('القناة (الحالية إذا فارغ)').setRequired(false)),

  async execute(interaction) {
    const mins    = interaction.options.getInteger('الدقائق');
    const reason  = interaction.options.getString('السبب') || 'قفل مؤقت';
    const channel = interaction.options.getChannel('القناة') || interaction.channel;

    await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });

    const unlockAt = Math.floor((Date.now() + mins * 60000) / 1000);

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0xFF6B35)
      .setTitle('🔒 قفل مؤقت')
      .setDescription(`تم قفل ${channel} لمدة **${mins} دقيقة**`)
      .addFields(
        { name: '📋 السبب',         value: reason,          inline: true },
        { name: '🔓 يُفتح تلقائياً', value: `<t:${unlockAt}:R>`, inline: true },
      )
      .setFooter({ text: `بواسطة: ${interaction.user.username}` })
      .setTimestamp()] });

    setTimeout(async () => {
      try {
        await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: null });
        await channel.send({ embeds: [new EmbedBuilder()
          .setColor(0x57F287)
          .setDescription(`🔓 تم فتح القناة تلقائياً بعد انتهاء مدة القفل (${mins} دقيقة)`)] });
      } catch {}
    }, mins * 60000);
  }
};

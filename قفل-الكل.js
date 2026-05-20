import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ChannelType } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('قفل-الكل')
    .setNameLocalizations({ 'en-US': 'lockall' })
    .setDescription('قفل جميع القنوات النصية في السيرفر (حالة طوارئ)')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addStringOption(o => o.setName('السبب').setDescription('سبب القفل').setRequired(false)),

  async execute(interaction) {
    const reason = interaction.options.getString('السبب') || 'حالة طوارئ';
    await interaction.deferReply();

    const textChannels = interaction.guild.channels.cache.filter(c => c.type === ChannelType.GuildText);
    let count = 0;

    for (const [, ch] of textChannels) {
      try {
        await ch.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
        count++;
      } catch {}
    }

    const embed = new EmbedBuilder()
      .setColor(0xFF0000)
      .setTitle('🔒 تم قفل السيرفر')
      .setDescription(`تم قفل **${count}** قناة نصية`)
      .addFields(
        { name: '📋 السبب', value: reason },
        { name: '⚙️ بواسطة', value: interaction.user.tag }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    for (const [, ch] of textChannels) {
      if (ch.id !== interaction.channel.id) {
        ch.send({ embeds: [new EmbedBuilder().setColor(0xFF0000).setDescription(`🔒 **السيرفر في وضع القفل**\nالسبب: ${reason}`)] }).catch(() => {});
      }
    }
  }
};

import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('طرد-صوت')
    .setNameLocalizations({ 'en-US': 'vkick' })
    .setDescription('طرد عضو من القناة الصوتية')
    .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true))
    .addStringOption(o => o.setName('السبب').setDescription('سبب الطرد الصوتي').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const reason = interaction.options.getString('السبب') || 'لم يُحدد سبب';

    if (!target.voice.channelId)
      return interaction.reply({ content: '❌ هذا العضو غير موجود في قناة صوتية', flags: 64 });

    const channelName = target.voice.channel.name;
    await target.voice.disconnect(reason);

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0xFF6B35)
      .setTitle('🎤 طرد صوتي')
      .addFields(
        { name: '👤 العضو', value: target.user.tag, inline: true },
        { name: '🔊 القناة', value: channelName, inline: true },
        { name: '📋 السبب', value: reason }
      )
      .setTimestamp()] });
  }
};

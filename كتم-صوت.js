import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('كتم-صوت')
    .setNameLocalizations({ 'en-US': 'vmute' })
    .setDescription('كتم أو رفع كتم صوت عضو في القناة الصوتية')
    .setDefaultMemberPermissions(PermissionFlagsBits.MuteMembers)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true))
    .addStringOption(o => o.setName('العملية').setDescription('كتم أو رفع الكتم').addChoices(
      { name: '🔇 كتم', value: 'mute' },
      { name: '🔊 رفع الكتم', value: 'unmute' }
    ).setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const action = interaction.options.getString('العملية');

    if (!target.voice.channelId)
      return interaction.reply({ content: '❌ العضو غير موجود في قناة صوتية', flags: 64 });

    await target.voice.setMute(action === 'mute', `بواسطة: ${interaction.user.tag}`);

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(action === 'mute' ? 0xFF6B6B : 0x57F287)
      .setDescription(`${action === 'mute' ? '🔇 تم كتم' : '🔊 تم رفع كتم'} صوت ${target} في القناة الصوتية`)
      .setTimestamp()] });
  }
};

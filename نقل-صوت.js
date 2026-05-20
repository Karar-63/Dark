import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('نقل-صوت')
    .setNameLocalizations({ 'en-US': 'move' })
    .setDescription('نقل عضو أو جميع الأعضاء لقناة صوتية أخرى')
    .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers)
    .addChannelOption(o => o.setName('القناة-الهدف').setDescription('القناة الصوتية الوجهة').setRequired(true))
    .addUserOption(o => o.setName('العضو').setDescription('عضو محدد (فارغ = نقل الجميع من قناتك)').setRequired(false)),

  async execute(interaction) {
    const targetChannel = interaction.options.getChannel('القناة-الهدف');
    const targetMember = interaction.options.getMember('العضو');

    if (targetChannel.type !== 2)
      return interaction.reply({ content: '❌ الرجاء اختيار قناة صوتية', flags: 64 });

    if (targetMember) {
      if (!targetMember.voice.channelId)
        return interaction.reply({ content: '❌ هذا العضو غير موجود في قناة صوتية', flags: 64 });
      await targetMember.voice.setChannel(targetChannel);
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865F2)
        .setDescription(`✅ تم نقل ${targetMember} إلى **${targetChannel.name}**`)
        .setTimestamp()] });
    }

    const myChannel = interaction.member.voice.channel;
    if (!myChannel)
      return interaction.reply({ content: '❌ أنت لست في قناة صوتية', flags: 64 });

    let moved = 0;
    for (const [, member] of myChannel.members) {
      try { await member.voice.setChannel(targetChannel); moved++; } catch {}
    }

    await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865F2)
      .setTitle('🔀 نقل جماعي')
      .setDescription(`تم نقل **${moved}** عضو من **${myChannel.name}** إلى **${targetChannel.name}**`)
      .setTimestamp()] });
  }
};

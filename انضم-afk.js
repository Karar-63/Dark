import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { joinVoiceChannel, VoiceConnectionStatus } from '@discordjs/voice';

export default {
  data: new SlashCommandBuilder()
    .setName('انضم-afk')
    .setNameLocalizations({ 'en-US': 'join-afk' })
    .setDescription('البوت يصعد لقناة AFK الصوتية أو قناة محددة')
    .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers)
    .addChannelOption(o =>
      o.setName('القناة')
       .setDescription('قناة صوتية محددة (فارغ = قناة AFK التلقائية)')
       .setRequired(false)),

  async execute(interaction, client) {
    const targetChannel = interaction.options.getChannel('القناة');
    const afkChannel    = interaction.guild.afkChannel;
    const voiceChannel  = targetChannel || afkChannel;

    if (!voiceChannel)
      return interaction.reply({
        content: '❌ لا توجد قناة AFK مضبوطة في السيرفر. حددها من إعدادات السيرفر أو اختر قناة يدوياً.',
        flags: 64
      });

    if (voiceChannel.type !== 2)
      return interaction.reply({ content: '❌ يجب اختيار قناة صوتية', flags: 64 });

    try {
      const connection = joinVoiceChannel({
        channelId: voiceChannel.id,
        guildId: interaction.guild.id,
        adapterCreator: interaction.guild.voiceAdapterCreator,
        selfDeaf: true,
        selfMute: true,
      });

      connection.on(VoiceConnectionStatus.Ready, () => {
        console.log(`✅ البوت انضم لـ ${voiceChannel.name}`);
      });

      connection.on(VoiceConnectionStatus.Disconnected, () => {
        connection.destroy();
      });

      // تخزين الاتصال للرجوع إليه لاحقاً
      if (!client.voiceConnections) client.voiceConnections = new Map();
      client.voiceConnections.set(interaction.guild.id, connection);

      await interaction.reply({ embeds: [new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('🔊 انضم البوت')
        .setDescription(`✅ البوت الآن في قناة **${voiceChannel.name}**`)
        .addFields(
          { name: '🎤 القناة', value: voiceChannel.name, inline: true },
          { name: '🔇 حالة الصوت', value: 'مكتوم (صامت)', inline: true }
        )
        .setTimestamp()] });

    } catch (err) {
      console.error(err);
      await interaction.reply({ content: '❌ تعذّر الانضمام للقناة الصوتية. تأكد من صلاحيات البوت.', flags: 64 });
    }
  }
};

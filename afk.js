import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('تفعيل وضع AFK (غائب)')
    .addStringOption(opt =>
      opt.setName('السبب').setDescription('سبب الغياب').setRequired(false)),

  async execute(interaction, client) {
    const reason = interaction.options.getString('السبب') || 'غائب';
    const key = `${interaction.guild.id}-${interaction.user.id}`;

    client.afkUsers.set(key, {
      reason,
      time: Date.now(),
      originalName: interaction.member.displayName
    });

    try {
      await interaction.member.setNickname(`[AFK] ${interaction.member.displayName}`.slice(0, 32));
    } catch {}

    const embed = new EmbedBuilder()
      .setColor(0x808080)
      .setTitle('💤 وضع AFK مُفعّل')
      .setDescription(`${interaction.user} الآن في وضع غائب`)
      .addFields({ name: '📋 السبب', value: reason })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('أعلى-رصيد')
    .setNameLocalizations({ 'en-US': 'richest' })
    .setDescription('أغنى 10 أعضاء في السيرفر'),

  async execute(interaction) {
    await interaction.deferReply();
    const all = db.economy.getAll(interaction.guild.id).slice(0, 10);

    if (all.length === 0) return interaction.editReply('❌ لا توجد بيانات اقتصادية بعد.');

    const medals = ['🥇', '🥈', '🥉'];
    const lines = await Promise.all(all.map(async (e, i) => {
      let name = e.userId;
      try { const u = await interaction.client.users.fetch(e.userId); name = u.username; } catch {}
      const medal = medals[i] || `${i + 1}.`;
      return `${medal} **${name}** — ${(e.coins + e.bank).toLocaleString('ar')} 🪙`;
    }));

    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle(`💰 أغنى أعضاء ${interaction.guild.name}`)
      .setDescription(lines.join('\n'))
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
};

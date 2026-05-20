import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('أعلى-مستوى')
    .setNameLocalizations({ 'en-US': 'leveltop' })
    .setDescription('أعلى 10 أعضاء مستوى في السيرفر'),

  async execute(interaction) {
    await interaction.deferReply();
    const all = db.levels.getAll(interaction.guild.id).slice(0, 10);
    if (all.length === 0) return interaction.editReply('❌ لا توجد بيانات مستويات بعد. ابدأ بالكتابة!');

    const medals = ['🥇', '🥈', '🥉'];
    const lines = await Promise.all(all.map(async (u, i) => {
      let name = u.userId;
      try { const usr = await interaction.client.users.fetch(u.userId); name = usr.username; } catch {}
      return `${medals[i] || `${i + 1}.`} **${name}** — المستوى ${u.level} (${u.xp} XP)`;
    }));

    await interaction.editReply({ embeds: [new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`⭐ أعلى مستوى في ${interaction.guild.name}`)
      .setDescription(lines.join('\n'))
      .setTimestamp()] });
  }
};

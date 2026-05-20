import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

const COOLDOWN = 2 * 60 * 60 * 1000;

export default {
  data: new SlashCommandBuilder()
    .setName('سرقة')
    .setNameLocalizations({ 'en-US': 'rob' })
    .setDescription('حاول تسرق عملات من عضو آخر (خطر!)')
    .addUserOption(o => o.setName('الضحية').setDescription('من تريد سرقته').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getMember('الضحية');
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ لا تقدر تسرق نفسك!', flags: 64 });
    if (target.user.bot) return interaction.reply({ content: '❌ البوتات محمية!', flags: 64 });

    const robber = db.economy.get(interaction.guild.id, interaction.user.id);
    const now = Date.now();
    const remaining = COOLDOWN - (now - (robber.lastRob || 0));
    if (remaining > 0) {
      const mins = Math.ceil(remaining / 60000);
      return interaction.reply({ content: `⏰ انتظر **${mins} دقيقة** قبل السرقة مجدداً`, flags: 64 });
    }

    const victim = db.economy.get(interaction.guild.id, target.id);
    if (victim.coins < 100) return interaction.reply({ content: `❌ **${target.user.username}** فقير! ما عنده عملات تستاهل السرقة`, flags: 64 });

    const success = Math.random() < 0.45;
    robber.lastRob = now;

    if (success) {
      const stolen = Math.floor(victim.coins * (Math.random() * 0.3 + 0.1));
      robber.coins += stolen;
      victim.coins -= stolen;
      db.economy.set(interaction.guild.id, interaction.user.id, robber);
      db.economy.set(interaction.guild.id, target.id, victim);

      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xFF6B35).setTitle('🦹 سرقة ناجحة!')
        .setDescription(`سرقت **${stolen.toLocaleString('ar')}** 🪙 من ${target}`)
        .addFields({ name: '👛 رصيدك الآن', value: `${robber.coins.toLocaleString('ar')} 🪙` }).setTimestamp()] });
    } else {
      const fine = Math.floor(robber.coins * 0.15);
      robber.coins = Math.max(0, robber.coins - fine);
      victim.coins += fine;
      db.economy.set(interaction.guild.id, interaction.user.id, robber);
      db.economy.set(interaction.guild.id, target.id, victim);

      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xFF0000).setTitle('🚨 فشلت السرقة!')
        .setDescription(`انكشفت! دفعت **${fine.toLocaleString('ar')}** 🪙 غرامة لـ ${target}`)
        .addFields({ name: '👛 رصيدك الآن', value: `${robber.coins.toLocaleString('ar')} 🪙` }).setTimestamp()] });
    }
  }
};

import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

const DAILY_AMOUNT = 500;
const COOLDOWN = 24 * 60 * 60 * 1000;

export default {
  data: new SlashCommandBuilder()
    .setName('يومي')
    .setNameLocalizations({ 'en-US': 'daily' })
    .setDescription('احصل على مكافأتك اليومية'),

  async execute(interaction) {
    const eco = db.economy.get(interaction.guild.id, interaction.user.id);
    const now = Date.now();
    const remaining = COOLDOWN - (now - eco.lastDaily);

    if (remaining > 0) {
      const hours = Math.floor(remaining / 3600000);
      const mins = Math.floor((remaining % 3600000) / 60000);
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xFF6B6B)
          .setDescription(`⏰ لازم تنتظر **${hours} ساعة و${mins} دقيقة** قبل طلب مكافأتك اليومية`)],
        flags: 64
      });
    }

    const streak = eco.streak && (now - eco.lastDaily) < COOLDOWN * 1.5 ? (eco.streak + 1) : 1;
    const bonus = Math.min(streak * 50, 500);
    const total = DAILY_AMOUNT + bonus;

    eco.coins += total;
    eco.lastDaily = now;
    eco.streak = streak;
    db.economy.set(interaction.guild.id, interaction.user.id, eco);

    const embed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('🎁 مكافأة يومية')
      .setDescription(`حصلت على **${total.toLocaleString('ar')}** 🪙`)
      .addFields(
        { name: '🔥 تسلسل الأيام', value: `${streak} يوم`, inline: true },
        { name: '⭐ مكافأة التسلسل', value: `+${bonus} 🪙`, inline: true },
        { name: '👛 رصيدك الحالي', value: `${eco.coins.toLocaleString('ar')} 🪙`, inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

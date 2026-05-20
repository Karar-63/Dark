import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('سحب')
    .setNameLocalizations({ 'en-US': 'withdraw' })
    .setDescription('سحب عملات من البنك للمحفظة')
    .addStringOption(o => o.setName('المبلغ').setDescription('المبلغ أو "الكل"').setRequired(true)),

  async execute(interaction) {
    const input = interaction.options.getString('المبلغ');
    const eco = db.economy.get(interaction.guild.id, interaction.user.id);

    const amount = input.toLowerCase() === 'الكل' ? eco.bank : parseInt(input);
    if (isNaN(amount) || amount <= 0) return interaction.reply({ content: '❌ أدخل مبلغاً صحيحاً أو "الكل"', flags: 64 });
    if (amount > eco.bank) return interaction.reply({ content: `❌ ما عندك كافٍ في البنك! رصيد بنكك ${eco.bank} 🪙`, flags: 64 });

    eco.bank -= amount;
    eco.coins += amount;
    db.economy.set(interaction.guild.id, interaction.user.id, eco);

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle('🏦 تم السحب')
      .addFields(
        { name: '💰 تم سحب', value: `${amount.toLocaleString('ar')} 🪙`, inline: true },
        { name: '👛 المحفظة', value: `${eco.coins.toLocaleString('ar')} 🪙`, inline: true },
        { name: '🏦 البنك', value: `${eco.bank.toLocaleString('ar')} 🪙`, inline: true }
      ).setTimestamp()] });
  }
};

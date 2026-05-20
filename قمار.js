import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

const SLOTS = ['🍒', '🍋', '🍊', '🍇', '⭐', '💎', '7️⃣'];

export default {
  data: new SlashCommandBuilder()
    .setName('قمار')
    .setNameLocalizations({ 'en-US': 'gamble' })
    .setDescription('العب سلوت ماشين وحاول تضاعف عملاتك')
    .addIntegerOption(o => o.setName('المبلغ').setDescription('المبلغ للمراهنة').setMinValue(10).setRequired(true)),

  async execute(interaction) {
    const bet = interaction.options.getInteger('المبلغ');
    const eco = db.economy.get(interaction.guild.id, interaction.user.id);

    if (eco.coins < bet) return interaction.reply({ content: `❌ رصيدك غير كافٍ! عندك **${eco.coins}** 🪙 فقط`, flags: 64 });

    const spin = () => SLOTS[Math.floor(Math.random() * SLOTS.length)];
    const s1 = spin(), s2 = spin(), s3 = spin();

    let multiplier = 0;
    let result = '';

    if (s1 === s2 && s2 === s3) {
      if (s1 === '7️⃣') { multiplier = 10; result = '🎰 **JACKPOT! سبعة سبعة سبعة!**'; }
      else if (s1 === '💎') { multiplier = 5; result = '💎 **ثلاث ألماسات!**'; }
      else if (s1 === '⭐') { multiplier = 4; result = '⭐ **ثلاث نجوم!**'; }
      else { multiplier = 3; result = '🎉 **ثلاثة متطابقة!**'; }
    } else if (s1 === s2 || s2 === s3 || s1 === s3) {
      multiplier = 1.5;
      result = '✨ **اثنان متطابقان!**';
    } else {
      multiplier = 0;
      result = '❌ **خسرت!**';
    }

    const profit = multiplier > 0 ? Math.floor(bet * multiplier) : 0;
    eco.coins = eco.coins - bet + profit;
    db.economy.set(interaction.guild.id, interaction.user.id, eco);

    const won = profit - bet;
    const embed = new EmbedBuilder()
      .setColor(multiplier >= 3 ? 0xFFD700 : multiplier > 0 ? 0x57F287 : 0xFF0000)
      .setTitle('🎰 سلوت ماشين')
      .setDescription(`╔══════════════╗\n║  ${s1}  ${s2}  ${s3}  ║\n╚══════════════╝\n\n${result}`)
      .addFields(
        { name: '💰 الرهان', value: `${bet.toLocaleString('ar')} 🪙`, inline: true },
        { name: multiplier > 0 ? '🤑 الربح' : '💸 الخسارة', value: `${Math.abs(won).toLocaleString('ar')} 🪙`, inline: true },
        { name: '👛 رصيدك الآن', value: `${eco.coins.toLocaleString('ar')} 🪙`, inline: true }
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

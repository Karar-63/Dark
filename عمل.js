import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

const COOLDOWN = 60 * 60 * 1000;
const JOBS = [
  { name: 'برمجت تطبيق لزبون', min: 150, max: 400 },
  { name: 'صممت موقع ويب', min: 100, max: 350 },
  { name: 'بعت سيارات مستعملة', min: 200, max: 500 },
  { name: 'شغلت في كافيه', min: 80, max: 200 },
  { name: 'أصلحت أجهزة كمبيوتر', min: 120, max: 300 },
  { name: 'درّست طلاب خصوصي', min: 100, max: 250 },
  { name: 'عملت محاسباً', min: 180, max: 450 },
  { name: 'صوّرت حفلة زفاف', min: 250, max: 600 },
  { name: 'شغّلت مطعم', min: 150, max: 400 },
  { name: 'أدرت صفحة سوشيال ميديا', min: 100, max: 300 }
];

export default {
  data: new SlashCommandBuilder()
    .setName('عمل')
    .setNameLocalizations({ 'en-US': 'work' })
    .setDescription('اشتغل واكسب عملات (كل ساعة)'),

  async execute(interaction) {
    const eco = db.economy.get(interaction.guild.id, interaction.user.id);
    const now = Date.now();
    const remaining = COOLDOWN - (now - eco.lastWork);

    if (remaining > 0) {
      const mins = Math.ceil(remaining / 60000);
      return interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xFF6B6B)
          .setDescription(`⏰ أنت متعب! انتظر **${mins} دقيقة** قبل الشغل مجدداً`)],
        flags: 64
      });
    }

    const job = JOBS[Math.floor(Math.random() * JOBS.length)];
    const earned = Math.floor(Math.random() * (job.max - job.min + 1)) + job.min;

    eco.coins += earned;
    eco.lastWork = now;
    db.economy.set(interaction.guild.id, interaction.user.id, eco);

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('💼 شغل مكتمل!')
      .setDescription(`**${job.name}** وكسبت **${earned.toLocaleString('ar')}** 🪙`)
      .addFields({ name: '👛 رصيدك الآن', value: `${eco.coins.toLocaleString('ar')} 🪙` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

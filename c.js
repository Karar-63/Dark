import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('c')
    .setDescription('عرض بطاقة الكريدت والعملات (مثل ProBot)')
    .addUserOption(o => o.setName('عضو').setDescription('عضو آخر').setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('عضو') || interaction.member;
    const user = target.user;

    const eco = db.economy.get(interaction.guild.id, target.id);
    const all = db.economy.getAll(interaction.guild.id);
    const rank = all.findIndex(u => u.userId === target.id) + 1 || '—';
    const total = eco.coins + eco.bank;

    const topTotal = all[0] ? all[0].coins + all[0].bank : 1;
    const pct = Math.min(Math.floor((total / topTotal) * 20), 20);
    const bar = '█'.repeat(pct) + '░'.repeat(20 - pct);

    const medalMap = {
      1: '🥇 الأول', 2: '🥈 الثاني', 3: '🥉 الثالث'
    };
    const medal = medalMap[rank] || `#${rank}`;

    const color = target.displayHexColor !== '#000000' ? target.displayHexColor : '#FFD700';

    const nextDaily = eco.lastDaily
      ? `<t:${Math.floor((eco.lastDaily + 86400000) / 1000)}:R>`
      : 'الآن ✅';
    const nextWork = eco.lastWork
      ? `<t:${Math.floor((eco.lastWork + 3600000) / 1000)}:R>`
      : 'الآن ✅';

    const embed = new EmbedBuilder()
      .setColor(color)
      .setAuthor({ name: `💳 بطاقة كريدت • ${user.username}`, iconURL: user.displayAvatarURL() })
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setDescription([
        '```',
        `┌─────────────────────────────┐`,
        `│  💳  CREDIT CARD            │`,
        `│  ${user.username.slice(0,20).padEnd(20)}       │`,
        `│  ${interaction.guild.name.slice(0,20).padEnd(20)} Bank  │`,
        `└─────────────────────────────┘`,
        '```'
      ].join('\n'))
      .addFields(
        { name: '👛 المحفظة',      value: `**${eco.coins.toLocaleString('ar')}** 🪙`, inline: true },
        { name: '🏦 البنك',        value: `**${eco.bank.toLocaleString('ar')}** 🪙`, inline: true },
        { name: '💎 الإجمالي',     value: `**${total.toLocaleString('ar')}** 🪙`, inline: true },
        { name: '🏅 الترتيب',      value: `**${medal}**`, inline: true },
        { name: '🔥 أيام متتالية', value: `**${eco.streak||0}** يوم`, inline: true },
        { name: '📊 مقياس الثروة', value: `\`[${bar}]\` ${Math.round((total/topTotal)*100)}% من الأول`, inline: false },
        { name: '⏰ المكافأة اليومية', value: nextDaily, inline: true },
        { name: '💼 وقت الشغل',       value: nextWork,  inline: true },
      )
      .setFooter({ text: `${interaction.guild.name} Economy • اكتسب عملات بـ /يومي و/عمل` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { db, xpForLevel } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('p')
    .setDescription('عرض بطاقة الملف الشخصي (مثل ProBot)')
    .addUserOption(o => o.setName('عضو').setDescription('عضو آخر').setRequired(false)),

  async execute(interaction, client) {
    const target = interaction.options.getMember('عضو') || interaction.member;
    const user = target.user;

    await interaction.deferReply();

    const eco = db.economy.get(interaction.guild.id, target.id);
    const lvl = db.levels.get(interaction.guild.id, target.id);
    const warns = db.warnings.get(interaction.guild.id, target.id);
    const allLvls = db.levels.getAll(interaction.guild.id);
    const allEco = db.economy.getAll(interaction.guild.id);

    const rankLevel = allLvls.findIndex(u => u.userId === target.id) + 1 || '—';
    const rankEco   = allEco.findIndex(u => u.userId === target.id)  + 1 || '—';

    const xpNeeded  = xpForLevel(lvl.level);
    const pct       = Math.min(Math.floor((lvl.xp / xpNeeded) * 20), 20);
    const bar       = '█'.repeat(pct) + '░'.repeat(20 - pct);

    const statusMap = { online:'🟢 متصل', idle:'🌙 بعيد', dnd:'🔴 مشغول', offline:'⚫ غير متصل' };
    const status = statusMap[target.presence?.status || 'offline'];

    const roles = target.roles.cache
      .filter(r => r.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => `<@&${r.id}>`)
      .slice(0, 5).join(' ') || '—';

    const color = target.displayHexColor !== '#000000' ? target.displayHexColor : '#5865F2';

    const embed = new EmbedBuilder()
      .setColor(color)
      .setAuthor({ name: `${user.username}`, iconURL: user.displayAvatarURL() })
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .setDescription([
        `╔══════════════════════════════╗`,
        `║  **${user.username}** ${user.bot ? '🤖' : '👤'}`,
        `║  ${status}`,
        `╚══════════════════════════════╝`,
      ].join('\n'))
      .addFields(
        { name: '⭐ المستوى', value: `**${lvl.level}**`, inline: true },
        { name: '🏆 ترتيب المستوى', value: `**#${rankLevel}**`, inline: true },
        { name: '💬 الرسائل', value: `**${(lvl.messages||0).toLocaleString('ar')}**`, inline: true },
        {
          name: `📈 الخبرة — ${lvl.xp} / ${xpNeeded} XP`,
          value: `\`[${bar}]\` ${Math.round((lvl.xp/xpNeeded)*100)}%`,
          inline: false
        },
        { name: '👛 المحفظة', value: `**${eco.coins.toLocaleString('ar')}** 🪙`, inline: true },
        { name: '🏦 البنك',    value: `**${eco.bank.toLocaleString('ar')}** 🪙`, inline: true },
        { name: '💰 الإجمالي', value: `**${(eco.coins+eco.bank).toLocaleString('ar')}** 🪙`, inline: true },
        { name: '🏅 ترتيب الثروة', value: `**#${rankEco}**`, inline: true },
        { name: '⚠️ التحذيرات', value: `**${warns.length}**`, inline: true },
        { name: '🔥 تسلسل يومي', value: `**${eco.streak||0}** يوم`, inline: true },
        { name: '🏷️ الرتب', value: roles, inline: false },
        { name: '📅 انضم للسيرفر', value: `<t:${Math.floor(target.joinedTimestamp/1000)}:R>`, inline: true },
        { name: '🆔 الحساب',       value: `<t:${Math.floor(user.createdTimestamp/1000)}:R>`, inline: true },
      )
      .setFooter({ text: `${interaction.guild.name} • ${user.id}`, iconURL: interaction.guild.iconURL() })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
};

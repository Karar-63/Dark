import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { db, xpForLevel } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('منح-خبرة')
    .setNameLocalizations({ 'en-US': 'givexp' })
    .setDescription('منح نقاط خبرة لعضو يدوياً')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true))
    .addIntegerOption(o => o.setName('الخبرة').setDescription('مقدار الخبرة').setMinValue(1).setMaxValue(100000).setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const xp = interaction.options.getInteger('الخبرة');
    const lvl = db.levels.get(interaction.guild.id, target.id);

    lvl.xp += xp;
    let leveled = false;
    while (lvl.xp >= xpForLevel(lvl.level)) {
      lvl.xp -= xpForLevel(lvl.level);
      lvl.level++;
      leveled = true;
    }
    db.levels.set(interaction.guild.id, target.id, lvl);

    const embed = new EmbedBuilder()
      .setColor(0xFFD700)
      .setTitle('⭐ تم منح الخبرة')
      .addFields(
        { name: '👤 العضو', value: target.user.tag, inline: true },
        { name: '✨ الخبرة الممنوحة', value: `${xp} XP`, inline: true },
        { name: '📊 المستوى الحالي', value: `${lvl.level}`, inline: true }
      )
      .setDescription(leveled ? `🎉 **ترقية مستوى!** ${target} وصل للمستوى **${lvl.level}**` : '')
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  }
};

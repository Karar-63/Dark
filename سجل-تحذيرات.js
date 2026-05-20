import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('سجل-تحذيرات')
    .setNameLocalizations({ 'en-US': 'warnings' })
    .setDescription('عرض سجل تحذيرات عضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const warns = db.warnings.get(interaction.guild.id, target.id);

    if (warns.length === 0)
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0x57F287)
        .setDescription(`✅ ${target.user.tag} ليس لديه أي تحذيرات`)], flags: 64 });

    const list = warns.map((w, i) =>
      `**#${i + 1}** • ${w.reason}\n└ بواسطة: ${w.by || '—'} | ${w.time || '—'}`
    ).join('\n\n');

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0xFFFF00)
      .setTitle(`⚠️ سجل تحذيرات ${target.user.username}`)
      .setThumbnail(target.user.displayAvatarURL())
      .setDescription(list.slice(0, 4000))
      .setFooter({ text: `إجمالي التحذيرات: ${warns.length}` })
      .setTimestamp()], flags: 64 });
  }
};

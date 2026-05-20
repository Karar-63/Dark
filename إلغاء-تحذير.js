import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('إلغاء-تحذير')
    .setNameLocalizations({ 'en-US': 'unwarn' })
    .setDescription('إلغاء تحذير معين أو جميع تحذيرات عضو')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('العضو').setDescription('العضو المستهدف').setRequired(true))
    .addIntegerOption(o => o.setName('رقم-التحذير').setDescription('رقم التحذير (فارغ = مسح الجميع)').setMinValue(1).setRequired(false)),

  async execute(interaction) {
    const target = interaction.options.getMember('العضو');
    const warnNum = interaction.options.getInteger('رقم-التحذير');
    const warns = db.warnings.get(interaction.guild.id, target.id);

    if (warns.length === 0)
      return interaction.reply({ content: `✅ ${target.user.tag} ليس لديه أي تحذيرات.`, flags: 64 });

    if (!warnNum) {
      db.warnings.clear(interaction.guild.id, target.id);
      return interaction.reply({ embeds: [new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('🧹 تم مسح جميع التحذيرات')
        .setDescription(`تم حذف **${warns.length}** تحذير من ${target}`)
        .setTimestamp()] });
    }

    if (warnNum > warns.length)
      return interaction.reply({ content: `❌ لا يوجد تحذير رقم ${warnNum}. هذا العضو لديه ${warns.length} تحذير فقط.`, flags: 64 });

    const removed = warns.splice(warnNum - 1, 1)[0];

    const { readFileSync, writeFileSync, existsSync } = await import('fs');
    const { join, dirname } = await import('path');
    const { fileURLToPath } = await import('url');
    const __dir = dirname(fileURLToPath(import.meta.url));
    const path = join(__dir, '../../data/warnings.json');
    const data = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
    data[`${interaction.guild.id}-${target.id}`] = warns;
    writeFileSync(path, JSON.stringify(data, null, 2));

    await interaction.reply({ embeds: [new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle('✅ تم إلغاء التحذير')
      .addFields(
        { name: '👤 العضو', value: target.user.tag, inline: true },
        { name: '🔢 التحذير المُلغى', value: `#${warnNum}`, inline: true },
        { name: '📋 السبب كان', value: removed?.reason || '—' },
        { name: '📊 التحذيرات المتبقية', value: `${warns.length}`, inline: true }
      )
      .setTimestamp()] });
  }
};

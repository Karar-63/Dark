import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { db } from '../utils/db.js';

export default {
  data: new SlashCommandBuilder()
    .setName('مسابقة')
    .setNameLocalizations({ 'en-US': 'giveaway' })
    .setDescription('إدارة المسابقات والهدايا')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand(s => s.setName('بدء').setDescription('بدء مسابقة جديدة')
      .addStringOption(o => o.setName('الجائزة').setDescription('الجائزة').setRequired(true))
      .addIntegerOption(o => o.setName('المدة').setDescription('المدة بالدقائق').setMinValue(1).setRequired(true))
      .addIntegerOption(o => o.setName('الفائزون').setDescription('عدد الفائزين').setMinValue(1).setMaxValue(10).setRequired(false))
      .addChannelOption(o => o.setName('القناة').setDescription('قناة المسابقة').setRequired(false)))
    .addSubcommand(s => s.setName('إنهاء').setDescription('إنهاء مسابقة فورياً')
      .addStringOption(o => o.setName('الرسالة').setDescription('آيدي رسالة المسابقة').setRequired(true))),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === 'بدء') {
      const prize = interaction.options.getString('الجائزة');
      const duration = interaction.options.getInteger('المدة') * 60 * 1000;
      const winners = interaction.options.getInteger('الفائزون') || 1;
      const channel = interaction.options.getChannel('القناة') || interaction.channel;
      const endsAt = Date.now() + duration;

      const embed = new EmbedBuilder()
        .setColor(0xFFD700)
        .setTitle('🎉 مسابقة!')
        .setDescription(`**الجائزة:** ${prize}\n\n🖱️ اضغط الزر للمشاركة!`)
        .addFields(
          { name: '🏆 عدد الفائزين', value: `${winners}`, inline: true },
          { name: '⏰ تنتهي', value: `<t:${Math.floor(endsAt / 1000)}:R>`, inline: true },
          { name: '👥 المشاركون', value: '0', inline: true }
        )
        .setFooter({ text: `أقامها: ${interaction.user.tag}` })
        .setTimestamp(endsAt);

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('giveaway_join').setLabel('🎉 شارك').setStyle(ButtonStyle.Success)
      );

      const msg = await channel.send({ embeds: [embed], components: [row] });

      db.giveaways.set(msg.id, {
        prize, winners, endsAt, channelId: channel.id, guildId: interaction.guild.id,
        participants: [], hostId: interaction.user.id
      });

      await interaction.reply({ content: `✅ تم بدء المسابقة في ${channel}!`, flags: 64 });

      setTimeout(async () => {
        const gData = db.giveaways.getAll()[msg.id];
        if (!gData) return;
        await endGiveaway(msg.id, gData, interaction.client);
      }, duration);
    }

    if (sub === 'إنهاء') {
      const msgId = interaction.options.getString('الرسالة');
      const all = db.giveaways.getAll();
      const gData = all[msgId];
      if (!gData) return interaction.reply({ content: '❌ لم يُعثر على مسابقة بهذا الآيدي', flags: 64 });
      await endGiveaway(msgId, gData, interaction.client);
      await interaction.reply({ content: '✅ تم إنهاء المسابقة!', flags: 64 });
    }
  }
};

export async function endGiveaway(msgId, gData, client) {
  try {
    const channel = await client.channels.fetch(gData.channelId);
    const msg = await channel.messages.fetch(msgId);
    const parts = gData.participants;

    if (parts.length === 0) {
      await msg.edit({ embeds: [new EmbedBuilder().setColor(0xFF0000).setTitle('🎉 المسابقة انتهت').setDescription(`**${gData.prize}**\n\n❌ لا يوجد مشاركون! لا يوجد فائز.`).setTimestamp()], components: [] });
    } else {
      const shuffled = [...parts].sort(() => Math.random() - 0.5);
      const winnerIds = shuffled.slice(0, Math.min(gData.winners, parts.length));
      const winnerMentions = winnerIds.map(id => `<@${id}>`).join(', ');

      await msg.edit({ embeds: [new EmbedBuilder().setColor(0xFFD700).setTitle('🎉 انتهت المسابقة!').setDescription(`**الجائزة:** ${gData.prize}\n\n🏆 **الفائزون:** ${winnerMentions}`).setTimestamp()], components: [] });
      await channel.send(`🎊 مبروك ${winnerMentions}! فزتم بـ **${gData.prize}**!`);
    }
    db.giveaways.delete(msgId);
  } catch {}
}

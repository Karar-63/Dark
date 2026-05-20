import { EmbedBuilder, PermissionFlagsBits, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { db } from '../utils/db.js';
import { endGiveaway } from '../commands/مسابقة.js';

export default {
  name: 'interactionCreate',
  once: false,
  async execute(interaction, client) {
    if (!interaction.isButton()) return;
    const { customId, guild, user, member } = interaction;

    // ─── فتح تذكرة ───
    if (customId === 'ticket_open') {
      const config = db.config.get(guild.id);
      const existing = guild.channels.cache.find(c => c.name.startsWith('تذكرة-') && c.topic?.includes(user.id));
      if (existing) return interaction.reply({ content: `❌ لديك تذكرة مفتوحة بالفعل: ${existing}`, flags: 64 });

      const count = (config.ticketCount || 0) + 1;
      const ticketChannel = await guild.channels.create({
        name: `تذكرة-${count}-${user.username}`.slice(0, 100),
        type: ChannelType.GuildText,
        topic: `تذكرة دعم | ${user.tag} | ${user.id}`,
        permissionOverwrites: [
          { id: guild.roles.everyone, deny: [PermissionFlagsBits.ViewChannel] },
          { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
          { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels] }
        ]
      });
      db.config.set(guild.id, { ticketCount: count });

      const closeRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('ticket_close').setLabel('🔒 إغلاق التذكرة').setStyle(ButtonStyle.Danger)
      );

      const embed = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle(`🎫 تذكرة #${count}`)
        .setDescription(`مرحباً ${user}!\n\nاشرح مشكلتك بالتفصيل وسيرد عليك أحد المشرفين قريباً.`)
        .setTimestamp();

      await ticketChannel.send({ embeds: [embed], components: [closeRow] });
      await interaction.reply({ content: `✅ تم إنشاء تذكرتك: ${ticketChannel}`, flags: 64 });
    }

    // ─── إغلاق تذكرة ───
    if (customId === 'ticket_close') {
      if (!interaction.channel.name.startsWith('تذكرة-') && !interaction.channel.topic?.includes('تذكرة'))
        return interaction.reply({ content: '❌ هذا الأمر فقط داخل التذاكر!', flags: 64 });

      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xFF6B6B).setDescription('🔒 سيتم إغلاق التذكرة خلال 5 ثواني...')] });
      setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
    }

    // ─── الانضمام لمسابقة ───
    if (customId === 'giveaway_join') {
      const all = db.giveaways.getAll();
      const gData = all[interaction.message.id];
      if (!gData) return interaction.reply({ content: '❌ هذه المسابقة انتهت', flags: 64 });
      if (Date.now() > gData.endsAt) return interaction.reply({ content: '⏰ انتهى وقت المسابقة!', flags: 64 });

      if (gData.participants.includes(user.id)) {
        gData.participants = gData.participants.filter(id => id !== user.id);
        db.giveaways.set(interaction.message.id, gData);

        const embed = EmbedBuilder.from(interaction.message.embeds[0])
          .spliceFields(2, 1, { name: '👥 المشاركون', value: `${gData.participants.length}`, inline: true });
        await interaction.message.edit({ embeds: [embed] });
        return interaction.reply({ content: '✅ تم إلغاء مشاركتك في المسابقة', flags: 64 });
      }

      gData.participants.push(user.id);
      db.giveaways.set(interaction.message.id, gData);

      const embed = EmbedBuilder.from(interaction.message.embeds[0])
        .spliceFields(2, 1, { name: '👥 المشاركون', value: `${gData.participants.length}`, inline: true });
      await interaction.message.edit({ embeds: [embed] });
      await interaction.reply({ content: '🎉 تم تسجيل مشاركتك! حظاً موفقاً!', flags: 64 });
    }

    // ─── تصويت في استطلاع ───
    if (customId.startsWith('poll_')) {
      const parts = customId.split('_');
      const pollId = parts[1];
      const optIndex = parseInt(parts[2]);

      const { default: pollCmd } = await import('../commands/استطلاع.js');
      const pollData = pollCmd.polls?.get(pollId);
      if (!pollData) return interaction.reply({ content: '❌ هذا الاستطلاع قديم أو منتهي', flags: 64 });

      for (let i = 0; i < pollData.votes.length; i++) {
        pollData.votes[i] = pollData.votes[i].filter(id => id !== user.id);
      }
      pollData.votes[optIndex].push(user.id);

      const total = pollData.votes.reduce((s, v) => s + v.length, 0);
      const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣'];
      const oldEmbed = interaction.message.embeds[0];
      const options = oldEmbed.description.split('\n\n').map(l => l.replace(/^[1-4]️⃣ \*\*(.+?)\*\*.*/, '$1'));

      const newDesc = options.map((o, i) => {
        const votes = pollData.votes[i]?.length || 0;
        const pct = total > 0 ? Math.round((votes / total) * 100) : 0;
        const bar = '█'.repeat(Math.floor(pct / 10)) + '░'.repeat(10 - Math.floor(pct / 10));
        return `${emojis[i]} **${o}**\n\`[${bar}]\` ${pct}% (${votes} صوت)`;
      }).join('\n\n');

      const newEmbed = EmbedBuilder.from(oldEmbed).setDescription(newDesc).setFooter({ text: `${total} إجمالي الأصوات` });
      await interaction.message.edit({ embeds: [newEmbed] });
      await interaction.reply({ content: `✅ تم تسجيل صوتك على **${options[optIndex]}**`, flags: 64 });
    }
  }
};

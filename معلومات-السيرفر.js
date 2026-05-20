import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('معلومات-السيرفر')
    .setNameLocalizations({ 'en-US': 'serverinfo' })
    .setDescription('عرض معلومات السيرفر'),

  async execute(interaction) {
    const guild = interaction.guild;
    await guild.members.fetch();

    const totalMembers = guild.memberCount;
    const bots = guild.members.cache.filter(m => m.user.bot).size;
    const humans = totalMembers - bots;
    const channels = guild.channels.cache;
    const textChannels = channels.filter(c => c.type === 0).size;
    const voiceChannels = channels.filter(c => c.type === 2).size;
    const roles = guild.roles.cache.size - 1;

    const verificationLevels = { 0: 'بدون', 1: 'منخفض', 2: 'متوسط', 3: 'عالي', 4: 'عالي جداً' };

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`📊 معلومات سيرفر ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 256 }))
      .addFields(
        { name: '🆔 آيدي السيرفر', value: guild.id, inline: true },
        { name: '👑 المالك', value: `<@${guild.ownerId}>`, inline: true },
        { name: '📅 تاريخ الإنشاء', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '👥 الأعضاء', value: `${totalMembers} (بشر: ${humans} | بوتات: ${bots})`, inline: false },
        { name: '💬 القنوات النصية', value: `${textChannels}`, inline: true },
        { name: '🔊 القنوات الصوتية', value: `${voiceChannels}`, inline: true },
        { name: '🏷️ الرتب', value: `${roles}`, inline: true },
        { name: '🔒 مستوى التحقق', value: verificationLevels[guild.verificationLevel] || 'غير معروف', inline: true },
        { name: '💎 تعزيزات البوست', value: `${guild.premiumSubscriptionCount || 0}`, inline: true }
      )
      .setTimestamp();

    if (guild.bannerURL()) embed.setImage(guild.bannerURL({ size: 1024 }));

    await interaction.reply({ embeds: [embed] });
  }
};

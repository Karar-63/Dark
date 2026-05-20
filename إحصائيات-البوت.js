import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { uptime } from 'process';

export default {
  data: new SlashCommandBuilder()
    .setName('إحصائيات-البوت')
    .setNameLocalizations({ 'en-US': 'botstats' })
    .setDescription('إحصائيات وتفاصيل البوت'),

  async execute(interaction, client) {
    await interaction.deferReply();

    const totalUsers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
    const upSecs = Math.floor(uptime());
    const days = Math.floor(upSecs / 86400);
    const hours = Math.floor((upSecs % 86400) / 3600);
    const mins = Math.floor((upSecs % 3600) / 60);

    const mem = process.memoryUsage();
    const memMB = (mem.heapUsed / 1024 / 1024).toFixed(2);

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🤖 إحصائيات البوت')
      .setThumbnail(client.user.displayAvatarURL())
      .addFields(
        { name: '🏷️ الاسم', value: client.user.tag, inline: true },
        { name: '🆔 الآيدي', value: client.user.id, inline: true },
        { name: '📅 تاريخ الإنشاء', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '🌐 عدد السيرفرات', value: `${client.guilds.cache.size}`, inline: true },
        { name: '👥 إجمالي الأعضاء', value: `${totalUsers.toLocaleString('ar')}`, inline: true },
        { name: '📡 البينغ', value: `${Math.round(client.ws.ping)}ms`, inline: true },
        { name: '⏱️ وقت التشغيل', value: `${days}ي ${hours}س ${mins}د`, inline: true },
        { name: '💾 الذاكرة', value: `${memMB} MB`, inline: true },
        { name: '⚙️ الأوامر', value: `${client.commands.size}`, inline: true },
        { name: '🔧 المكتبة', value: 'Discord.js v14', inline: true },
        { name: '🟢 Node.js', value: process.version, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  }
};

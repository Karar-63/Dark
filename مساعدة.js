import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';

export default {
  data: new SlashCommandBuilder()
    .setName('مساعدة')
    .setNameLocalizations({ 'en-US': 'help' })
    .setDescription('عرض قائمة جميع الأوامر المتاحة')
    .addStringOption(o => o.setName('الأمر').setDescription('اسم أمر معين للتفاصيل').setRequired(false)),

  async execute(interaction, client) {
    const cmdName = interaction.options.getString('الأمر');

    if (cmdName) {
      const cmd = client.commands.get(cmdName);
      if (!cmd) return interaction.reply({ content: `❌ الأمر \`${cmdName}\` غير موجود.`, flags: 64 });
      return interaction.reply({ embeds: [new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle(`📖 /${cmd.data.name}`)
        .setDescription(cmd.data.description)
        .setTimestamp()], flags: 64 });
    }

    const cats = [
      { icon: '🛡️', name: 'الإشراف',    cmds: ['كيك','باند','رفع-الحظر','مسح','كتم','فك-الكتم','تحذير','إلغاء-تحذير','سجل-تحذيرات','قفل','فتح','إبطاء','أدوار','نيك','قائمة-الحظر'] },
      { icon: '⚡', name: 'إشراف متقدم', cmds: ['قفل-الكل','فتح-الكل','قفل-مؤقت','منح-للكل','تنظيف-أعضاء','تقرير'] },
      { icon: '🎤', name: 'الصوت',       cmds: ['انضم-afk','اغادر-صوت','طرد-صوت','كتم-صوت','نقل-صوت'] },
      { icon: '💰', name: 'الاقتصاد',    cmds: ['c','رصيد','يومي','عمل','تحويل','سرقة','قمار','إيداع','سحب','أعلى-رصيد'] },
      { icon: '⭐', name: 'المستويات',   cmds: ['p','رتبتي','أعلى-مستوى','منح-خبرة'] },
      { icon: '🎮', name: 'الترفيه',     cmds: ['8كرة','مقياس-الحب','اختار','حظك-اليوم'] },
      { icon: '🔧', name: 'الأدوات',     cmds: ['إعلان','ارسل-رسالة','نسخ-رسالة','رسالة-خاصة','استطلاع','مسابقة','تذكرة','تذكير','afk','بث','بينغ'] },
      { icon: '📊', name: 'المعلومات',   cmds: ['معلومات-السيرفر','معلومات-العضو','صورة-العضو','إحصائيات-البوت','إحصاء-رول'] },
      { icon: '⚙️', name: 'الإدارة',    cmds: ['ترحيب','رتبة-تلقائية','أوتو-مود','إعداد-اللوقز'] },
      { icon: '🤖', name: 'البوت',       cmds: ['تغيير-اسم-البوت','حالة-البوت','مساعدة'] },
    ];

    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('📚 البوت الأسطوري — قائمة الأوامر الكاملة')
      .setDescription(`**${client.commands.size}** أمر عربي احترافي 🚀\n\`/p\` بروفايل  •  \`/c\` كريدت  •  \`/ترحيب\` إعداد  •  \`/تقرير\` بلاغ`)
      .setThumbnail(client.user.displayAvatarURL())
      .setTimestamp();

    for (const cat of cats) {
      embed.addFields({
        name: `${cat.icon} ${cat.name} (${cat.cmds.length})`,
        value: cat.cmds.map(c => `\`/${c}\``).join(' '),
        inline: false
      });
    }

    embed.setFooter({ text: 'استخدم /مساعدة [اسم الأمر] لتفاصيل أمر معين' });
    await interaction.reply({ embeds: [embed], flags: 64 });
  }
};

import { REST, Routes } from 'discord.js';
import { readdirSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TOKEN = process.env.DISCORD_TOKEN;

const rest = new REST({ version: '10' }).setToken(TOKEN);

// جلب CLIENT_ID من التوكن
const [header] = TOKEN.split('.');
const clientId = Buffer.from(header, 'base64').toString('utf8');

console.log('🔄 جاري مسح الأوامر القديمة...');

// 1. مسح جميع الأوامر العالمية (global)
await rest.put(Routes.applicationCommands(clientId), { body: [] });
console.log('✅ تم مسح الأوامر العالمية');

// 2. جلب جميع السيرفرات وتسجيل الأوامر الجديدة فيها
const commandFiles = readdirSync(join(__dirname, '../commands')).filter(f => f.endsWith('.js'));
const commands = [];

for (const file of commandFiles) {
  const mod = await import(pathToFileURL(join(__dirname, '../commands', file)).href);
  const command = mod.default;
  if (command?.data && command?.execute) {
    commands.push(command.data.toJSON());
  }
}

console.log(`📦 الأوامر الجديدة: ${commands.length}`);

// 3. جلب السيرفرات
const guilds = await rest.get(Routes.userGuilds());
console.log(`🌐 عدد السيرفرات: ${guilds.length}`);

for (const guild of guilds) {
  // مسح الأوامر القديمة أولاً
  await rest.put(Routes.applicationGuildCommands(clientId, guild.id), { body: [] });
  // تسجيل الجديدة
  await rest.put(Routes.applicationGuildCommands(clientId, guild.id), { body: commands });
  console.log(`✅ ${guild.name}: تم تحديث الأوامر (${commands.length} أمر)`);
}

console.log('\n🎉 تم مسح الأوامر القديمة وتسجيل الجديدة بنجاح!');
process.exit(0);

import { Client, GatewayIntentBits, Collection, REST, Routes } from 'discord.js';
import { readdirSync } from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, join } from 'path';
import { messageDelete, messageUpdate, guildMemberRemove, voiceLog } from './events/logging.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildModeration,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions,
  ],
});

client.commands = new Collection();
client.afkUsers = new Map();
client.xpCooldown = new Set();

const commandFiles = readdirSync(join(__dirname, 'commands')).filter(f => f.endsWith('.js'));
const commands = [];

for (const file of commandFiles) {
  const mod = await import(pathToFileURL(join(__dirname, 'commands', file)).href);
  const command = mod.default;
  if (command?.data && command?.execute) {
    client.commands.set(command.data.name, command);
    commands.push(command.data.toJSON());
  }
}

const eventFiles = readdirSync(join(__dirname, 'events')).filter(f => f.endsWith('.js'));
for (const file of eventFiles) {
  const mod = await import(pathToFileURL(join(__dirname, 'events', file)).href);
  const event = mod.default;
  if (event?.name && event?.execute) {
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
  }
}

// إضافة حدث اللوقز
client.on('messageDelete', (msg) => messageDelete.execute(msg, client));
client.on('messageUpdate', (o, n) => messageUpdate.execute(o, n, client));
client.on('guildMemberRemove', (m) => guildMemberRemove.execute(m, client));
client.on('voiceStateUpdate', (o, n) => voiceLog.execute(o, n, client));

client.once('clientReady', async () => {
  console.log(`✅ البوت شغّال: ${client.user.tag}`);
  client.user.setActivity(`🤖 ${commands.length} أمر | /مساعدة`, { type: 3 });

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    // مسح الأوامر العالمية القديمة أولاً (تمنع ظهور الأوامر القديمة)
    await rest.put(Routes.applicationCommands(client.user.id), { body: [] });

    // مسح وإعادة تسجيل الأوامر في كل سيرفر
    for (const guild of client.guilds.cache.values()) {
      await rest.put(Routes.applicationGuildCommands(client.user.id, guild.id), { body: commands });
    }
    console.log(`✅ تم تسجيل ${commands.length} أمر بنجاح في ${client.guilds.cache.size} سيرفر`);
  } catch (err) {
    console.error('خطأ في تسجيل الأوامر:', err);
  }
});

client.on('guildCreate', async (guild) => {
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  try {
    await rest.put(Routes.applicationGuildCommands(client.user.id, guild.id), { body: commands });
    console.log(`✅ تم تسجيل الأوامر في: ${guild.name}`);
  } catch (err) {
    console.error('خطأ في تسجيل الأوامر:', err);
  }
});

process.on('unhandledRejection', (err) => {
  console.error('خطأ غير متوقع:', err);
});

client.login(process.env.DISCORD_TOKEN);

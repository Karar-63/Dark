import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '../../data');

if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

function load(file) {
  const path = join(DATA_DIR, file);
  if (!existsSync(path)) return {};
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return {}; }
}

function save(file, data) {
  writeFileSync(join(DATA_DIR, file), JSON.stringify(data, null, 2));
}

export const db = {
  economy: {
    get(guildId, userId) {
      const d = load('economy.json');
      return d[`${guildId}-${userId}`] || { coins: 0, bank: 0, lastDaily: 0, lastWork: 0, lastRob: 0 };
    },
    set(guildId, userId, data) {
      const d = load('economy.json');
      d[`${guildId}-${userId}`] = data;
      save('economy.json', d);
    },
    getAll(guildId) {
      const d = load('economy.json');
      return Object.entries(d)
        .filter(([k]) => k.startsWith(`${guildId}-`))
        .map(([k, v]) => ({ userId: k.split('-')[1], ...v }))
        .sort((a, b) => (b.coins + b.bank) - (a.coins + a.bank));
    }
  },
  levels: {
    get(guildId, userId) {
      const d = load('levels.json');
      return d[`${guildId}-${userId}`] || { xp: 0, level: 0, messages: 0 };
    },
    set(guildId, userId, data) {
      const d = load('levels.json');
      d[`${guildId}-${userId}`] = data;
      save('levels.json', d);
    },
    getAll(guildId) {
      const d = load('levels.json');
      return Object.entries(d)
        .filter(([k]) => k.startsWith(`${guildId}-`))
        .map(([k, v]) => ({ userId: k.split('-')[1], ...v }))
        .sort((a, b) => b.xp - a.xp);
    }
  },
  warnings: {
    get(guildId, userId) {
      const d = load('warnings.json');
      return d[`${guildId}-${userId}`] || [];
    },
    add(guildId, userId, warn) {
      const d = load('warnings.json');
      const key = `${guildId}-${userId}`;
      if (!d[key]) d[key] = [];
      d[key].push(warn);
      save('warnings.json', d);
      return d[key];
    },
    clear(guildId, userId) {
      const d = load('warnings.json');
      d[`${guildId}-${userId}`] = [];
      save('warnings.json', d);
    }
  },
  automod: {
    get(guildId) {
      const d = load('automod.json');
      return d[guildId] || { badWords: [], antiSpam: true, antiLinks: false, logChannel: null };
    },
    set(guildId, data) {
      const d = load('automod.json');
      d[guildId] = data;
      save('automod.json', d);
    }
  },
  giveaways: {
    getAll() { return load('giveaways.json'); },
    set(id, data) {
      const d = load('giveaways.json');
      d[id] = data;
      save('giveaways.json', d);
    },
    delete(id) {
      const d = load('giveaways.json');
      delete d[id];
      save('giveaways.json', d);
    }
  },
  config: {
    get(guildId) {
      const d = load('config.json');
      return d[guildId] || { logChannel: null, ticketCategory: null, ticketCount: 0 };
    },
    set(guildId, data) {
      const d = load('config.json');
      d[guildId] = { ...(d[guildId] || {}), ...data };
      save('config.json', d);
    }
  }
};

export function xpForLevel(level) {
  return 5 * level * level + 50 * level + 100;
}

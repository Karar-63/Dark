export default {
  name: 'interactionCreate',
  once: false,
  async execute(interaction, client) {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction, client);
    } catch (err) {
      console.error(`خطأ في تنفيذ الأمر ${interaction.commandName}:`, err.message);
      const msg = { content: '❌ حدث خطأ أثناء تنفيذ الأمر. حاول مرة أخرى.', flags: 64 };
      try {
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(msg);
        } else if (!interaction.isExpired?.()) {
          await interaction.reply(msg);
        }
      } catch {}
    }
  }
};

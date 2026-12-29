// Connects the Telegram bot to the deployed backend (run once, and again if the backend address changes).
//
//   npm run telegram:webhook -- https://your-backend.vercel.app    register the webhook
//   npm run telegram:webhook                                        show the current status
//
// Reads TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET from backend/.env (or the environment).
// The secret must be the same value as TELEGRAM_WEBHOOK_SECRET on the deployed backend.

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const base = (process.argv[2] || '').replace(/\/+$/, '');

const api = async (method, body = {}) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const json = await res.json();
  if (!json.ok) throw new Error(`${method} failed: ${json.description}`);
  return json.result;
};

async function main() {
  if (!token) throw new Error('Set TELEGRAM_BOT_TOKEN in backend/.env (from @BotFather).');

  if (base) {
    if (!/^https:\/\//.test(base)) throw new Error('The backend address must start with https://');
    if (!/^[A-Za-z0-9_-]{16,256}$/.test(secret || '')) {
      throw new Error('Set TELEGRAM_WEBHOOK_SECRET in backend/.env: 16 to 256 letters, digits, _ or -.');
    }
    await api('setWebhook', {
      url: `${base}/api/telegram/webhook`,
      secret_token: secret,
      allowed_updates: ['message', 'edited_message', 'callback_query'],
      drop_pending_updates: true
    });
    await api('setMyCommands', {
      commands: [
        { command: 'start', description: 'How to use this bot, and your Telegram user ID' },
        { command: 'videos', description: 'Check YouTube for new videos now' }
      ]
    });
    console.log('Webhook registered.');
  }

  const me = await api('getMe');
  const info = await api('getWebhookInfo');
  console.log(`Bot:      @${me.username}`);
  console.log(`Webhook:  ${info.url || '(not set)'}`);
  console.log(`Pending:  ${info.pending_update_count}`);
  if (info.last_error_message) {
    console.log(`Last error: ${info.last_error_message} (${new Date(info.last_error_date * 1000).toISOString()})`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

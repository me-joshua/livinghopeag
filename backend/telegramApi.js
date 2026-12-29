// Messages the bot sends on its own. (Answers to a message go back in the webhook response: routes/telegram.js.)

const allowedUserIds = () => new Set(
  (process.env.TELEGRAM_ALLOWED_USER_IDS || '').split(',').map((id) => id.trim()).filter(Boolean)
);

async function callTelegram(method, body) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN is not set');
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(6000)
  });
  const result = await response.json();
  if (!result.ok) throw new Error(`Telegram ${method} failed: ${result.description}`);
  return result.result;
}

/** Sends to everyone allowed to use the bot. A failure is logged, never thrown: the website is already updated. */
async function tellAdmins(text, replyMarkup) {
  await Promise.all([...allowedUserIds()].map(async (id) => {
    const message = { chat_id: id, text, reply_markup: replyMarkup, link_preview_options: { is_disabled: true } };
    try {
      await callTelegram('sendMessage', message).catch(() => callTelegram('sendMessage', message)); // one more try
    } catch (error) {
      console.error('Could not message an admin on Telegram:', error.message);
    }
  }));
}

module.exports = { allowedUserIds, callTelegram, tellAdmins };

export default async function handler(req, res) {
  // Дозволяємо тільки POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { name, phone } = req.body;

  // Базова валідація на сервері
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    return res.status(400).json({ error: "Невалідне ім'я" });
  }
  if (!phone || typeof phone !== "string" || !/^\+380\d{9}$/.test(phone)) {
    return res.status(400).json({ error: "Невалідний номер телефону" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.error("TELEGRAM_BOT_TOKEN або TELEGRAM_CHAT_ID не задані");
    return res.status(500).json({ error: "Сервер не налаштований" });
  }

  const text =
    "Нова заявка з сайту:\n" +
    "Ім'я: " + name.trim() + "\n" +
    "Телефон: " + phone;

  try {
    const tgRes = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
      }
    );

    if (!tgRes.ok) {
      const errorBody = await tgRes.text();
      console.error("Telegram API error:", errorBody);
      return res.status(502).json({ error: "Помилка Telegram API" });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Fetch error:", err);
    return res.status(502).json({ error: "Не вдалося зв'язатися з Telegram" });
  }
}

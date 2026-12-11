const crypto = require("crypto");
const { PRODUCTS } = require("../lib/products");

module.exports = async (req, res) => {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const { productId, nick } = req.body || {};
    const product = PRODUCTS[productId];

    if (!product) {
        return res.status(400).json({ error: "Неизвестный товар" });
    }
    if (!nick || !/^[A-Za-z0-9_]{3,16}$/.test(nick)) {
        return res.status(400).json({ error: "Некорректный ник" });
    }

    const shopId = process.env.YOOKASSA_SHOP_ID;
    const secretKey = process.env.YOOKASSA_SECRET_KEY;
    if (!shopId || !secretKey) {
        return res.status(500).json({ error: "Оплата не настроена" });
    }

    const host = req.headers.host;
    const payload = {
        amount: { value: product.price.toFixed(2), currency: "RUB" },
        confirmation: {
            type: "redirect",
            return_url: `https://${host}/success.html`,
        },
        capture: true,
        description: `${product.label} — MayTime`,
        metadata: { nick, productId },
    };

    try {
        const resp = await fetch("https://api.yookassa.ru/v3/payments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Basic " + Buffer.from(`${shopId}:${secretKey}`).toString("base64"),
                "Idempotence-Key": crypto.randomUUID(),
            },
            body: JSON.stringify(payload),
        });

        const data = await resp.json();
        if (!resp.ok || !data.confirmation || !data.confirmation.confirmation_url) {
            return res.status(502).json({ error: "Ошибка платёжной системы" });
        }

        return res.status(200).json({ confirmationUrl: data.confirmation.confirmation_url });
    } catch (e) {
        return res.status(502).json({ error: "Ошибка платёжной системы" });
    }
};

const net = require("net");
const { PRODUCTS } = require("../lib/products");

// Защита от повторной выдачи одного платежа в рамках тёплого инстанса функции.
const processed = new Set();

function yookassaAuth() {
    const shopId = process.env.YOOKASSA_SHOP_ID;
    const secretKey = process.env.YOOKASSA_SECRET_KEY;
    return "Basic " + Buffer.from(`${shopId}:${secretKey}`).toString("base64");
}

async function fetchPayment(paymentId) {
    const resp = await fetch(`https://api.yookassa.ru/v3/payments/${paymentId}`, {
        headers: { Authorization: yookassaAuth() },
    });
    if (!resp.ok) throw new Error("YooKassa API error");
    return resp.json();
}

// Минимальный клиент Source RCON: авторизация и выполнение одной команды.
function rconExec(host, port, password, command) {
    return new Promise((resolve, reject) => {
        const socket = net.connect({ host, port: Number(port) });
        let buffer = Buffer.alloc(0);
        let authed = false;
        socket.setTimeout(8000);

        function send(id, type, body) {
            const bodyBuf = Buffer.from(body, "utf8");
            const size = 4 + 4 + bodyBuf.length + 2;
            const packet = Buffer.alloc(4 + size);
            packet.writeInt32LE(size, 0);
            packet.writeInt32LE(id, 4);
            packet.writeInt32LE(type, 8);
            bodyBuf.copy(packet, 12);
            socket.write(packet);
        }

        socket.on("connect", () => send(1, 3, password)); // AUTH
        socket.on("data", (chunk) => {
            buffer = Buffer.concat([buffer, chunk]);
            while (buffer.length >= 4) {
                const size = buffer.readInt32LE(0);
                if (buffer.length < 4 + size) break;
                const id = buffer.readInt32LE(4);
                buffer = buffer.subarray(4 + size);
                if (!authed) {
                    if (id === -1) {
                        socket.end();
                        return reject(new Error("RCON auth failed"));
                    }
                    authed = true;
                    send(2, 2, command); // EXECCOMMAND
                } else {
                    socket.end();
                    return resolve();
                }
            }
        });
        socket.on("timeout", () => {
            socket.destroy();
            reject(new Error("RCON timeout"));
        });
        socket.on("error", reject);
    });
}

function buildCommand(product, nick) {
    if (product.type === "coins") {
        const tpl = process.env.COINS_COMMAND || "/eco give {nick} {amount}";
        return tpl.replace("{nick}", nick).replace("{amount}", String(product.amount));
    }
    const tpl = process.env.RANK_COMMAND || "/lp user {nick} parent set {group}";
    return tpl.replace("{nick}", nick).replace("{group}", product.group);
}

module.exports = async (req, res) => {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const notification = req.body || {};
    if (notification.event !== "payment.succeeded") {
        return res.status(200).json({ ok: true });
    }

    const paymentId = notification.object && notification.object.id;
    if (!paymentId || processed.has(paymentId)) {
        return res.status(200).json({ ok: true });
    }

    try {
        // Не доверяем телу уведомления — перепроверяем платёж через API ЮKassa.
        const payment = await fetchPayment(paymentId);
        if (payment.status !== "succeeded") {
            return res.status(200).json({ ok: true });
        }

        const { nick, productId } = payment.metadata || {};
        const product = PRODUCTS[productId];
        if (!product || !nick || !/^[A-Za-z0-9_]{3,16}$/.test(nick)) {
            return res.status(200).json({ ok: true });
        }

        const expected = product.price.toFixed(2);
        const paid = payment.amount && payment.amount.value;
        if (paid !== expected) {
            return res.status(200).json({ ok: true });
        }

        const rconHost = process.env.RCON_HOST || "lolinmorbifa.gamepvp.ru";
        const rconPort = process.env.RCON_PORT || "25575";
        const rconPassword = process.env.RCON_PASSWORD || "";
        const command = buildCommand(product, nick);

        await rconExec(rconHost, rconPort, rconPassword, command);
        processed.add(paymentId);
        return res.status(200).json({ ok: true });
    } catch (e) {
        // 500 -> ЮKassa повторит уведомление позже.
        return res.status(500).json({ error: "Internal error" });
    }
};

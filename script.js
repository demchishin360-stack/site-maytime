const IP = "lolinmorbifa.gamepvp.ru";
const PORT = "25565";

function copyIp(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast("IP скопировано");
    });
}

function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
}

function setupCopyBtns() {
    const btn1 = document.getElementById("copyBtn");
    const btn2 = document.getElementById("copyBtn2");
    const ipValue = document.getElementById("ipValue");
    if (btn1) btn1.addEventListener("click", () => copyIp(ipValue ? ipValue.textContent : IP));
    if (btn2) btn2.addEventListener("click", () => copyIp(IP));
}

async function fetchStatus() {
    const statusEl = document.getElementById("status");
    const dot = statusEl ? statusEl.querySelector(".status-dot") : null;
    const text = statusEl ? statusEl.querySelector(".status-text") : null;
    if (!statusEl) return;

    try {
        const res = await fetch(`https://api.mcsrvstat.us/2/${IP}`, { signal: AbortSignal.timeout(6000) });
        const data = await res.json();
        if (data.online && data.players.online > 0) {
            statusEl.style.background = "rgba(34, 197, 94, 0.1)";
            statusEl.style.borderColor = "rgba(34, 197, 94, 0.2)";
            statusEl.style.color = "#22c55e";
            dot.style.background = "#22c55e";
            text.textContent = `Онлайн (${data.players.online}/${data.players.max})`;
        } else {
            setOffline();
        }
    } catch (e) {
        setOffline();
    }

    function setOffline() {
        statusEl.style.background = "rgba(239, 68, 68, 0.1)";
        statusEl.style.borderColor = "rgba(239, 68, 68, 0.2)";
        statusEl.style.color = "#ef4444";
        dot.style.background = "#ef4444";
        text.textContent = "Офлайн";
    }
}

function renderRanks() {
    const grid = document.getElementById("ranksGrid");
    if (!grid) return;
    const ranks = [
        { name: "VIP", desc: "Начальный донатный ранг с базовыми привилегиями", price: "19 ₽" },
        { name: "Baron", desc: "Расширенные возможности и команды", price: "59 ₽" },
        { name: "Vikont", desc: "Больше привилегий и приоритет в очереди", price: "149 ₽" },
        { name: "Graf", desc: "Премиум ранг с эксклюзивными бонусами", price: "299 ₽" },
        { name: "Markiz", desc: "Высокий ранг для активных игроков сервера", price: "459 ₽" },
        { name: "Gercog", desc: "Топовый ранг с максимальными возможностями", price: "599 ₽" },
        { name: "God", desc: "Высший ранг сервера с максимальными привилегиями", price: "749 ₽" },
    ];
    grid.innerHTML = ranks.map(r => `
        <div class="rank-card" data-type="rank" data-name="${r.name}" data-price="${r.price}" title="Нажмите для оплаты">
            <div class="rank-name">${r.name}</div>
            <div class="rank-desc">${r.desc}</div>
            <div class="rank-price">${r.price}</div>
        </div>
    `).join("");
}

function renderEvents() {
    const grid = document.getElementById("eventsGrid");
    if (!grid) return;
    grid.innerHTML = `
        <div class="event-card event-info" style="grid-column: 1 / -1; text-align:center;">
            <div class="event-name" style="font-size:1.1rem;">📅 Ежедневные ивенты</div>
            <div class="event-desc" style="font-size:0.95rem;">Когда онлайн набирает 15+ человек, мы запускаем крутую раздачу.</div>
        </div>
    `;
}

function renderEconomy() {
    const grid = document.getElementById("economyGrid");
    if (!grid) return;
    const items = [
        { icon: "💰", title: "Баланс", desc: "Зарабатывайте деньги за активность и продажу предметов" },
        { icon: "🏪", title: "Магазин", desc: "Покупайте ресурсы,ранги и улучшения за игровые деньги" },
        { icon: "🏦", title: "Транзакции", desc: "Переводите деньги другим игрокам безопасно" },
    ];
    grid.innerHTML = items.map(i => `
        <div class="economy-item">
            <div class="economy-icon">${i.icon}</div>
            <div class="economy-title">${i.title}</div>
            <div class="economy-desc">${i.desc}</div>
        </div>
    `).join("");
}

function renderCoins() {
    const grid = document.getElementById("coinsGrid");
    if (!grid) return;
    const coins = [
        { amount: "15 000", price: "9,99 ₽" },
        { amount: "300 000", price: "14,99 ₽" },
        { amount: "500 000", price: "19,99 ₽" },
        { amount: "1 000 000", price: "34,99 ₽" },
        { amount: "10 000 000", price: "59,99 ₽" },
        { amount: "30 000 000", price: "109,99 ₽" },
    ];
    grid.innerHTML = coins.map(c => `
        <div class="coin-card" data-type="coins" data-name="${c.amount} монет" data-price="${c.price}" title="Нажмите для оплаты">
            <div class="coin-amount">${c.amount} монет</div>
            <div class="coin-price">${c.price}</div>
        </div>
    `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
    setupCopyBtns();
    fetchStatus();
    setInterval(fetchStatus, 10000);
    renderRanks();
    renderEvents();
    renderEconomy();
    renderCoins();
    setupPayment();
});

function setupPayment() {
    const payModal = document.getElementById("paymentModal");
    const payOverlay = document.getElementById("paymentOverlay");
    const payClose = document.getElementById("paymentClose");
    const payTitle = document.getElementById("paymentTitle");
    const payDesc = document.getElementById("paymentDesc");
    const payNick = document.getElementById("payNick");
    const payYkBtn = document.getElementById("payModalYookassa");
    const paySupBtn = document.getElementById("payModalSupport");

    const ykModal = document.getElementById("yookassaModal");
    const ykOverlay = document.getElementById("yookassaOverlay");
    const ykClose = document.getElementById("yookassaClose");
    const ykGotIt = document.getElementById("yookassaGotIt");

    let selectedType = "";
    let selectedName = "";
    let selectedPrice = "";

    function openPaymentModal(type, name, price) {
        selectedType = type;
        selectedName = name;
        selectedPrice = price;
        if (payTitle) payTitle.textContent = type === "rank" ? `Оплата ранга ${name}` : `Оплата монет`;
        if (payDesc) payDesc.textContent = `${name} — ${price}. Введите ник и выберите способ оплаты.`;
        if (payModal) payModal.classList.add("show");
    }

    function closePaymentModal() {
        if (payModal) payModal.classList.remove("show");
    }

    // Клик по карточкам рангов и монет (делегирование)
    document.addEventListener("click", (e) => {
        const card = e.target.closest(".rank-card, .coin-card");
        if (!card) return;
        openPaymentModal(card.dataset.type, card.dataset.name, card.dataset.price);
    });

    if (payOverlay) payOverlay.addEventListener("click", closePaymentModal);
    if (payClose) payClose.addEventListener("click", closePaymentModal);

    if (payYkBtn) {
        payYkBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const nick = payNick ? payNick.value.trim() : "";
            if (!nick) {
                showToast("Введите ник в игре");
                return;
            }
            closePaymentModal();
            if (ykModal) ykModal.classList.add("show");
        });
    }

    if (paySupBtn) {
        paySupBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const nick = payNick ? payNick.value.trim() : "";
            if (!nick) {
                showToast("Введите ник в игре");
                return;
            }
            const label = selectedType === "rank" ? "Заказ ранга" : "Заказ монет";
            const text = `${label}: nick=${nick}, товар=${selectedName}, цена=${selectedPrice}`;
            const url = `https://t.me/MayTimeHelp_bot?text=${encodeURIComponent(text)}`;
            window.open(url, "_blank");
        });
    }

    function closeYkModal() {
        if (ykModal) ykModal.classList.remove("show");
    }

    if (ykOverlay) ykOverlay.addEventListener("click", closeYkModal);
    if (ykClose) ykClose.addEventListener("click", closeYkModal);
    if (ykGotIt) ykGotIt.addEventListener("click", closeYkModal);
}

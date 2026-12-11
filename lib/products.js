// Общий каталог товаров: используется и при создании платежа, и при выдаче товара по вебхуку.
// Цены — в рублях (RUB).

const PRODUCTS = {
    // Монеты
    "coins_15000":    { type: "coins", amount: 15000,    price: 9.99,   label: "15 000 монет" },
    "coins_300000":   { type: "coins", amount: 300000,   price: 14.99,  label: "300 000 монет" },
    "coins_500000":   { type: "coins", amount: 500000,   price: 19.99,  label: "500 000 монет" },
    "coins_1000000":  { type: "coins", amount: 1000000,  price: 34.99,  label: "1 000 000 монет" },
    "coins_10000000": { type: "coins", amount: 10000000, price: 59.99,  label: "10 000 000 монет" },
    "coins_30000000": { type: "coins", amount: 30000000, price: 109.99, label: "30 000 000 монет" },

    // Ранги. group — название группы на сервере (LuckPerms), должно совпадать с сервером.
    "rank_VIP":    { type: "rank", group: "vip",    price: 19,  label: "Ранг VIP" },
    "rank_Baron":  { type: "rank", group: "baron",  price: 59,  label: "Ранг Baron" },
    "rank_Vikont": { type: "rank", group: "vikont", price: 149, label: "Ранг Vikont" },
    "rank_Graf":   { type: "rank", group: "graf",   price: 299, label: "Ранг Graf" },
    "rank_Markiz": { type: "rank", group: "markiz", price: 459, label: "Ранг Markiz" },
    "rank_Gercog": { type: "rank", group: "gercog", price: 599, label: "Ранг Gercog" },
    "rank_God":    { type: "rank", group: "god",    price: 749, label: "Ранг God" },
};

module.exports = { PRODUCTS };

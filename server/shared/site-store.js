const { readDocument, writeDocument } = require("./document-store");

const SITE_SETTINGS_FALLBACK = {
  siteTitle: "Alpha Sector",
  brandLabel: "Alpha Sector",
  home: {
    eyebrow: "STALKER RP / RP-гілка загону",
    title: "Alpha Sector",
    lead: "Загальна інформація для всіх бійців Синдикату: базовий лор, внутрішні правила, RP-структура, бойові регламенти, контакти та робочі матеріали загону.",
    motto: [
      "Ми працюємо тихо.",
      "Ми працюємо точно.",
      "Немає нічого особистого. Є лише контракт."
    ],
    footer: "Сайт уже зібраний як RP-досьє загону «Альфа». Основний доступ тепер працює через локальний логін, пароль і код. Додатково: /sales, /tablitsya-aktyvnosti і /zakryta-baza."
  },
  login: {
    eyebrow: "Secure Login",
    title: "Вхід до закритого сектору",
    lead: "Для доступу до внутрішніх матеріалів уведи логін, пароль та спеціальний код доступу. Discord-авторизація більше не використовується."
  },
  base: {
    eyebrow: "Internal Access / Secure Core",
    title: "Закрита база",
    lead: "Одна точка входу для внутрішніх матеріалів, таблиці активності, контактів і командного редагування прайсу."
  },
  sales: {
    eyebrow: "SYNDICATE MARKET",
    title: "Торгова витрина Alpha Sector",
    lead: "Завантажуємо актуальний каталог контрактного вузла...",
    footer: "Публічна вітрина Alpha Sector. Закритий контур і внутрішнє керування доступні лише після локальної авторизації."
  }
};

async function readSiteSettings() {
  return readDocument("site-settings", SITE_SETTINGS_FALLBACK);
}

async function writeSiteSettings(settings) {
  return writeDocument("site-settings", settings);
}

module.exports = {
  SITE_SETTINGS_FALLBACK,
  readSiteSettings,
  writeSiteSettings
};

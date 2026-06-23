-- generated from current live site state
insert into public.site_documents (key, payload)
values
  ('users', $json$
[
  {
    "id": "leader-merc",
    "username": "leader_merc",
    "password": "ChangeMeMercLeader!",
    "displayName": "Лідер найманців",
    "role": "leader_merc",
    "status": "active",
    "mustChangePassword": true
  },
  {
    "id": "leader-bandit",
    "username": "leader_bandit",
    "password": "ChangeMeBanditLeader!",
    "displayName": "Лідер братви",
    "role": "leader_bandit",
    "status": "active",
    "mustChangePassword": true
  },
  {
    "id": "trader-alpha",
    "username": "trader_alpha",
    "password": "ChangeMeTrader!",
    "displayName": "Торговець",
    "role": "trader",
    "status": "active",
    "mustChangePassword": true
  },
  {
    "id": "fighter-alpha",
    "username": "fighter_alpha",
    "password": "ChangeMeFighter!",
    "displayName": "Боєць складу",
    "role": "member",
    "status": "active",
    "mustChangePassword": true
  }
]

$json$::jsonb),
  ('auth-config', $json$
{
  "siteTitle": "Alpha Sector",
  "globalAccessCode": "SECTOR-2016",
  "roles": {
    "member": {
      "label": "Боєць складу",
      "permissions": ["view_online", "view_materials", "view_contacts"]
    },
    "trader": {
      "label": "Торговець",
      "permissions": ["view_online", "view_materials", "view_contacts", "manage_prices"]
    },
    "leader_merc": {
      "label": "Лідер найманців",
      "permissions": ["view_online", "view_materials", "view_contacts", "manage_prices", "manage_roles", "manage_site", "view_admin"]
    },
    "leader_bandit": {
      "label": "Лідер братви",
      "permissions": ["view_online", "view_materials", "view_contacts", "manage_bandit_prices", "manage_bandit_section", "view_admin"]
    }
  }
}

$json$::jsonb),
  ('catalog', $json$
{
  "meta": {
    "eyebrow": "SYNDICATE MARKET / 2016 / TRADE NODE",
    "title": "Торгова витрина Alpha Sector",
    "lead": "Окремий контрактний каталог для швидкого зв'язку по RP: зброя, оптика, боєприпаси, магазини та спорядження. Усе подано стисло, чисто й без зайвого шуму.",
    "updatedLabel": "Актуальна наявність і ціни"
  },
  "summary": [
    {
      "label": "Формат",
      "title": "Контрактна торгівля",
      "text": "Позиції зібрані для швидкого погодження замовлення: зрозуміла ціна, короткий опис і мінімум зайвого публічного шуму."
    },
    {
      "label": "Знижки",
      "title": "Обсяг дає умови",
      "text": "Від 3 стволів -10%, від 5 -15%, від 10 -25%. Для окремого спорядження від 5 одиниць діє додаткова знижка 30%."
    },
    {
      "label": "Контакт",
      "title": "Спочатку RP-вхід",
      "text": "Публічна частина показує лише вітрину. Вихід на продавця йде через RP-контакт на Барі та подальше узгодження формату видачі."
    }
  ],
  "sections": [
    {
      "id": "weapons",
      "tag": "Weapons",
      "title": "Зброя",
      "layout": "mixed"
    },
    {
      "id": "optics",
      "tag": "Optics",
      "title": "Оптика",
      "layout": "compact"
    },
    {
      "id": "ammo",
      "tag": "Ammunition",
      "title": "Боєприпаси",
      "layout": "compact"
    },
    {
      "id": "magazines",
      "tag": "Magazines",
      "title": "Магазини",
      "layout": "compact"
    },
    {
      "id": "gear",
      "tag": "Storage & Gear",
      "title": "Спорядження та носії",
      "layout": "standard"
    }
  ],
  "items": [
    {
      "id": "kriss-vector",
      "section": "weapons",
      "title": "KRISS Vector",
      "price": 50000,
      "image": "assets/catalog/kriss-vector.png",
      "description": "Сучасний пістолет-кулемет з унікальною системою зниження віддачі. Добре підходить для ближнього бою та швидкої стрільби.",
      "meta": [
        "Формат: ближній бій",
        "Подача: швидка та стабільна"
      ],
      "featured": true,
      "visible": true
    },
    {
      "id": "beretta-92",
      "section": "weapons",
      "title": "Beretta 92",
      "price": 15000,
      "image": "assets/catalog/beretta-92.png",
      "description": "Класичний напівавтоматичний пістолет, відомий своєю надійністю та точністю. Використовується військовими та поліцією.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "g36a1",
      "section": "weapons",
      "title": "G36A1",
      "price": 400000,
      "image": "assets/catalog/g36a1.png",
      "description": "Німецька штурмова гвинтівка, легка та зручна у використанні. Підходить для середніх дистанцій.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "hk416",
      "section": "weapons",
      "title": "HK416 (AR-416)",
      "price": 200000,
      "image": "assets/catalog/hk416.png",
      "description": "Покращена версія платформи AR з газовим поршнем. Відзначається високою надійністю в складних умовах.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "ak5c",
      "section": "weapons",
      "title": "AK5C",
      "price": 150000,
      "image": "assets/catalog/ak5c.png",
      "description": "Шведська штурмова гвинтівка, модернізована версія західної платформи. Має хорошу ергономіку та стабільність.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "m40a1",
      "section": "weapons",
      "title": "M40A1",
      "price": 250000,
      "image": "assets/catalog/m40a1.png",
      "description": "Снайперська гвинтівка з високою точністю. Призначена для дальніх дистанцій і спокійної, контрольованої роботи.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "m4a1",
      "section": "weapons",
      "title": "M4A1",
      "price": 500000,
      "image": "assets/catalog/m4a1.png",
      "description": "Універсальна штурмова гвинтівка, широко використовується у військах. Легка, модульна та ефективна в різних сценаріях.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "hunting-scope",
      "section": "optics",
      "title": "Hunting Scope (4x / 8x / 12x)",
      "price": 40000,
      "image": "assets/catalog/hunting-scope.png",
      "description": "Оптичний приціл зі змінним збільшенням. Дозволяє ефективно вести стрільбу на різних дистанціях.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "g36-3x-scope",
      "section": "optics",
      "title": "G36 3x Scope",
      "price": 15000,
      "image": "assets/catalog/g36-3x-scope.png",
      "description": "Стандартний оптичний приціл для G36. Забезпечує стабільне трьохкратне збільшення та швидку роботу на середній дистанції.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "acog-6x48",
      "section": "optics",
      "title": "ACOG 6x48",
      "price": 40000,
      "image": "assets/catalog/acog-6x48.png",
      "description": "Потужний оптичний приціл із фіксованим збільшенням. Підходить для середніх і дальніх дистанцій.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "eotech-552",
      "section": "optics",
      "title": "EOTech 552 Sight",
      "price": 20000,
      "image": "assets/catalog/eotech-552.png",
      "description": "Коліматорний приціл для швидкого прицілювання. Ідеальний для ближнього бою та агресивного входу.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "ammo-9x19",
      "section": "ammo",
      "title": "9×19mm Parabellum",
      "price": 400,
      "image": "assets/catalog/ammo-9x19.png",
      "description": "Популярний пістолетний патрон. Використовується у більшості сучасних пістолетів та пістолетів-кулеметів.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "ammo-45fmj",
      "section": "ammo",
      "title": ".45 FMJ",
      "price": 500,
      "image": "assets/catalog/ammo-45fmj.png",
      "description": "Потужний патрон великого калібру з повною оболонкою кулі. Має сильну зупиняючу дію.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "ammo-9x18",
      "section": "ammo",
      "title": "9×18mm",
      "price": 300,
      "image": "assets/catalog/ammo-9x18.png",
      "description": "Пістолетний патрон, поширений у старіших моделях зброї. Відрізняється компактністю та стабільною подачею.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "ammo-308",
      "section": "ammo",
      "title": ".308 Winchester",
      "price": 2000,
      "image": "assets/catalog/ammo-308.png",
      "description": "Гвинтівковий патрон з високою точністю. Часто використовується у снайперських гвинтівках.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "ammo-762x54r",
      "section": "ammo",
      "title": "7.62×54mm R",
      "price": 2000,
      "image": "assets/catalog/ammo-762x54r.png",
      "description": "Потужний радянський патрон з великою дальністю. Використовується у снайперських системах та кулеметах.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "ammo-556",
      "section": "ammo",
      "title": "5.56×45mm NATO",
      "price": 600,
      "image": "assets/catalog/ammo-556.png",
      "description": "Стандартний патрон НАТО для штурмових гвинтівок. Легкий, швидкий і точний для стабільної роботи по дистанції.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "mag-c",
      "section": "magazines",
      "title": "Mag-C (30 rounds)",
      "price": 700,
      "image": "assets/catalog/mag-c.png",
      "description": "Стандартний магазин на 30 патронів. Підходить для різних типів штурмових гвинтівок.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "vector-mag-9x19",
      "section": "magazines",
      "title": "Vector Magazine 9×19 (30 rounds)",
      "price": 400,
      "image": "assets/catalog/vector-mag.png",
      "description": "Магазин для KRISS Vector під калібр 9×19. Забезпечує стабільну подачу патронів у швидкому темпі.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "vector-mag-45",
      "section": "magazines",
      "title": "Vector Magazine .45 (30 rounds)",
      "price": 600,
      "image": "assets/catalog/vector-mag.png",
      "description": "Магазин для KRISS Vector під .45 калібр. Дає більшу силу пострілу та щільну роботу на ближній дистанції.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "beretta-mag-9x19",
      "section": "magazines",
      "title": "Beretta 92 Magazine 9×19 (15 rounds)",
      "price": 200,
      "image": "assets/catalog/beretta-mag.png",
      "description": "Стандартний магазин для Beretta 92. Компактний, надійний і зручний для короткого виходу.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "beretta-mag-45",
      "section": "magazines",
      "title": "Beretta 92 Magazine .45 (15 rounds)",
      "price": 300,
      "image": "assets/catalog/beretta-mag.png",
      "description": "Магазин під більший калібр для Beretta. Дає більш потужний постріл при компактному форм-факторі.",
      "meta": [],
      "featured": false,
      "visible": true
    },
    {
      "id": "grey-tactical-backpack",
      "section": "gear",
      "title": "Grey Tactical Backpack",
      "price": 105000,
      "image": "assets/catalog/grey-tactical-backpack.png",
      "description": "Універсальний тактичний рюкзак великої місткості. Оснащений додатковими кріпленнями та відділеннями для спорядження.",
      "meta": [
        "Місткість: 100L",
        "Формат: довгі операції"
      ],
      "featured": false,
      "visible": true
    },
    {
      "id": "hazard4-drawbridge-bag",
      "section": "gear",
      "title": "Hazard 4 Drawbridge Bag",
      "price": 80000,
      "image": "assets/catalog/hazard4-drawbridge-bag.png",
      "description": "Компактна тактична сумка з швидким доступом до вмісту. Ідеальна для мобільних завдань і коротких виходів.",
      "meta": [
        "Місткість: 90L",
        "Знижка від 5 штук: -30%"
      ],
      "featured": false,
      "visible": true
    },
    {
      "id": "bulat-belt",
      "section": "gear",
      "title": "Bulat Leather Belt",
      "price": 10000,
      "image": "assets/catalog/bulat-belt.png",
      "description": "Шкіряний тактичний ремінь із підсумками. Дозволяє переносити необхідні речі швидкого доступу та зручно розподіляє навантаження.",
      "meta": [
        "Місткість: 24L",
        "Знижка від 5 штук: -30%"
      ],
      "featured": false,
      "visible": true
    }
  ],
  "contacts": {
    "title": "Основний канал",
    "lines": [
      "Щоб вийти на зв'язок по RP, потрібно прийти на Бар і написати фразу: \"ищим ельфом на баре\".",
      "Після цього вже узгоджується подальший вихід, замовлення та канал зв'язку без зайвого публічного шуму."
    ]
  },
  "updatedAt": "2026-06-06T12:00:00.000Z"
}

$json$::jsonb)
on conflict (key)
do update set
  payload = excluded.payload,
  updated_at = timezone('utc', now());

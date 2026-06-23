function formatPrice(value) {
  return new Intl.NumberFormat("uk-UA").format(Number(value || 0)).replace(/\u00A0/g, " ");
}

function createProductCard(item, featured) {
  const metaList = Array.isArray(item.meta) && item.meta.length
    ? `<ul class="product-card__meta">${item.meta.map((line) => `<li>${line}</li>`).join("")}</ul>`
    : "";

  return `
    <article class="product-card${featured ? " product-card--featured" : ""}">
      <div class="product-card__media">
        <img src="${item.image}" alt="${item.title}">
      </div>
      <div class="product-card__body">
        <div class="product-card__head">
          <h3>${item.title}</h3>
          <span class="product-card__price">${formatPrice(item.price)}</span>
        </div>
        <p class="product-card__desc">${item.description}</p>
        ${metaList}
      </div>
    </article>
  `;
}

function renderSection(section, items) {
  const featured = items.find((item) => item.featured);
  const regular = featured ? items.filter((item) => item.id !== featured.id) : items;
  const gridClass = section.layout === "compact" ? "catalog-grid catalog-grid--compact" : "catalog-grid";

  return `
    <section class="panel sales-section" id="${section.id}">
      <div class="panel__header">
        <p class="section-tag">${section.tag}</p>
        <h2>${section.title}</h2>
      </div>
      <div class="${gridClass}">
        ${featured ? createProductCard(featured, true) : ""}
        ${regular.map((item) => createProductCard(item, false)).join("")}
      </div>
    </section>
  `;
}

async function bootMarket() {
  const marketEyebrow = document.getElementById("marketEyebrow");
  const marketTitle = document.getElementById("marketTitle");
  const marketLead = document.getElementById("marketLead");
  const marketChips = document.getElementById("marketChips");
  const marketSummary = document.getElementById("marketSummary");
  const marketStatusHeading = document.getElementById("marketStatusHeading");
  const catalogRoot = document.getElementById("catalogRoot");
  const contactTitle = document.getElementById("contactTitle");
  const contactCard = document.getElementById("contactCard");

  try {
    const [catalogResponse, settingsResponse] = await Promise.all([
      fetch("/api/public/catalog"),
      fetch("/api/public/site-config")
    ]);

    const catalog = await catalogResponse.json();
    const settings = settingsResponse.ok ? await settingsResponse.json() : null;

    marketEyebrow.textContent = catalog.meta?.eyebrow || settings?.sales?.eyebrow || marketEyebrow.textContent;
    marketTitle.textContent = catalog.meta?.title || settings?.sales?.title || marketTitle.textContent;
    marketLead.textContent = catalog.meta?.lead || settings?.sales?.lead || marketLead.textContent;
    marketStatusHeading.textContent = catalog.meta?.updatedLabel || marketStatusHeading.textContent;

    const chips = (catalog.sections || []).map((section) => {
      const count = (catalog.items || []).filter((item) => item.section === section.id).length;
      return `<span class="sales-chip">${count} позицій: ${section.title.toLowerCase()}</span>`;
    });
    marketChips.innerHTML = chips.join("");

    marketSummary.innerHTML = (catalog.summary || []).map((entry) => `
      <article class="sales-note">
        <span class="sales-note__label">${entry.label}</span>
        <h3>${entry.title}</h3>
        <p>${entry.text}</p>
      </article>
    `).join("");

    catalogRoot.innerHTML = (catalog.sections || []).map((section) => {
      const items = (catalog.items || []).filter((item) => item.section === section.id);
      return renderSection(section, items);
    }).join("");

    contactTitle.textContent = catalog.contacts?.title || contactTitle.textContent;
    contactCard.innerHTML = (catalog.contacts?.lines || []).map((line) => `<p>${line}</p>`).join("");
  } catch {
    marketLead.textContent = "Не вдалося завантажити каталог. Спробуй оновити сторінку трохи пізніше.";
    marketSummary.innerHTML = `
      <article class="sales-note sales-note--wide">
        <span class="sales-note__label">Помилка</span>
        <h3>Каталог тимчасово недоступний</h3>
        <p>Публічна вітрина не змогла підтягнути дані. Звір сторінку пізніше або зв'яжись по RP через Бар.</p>
      </article>
    `;
  }
}

bootMarket();

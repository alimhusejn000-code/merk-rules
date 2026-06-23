async function loadSiteShell() {
  try {
    const response = await fetch("/api/public/site-config");
    const config = await response.json();
    if (!config) {
      return;
    }

    document.querySelectorAll("[data-site-brand]").forEach((node) => {
      node.textContent = config.brandLabel || config.siteTitle || node.textContent;
    });

    const page = document.body.dataset.page;
    const titleSuffix = document.body.dataset.titleSuffix || "";
    if (config.siteTitle) {
      document.title = titleSuffix ? `${config.siteTitle} | ${titleSuffix}` : config.siteTitle;
    }

    if (page === "home") {
      const eyebrow = document.getElementById("shellHomeEyebrow");
      const title = document.getElementById("shellHomeTitle");
      const lead = document.getElementById("shellHomeLead");
      const motto = document.getElementById("shellHomeMotto");
      const footer = document.getElementById("shellHomeFooter");

      if (eyebrow && config.home?.eyebrow) eyebrow.textContent = config.home.eyebrow;
      if (title && config.home?.title) title.textContent = config.home.title;
      if (lead && config.home?.lead) lead.textContent = config.home.lead;
      if (motto && Array.isArray(config.home?.motto)) {
        motto.innerHTML = config.home.motto.map((line) => `<p>${line}</p>`).join("");
      }
      if (footer && config.home?.footer) footer.innerHTML = config.home.footer;
    }

    if (page === "login") {
      const eyebrow = document.getElementById("shellLoginEyebrow");
      const title = document.getElementById("shellLoginTitle");
      const lead = document.getElementById("shellLoginLead");
      if (eyebrow && config.login?.eyebrow) eyebrow.textContent = config.login.eyebrow;
      if (title && config.login?.title) title.textContent = config.login.title;
      if (lead && config.login?.lead) lead.textContent = config.login.lead;
    }

    if (page === "base") {
      const eyebrow = document.getElementById("shellBaseEyebrow");
      const title = document.getElementById("shellBaseTitle");
      const lead = document.getElementById("shellBaseLead");
      if (eyebrow && config.base?.eyebrow) eyebrow.textContent = config.base.eyebrow;
      if (title && config.base?.title) title.textContent = config.base.title;
      if (lead && config.base?.lead) lead.textContent = config.base.lead;
    }

    if (page === "sales") {
      const footer = document.getElementById("shellSalesFooter");
      if (footer && config.sales?.footer) {
        footer.textContent = config.sales.footer;
      }
    }
  } catch {
    // Keep static fallback text if config is not available.
  }
}

loadSiteShell();

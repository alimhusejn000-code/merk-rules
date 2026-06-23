let catalogState = null;
let selectedItemId = null;
let currentUser = null;

const userState = {
  users: [],
  roles: [],
  selectedUserId: null,
  mode: "edit"
};

const siteState = {
  settings: null,
  auth: null
};

const adminHeroStatus = document.getElementById("adminHeroStatus");
const adminNavActions = document.getElementById("adminNavActions");
const storageNote = document.getElementById("storageNote");
const adminLayout = document.getElementById("adminLayout");
const adminOverview = document.getElementById("adminOverview");
const adminOverviewCards = document.getElementById("adminOverviewCards");
const adminRoadmap = document.getElementById("adminRoadmap");
const adminRoadmapCards = document.getElementById("adminRoadmapCards");
const itemList = document.getElementById("itemList");
const itemForm = document.getElementById("itemForm");
const editorTitle = document.getElementById("editorTitle");
const sectionSelect = document.getElementById("sectionSelect");
const adminSaveStatus = document.getElementById("adminSaveStatus");
const addItemButton = document.getElementById("addItemButton");
const duplicateItemButton = document.getElementById("duplicateItemButton");
const deleteItemButton = document.getElementById("deleteItemButton");
const saveCatalogButton = document.getElementById("saveCatalogButton");
const exportCatalogButton = document.getElementById("exportCatalogButton");

const userAdminSection = document.getElementById("userAdminSection");
const userAdminStatus = document.getElementById("userAdminStatus");
const userList = document.getElementById("userList");
const userForm = document.getElementById("userForm");
const userEditorTitle = document.getElementById("userEditorTitle");
const userRoleSelect = document.getElementById("userRoleSelect");
const newUserButton = document.getElementById("newUserButton");
const saveUserButton = document.getElementById("saveUserButton");
const setPasswordButton = document.getElementById("setPasswordButton");
const deleteUserButton = document.getElementById("deleteUserButton");

const siteAdminSection = document.getElementById("siteAdminSection");
const siteAdminStatus = document.getElementById("siteAdminStatus");
const siteSettingsForm = document.getElementById("siteSettingsForm");
const logsSection = document.getElementById("logsSection");
const logList = document.getElementById("logList");

function formatPrice(value) {
  return new Intl.NumberFormat("uk-UA").format(Number(value || 0)).replace(/\u00A0/g, " ");
}

function formatTime(value) {
  try {
    return new Intl.DateTimeFormat("uk-UA", {
      dateStyle: "short",
      timeStyle: "medium"
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function getJson(url, options = {}) {
  const response = await fetch(url, { credentials: "include", ...options });
  if (response.status === 428) {
    window.location.href = "/change-password";
    throw new Error("PASSWORD_CHANGE_REQUIRED");
  }
  const data = await response.json();
  return { response, data };
}

function getSelectedItem() {
  return (catalogState?.items || []).find((item) => item.id === selectedItemId) || null;
}

function getSelectedManagedUser() {
  return userState.users.find((user) => user.id === userState.selectedUserId) || null;
}

function canManageUsers(permissions = []) {
  return permissions.includes("manage_roles") || permissions.includes("manage_site");
}

function renderOverviewCards(user, permissions, catalog) {
  const visibleItems = (catalog.items || []).filter((item) => item.visible !== false).length;
  const hiddenItems = (catalog.items || []).filter((item) => item.visible === false).length;
  const sectionTitles = (catalog.sections || []).map((section) => section.title).join(", ");

  const cards = [
    {
      title: "Current role",
      text: `${user.roleLabel}. This role defines which internal pages and control tools are available in this sector.`
    },
    {
      title: "Catalog state",
      text: `${visibleItems} public items, ${hiddenItems} hidden items. Active sections: ${sectionTitles}.`
    },
    {
      title: "Available actions",
      text: canManageUsers(permissions)
        ? "Full catalog control plus leader-side access management, password resets, shell settings, and audit history."
        : "Catalog editing, price changes, visibility control, and JSON export for the current market layout."
    }
  ];

  adminOverviewCards.innerHTML = cards.map((card) => `
    <article class="doc-card">
      <h3>${card.title}</h3>
      <p>${card.text}</p>
    </article>
  `).join("");

  adminOverview.classList.remove("is-hidden");
}

function renderRoadmapCards(permissions) {
  const cards = [
    {
      title: "Local role model",
      text: "The site already works through username, password, and access code without Discord login."
    },
    {
      title: "Catalog CMS",
      text: "The pricing showcase is now data-driven, so adding, hiding, removing, and adjusting lots no longer depends on raw HTML edits."
    },
    {
      title: "Sector architecture",
      text: "The current base is ready to split into mercenary, bandit, agent, and trusted-stalker sections in the next patch."
    }
  ];

  if (canManageUsers(permissions)) {
    cards.push({
      title: "Leader contour",
      text: "Leader accounts can already create users, change roles, disable access, rotate passwords, edit shell texts, and inspect the recent action log."
    });
  }

  adminRoadmapCards.innerHTML = cards.map((card) => `
    <article class="doc-card">
      <h3>${card.title}</h3>
      <p>${card.text}</p>
    </article>
  `).join("");

  adminRoadmap.classList.remove("is-hidden");
}

function renderSectionOptions() {
  sectionSelect.innerHTML = (catalogState?.sections || []).map((section) => `<option value="${section.id}">${section.title}</option>`).join("");
}

function renderItemList() {
  itemList.innerHTML = (catalogState?.items || []).map((item) => `
    <button class="admin-list__item${item.id === selectedItemId ? " is-active" : ""}" type="button" data-item-id="${item.id}">
      <strong>${item.title}</strong>
      <span>${item.section} &bull; ${formatPrice(item.price)}</span>
    </button>
  `).join("");

  itemList.querySelectorAll("[data-item-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedItemId = button.dataset.itemId;
      renderItemList();
      fillEditor();
    });
  });
}

function fillEditor() {
  const item = getSelectedItem();
  if (!item) {
    editorTitle.textContent = "Choose an item";
    itemForm.reset();
    return;
  }

  editorTitle.textContent = `Editing: ${item.title}`;
  itemForm.elements.id.value = item.id;
  itemForm.elements.section.value = item.section;
  itemForm.elements.title.value = item.title;
  itemForm.elements.price.value = item.price;
  itemForm.elements.image.value = item.image;
  itemForm.elements.description.value = item.description;
  itemForm.elements.meta.value = Array.isArray(item.meta) ? item.meta.join("\n") : "";
  itemForm.elements.featured.checked = Boolean(item.featured);
  itemForm.elements.visible.checked = item.visible !== false;
}

function normalizeFormData() {
  const raw = Object.fromEntries(new FormData(itemForm).entries());
  return {
    id: slugify(raw.id || raw.title),
    section: raw.section,
    title: raw.title.trim(),
    price: Number(raw.price || 0),
    image: raw.image.trim(),
    description: raw.description.trim(),
    meta: String(raw.meta || "").split("\n").map((line) => line.trim()).filter(Boolean),
    featured: itemForm.elements.featured.checked,
    visible: itemForm.elements.visible.checked
  };
}

function renderRoleOptions() {
  userRoleSelect.innerHTML = userState.roles.map((role) => `<option value="${role.id}">${role.label}</option>`).join("");
}

function renderUserList() {
  userList.innerHTML = userState.users.map((user) => `
    <button class="admin-list__item${user.id === userState.selectedUserId && userState.mode === "edit" ? " is-active" : ""}" type="button" data-user-id="${user.id}">
      <strong>${user.displayName}</strong>
      <span>${user.username} &bull; ${user.roleLabel} &bull; ${user.status}</span>
    </button>
  `).join("");

  userList.querySelectorAll("[data-user-id]").forEach((button) => {
    button.addEventListener("click", () => {
      userState.mode = "edit";
      userState.selectedUserId = button.dataset.userId;
      renderUserList();
      fillUserForm();
    });
  });
}

function fillUserForm() {
  if (userState.mode === "create") {
    userEditorTitle.textContent = "Create new account";
    saveUserButton.textContent = "Create account";
    deleteUserButton.disabled = true;
    setPasswordButton.disabled = true;
    userForm.reset();
    userForm.elements.id.value = "";
    userForm.elements.status.value = "active";
    userForm.elements.mustChangePassword.checked = true;
    userForm.elements.role.value = userState.roles[0]?.id || "";
    return;
  }

  const user = getSelectedManagedUser();
  if (!user) {
    userEditorTitle.textContent = "Choose an account";
    saveUserButton.textContent = "Save profile";
    deleteUserButton.disabled = true;
    setPasswordButton.disabled = true;
    userForm.reset();
    return;
  }

  userEditorTitle.textContent = `Editing: ${user.displayName}`;
  saveUserButton.textContent = "Save profile";
  deleteUserButton.disabled = false;
  setPasswordButton.disabled = false;
  userForm.elements.id.value = user.id;
  userForm.elements.username.value = user.username;
  userForm.elements.displayName.value = user.displayName;
  userForm.elements.role.value = user.role;
  userForm.elements.status.value = user.status;
  userForm.elements.password.value = "";
  userForm.elements.mustChangePassword.checked = Boolean(user.mustChangePassword);
}

function syncUserState(data, message) {
  userState.users = Array.isArray(data.users) ? data.users : [];
  userState.roles = Array.isArray(data.roles) ? data.roles : [];
  renderRoleOptions();

  if (userState.mode === "create") {
    renderUserList();
    fillUserForm();
  } else {
    const selectedStillExists = userState.users.some((user) => user.id === userState.selectedUserId);
    userState.selectedUserId = selectedStillExists ? userState.selectedUserId : userState.users[0]?.id || null;
    renderUserList();
    fillUserForm();
  }

  userAdminStatus.textContent = message || "Account-control module is ready.";
}

async function postUserAction(action, payload) {
  userAdminStatus.textContent = "Saving account changes...";
  const { response, data } = await getJson("/api/secure/users-admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload })
  });
  if (!response.ok) {
    throw new Error(data.error || "Failed to save account changes.");
  }
  return data;
}

function buildUserPayload() {
  return {
    id: userForm.elements.id.value.trim(),
    username: userForm.elements.username.value.trim(),
    displayName: userForm.elements.displayName.value.trim(),
    role: userForm.elements.role.value,
    status: userForm.elements.status.value,
    password: userForm.elements.password.value,
    mustChangePassword: userForm.elements.mustChangePassword.checked
  };
}

function fillSiteSettingsForm(settings, auth) {
  siteSettingsForm.elements.siteTitle.value = settings.siteTitle || "";
  siteSettingsForm.elements.brandLabel.value = settings.brandLabel || "";
  siteSettingsForm.elements.globalAccessCode.value = auth.globalAccessCode || "";
  siteSettingsForm.elements.homeEyebrow.value = settings.home?.eyebrow || "";
  siteSettingsForm.elements.homeTitle.value = settings.home?.title || "";
  siteSettingsForm.elements.homeLead.value = settings.home?.lead || "";
  siteSettingsForm.elements.homeMotto.value = Array.isArray(settings.home?.motto) ? settings.home.motto.join("\n") : "";
  siteSettingsForm.elements.homeFooter.value = settings.home?.footer || "";
  siteSettingsForm.elements.loginEyebrow.value = settings.login?.eyebrow || "";
  siteSettingsForm.elements.loginTitle.value = settings.login?.title || "";
  siteSettingsForm.elements.loginLead.value = settings.login?.lead || "";
  siteSettingsForm.elements.baseEyebrow.value = settings.base?.eyebrow || "";
  siteSettingsForm.elements.baseTitle.value = settings.base?.title || "";
  siteSettingsForm.elements.baseLead.value = settings.base?.lead || "";
  siteSettingsForm.elements.salesEyebrow.value = settings.sales?.eyebrow || "";
  siteSettingsForm.elements.salesTitle.value = settings.sales?.title || "";
  siteSettingsForm.elements.salesLead.value = settings.sales?.lead || "";
  siteSettingsForm.elements.salesFooter.value = settings.sales?.footer || "";
}

function buildSiteSettingsPayload() {
  return {
    siteTitle: siteSettingsForm.elements.siteTitle.value.trim(),
    brandLabel: siteSettingsForm.elements.brandLabel.value.trim(),
    home: {
      eyebrow: siteSettingsForm.elements.homeEyebrow.value.trim(),
      title: siteSettingsForm.elements.homeTitle.value.trim(),
      lead: siteSettingsForm.elements.homeLead.value.trim(),
      motto: siteSettingsForm.elements.homeMotto.value.split("\n").map((line) => line.trim()).filter(Boolean),
      footer: siteSettingsForm.elements.homeFooter.value.trim()
    },
    login: {
      eyebrow: siteSettingsForm.elements.loginEyebrow.value.trim(),
      title: siteSettingsForm.elements.loginTitle.value.trim(),
      lead: siteSettingsForm.elements.loginLead.value.trim()
    },
    base: {
      eyebrow: siteSettingsForm.elements.baseEyebrow.value.trim(),
      title: siteSettingsForm.elements.baseTitle.value.trim(),
      lead: siteSettingsForm.elements.baseLead.value.trim()
    },
    sales: {
      eyebrow: siteSettingsForm.elements.salesEyebrow.value.trim(),
      title: siteSettingsForm.elements.salesTitle.value.trim(),
      lead: siteSettingsForm.elements.salesLead.value.trim(),
      footer: siteSettingsForm.elements.salesFooter.value.trim()
    }
  };
}

function renderActionLogs(logs) {
  if (!logs.length) {
    logList.innerHTML = `
      <article class="log-card">
        <strong>No entries yet</strong>
        <p>The audit trail will appear here after leaders or traders start changing data.</p>
      </article>
    `;
    return;
  }

  logList.innerHTML = logs.map((entry) => `
    <article class="log-card">
      <div class="log-card__meta">
        <strong>${entry.action}</strong>
        <span>${formatTime(entry.createdAt)}</span>
      </div>
      <p>${entry.summary || "No summary."}</p>
      <p class="log-card__detail">Actor: ${entry.actor?.displayName || entry.actor?.username || "unknown"} &bull; Target: ${entry.target?.label || entry.target?.id || "n/a"}</p>
    </article>
  `).join("");
}

async function loadUserAdmin() {
  try {
    const { response, data } = await getJson("/api/secure/users-admin");

    if (!response.ok) {
      userAdminStatus.textContent = data.error || "Access to user management is denied.";
      return;
    }

    userState.mode = "edit";
    userState.selectedUserId = data.users[0]?.id || null;
    syncUserState(data, "Leader account-control module is live.");
    userAdminSection.classList.remove("is-hidden");
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      userAdminStatus.textContent = "Failed to load account-control module.";
    }
  }
}

async function loadSiteAdmin() {
  try {
    const { response, data } = await getJson("/api/secure/site-admin");
    if (!response.ok) {
      siteAdminStatus.textContent = data.error || "Access to shell settings is denied.";
      return;
    }

    siteState.settings = data.settings;
    siteState.auth = data.auth;
    fillSiteSettingsForm(siteState.settings, siteState.auth);
    siteAdminStatus.textContent = "Shell settings module is ready.";
    siteAdminSection.classList.remove("is-hidden");
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      siteAdminStatus.textContent = "Failed to load shell settings.";
    }
  }
}

async function loadActionLogs() {
  try {
    const { response, data } = await getJson("/api/secure/action-logs");
    if (!response.ok) {
      return;
    }

    renderActionLogs(Array.isArray(data.logs) ? data.logs : []);
    logsSection.classList.remove("is-hidden");
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      renderActionLogs([]);
    }
  }
}

itemForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const nextItem = normalizeFormData();
  const index = catalogState.items.findIndex((item) => item.id === selectedItemId);
  if (index === -1) {
    return;
  }

  catalogState.items[index] = nextItem;
  selectedItemId = nextItem.id;
  adminSaveStatus.textContent = `Item ${nextItem.title} updated locally. Remember to save the catalog.`;
  renderItemList();
  fillEditor();
  renderOverviewCards(currentUser, currentUser.permissions || [], catalogState);
});

addItemButton.addEventListener("click", () => {
  const baseId = `new-item-${catalogState.items.length + 1}`;
  const section = catalogState.sections[0]?.id || "weapons";
  const fresh = {
    id: baseId,
    section,
    title: "New item",
    price: 0,
    image: "assets/catalog/kriss-vector.png",
    description: "Short item description.",
    meta: [],
    featured: false,
    visible: true
  };
  catalogState.items.unshift(fresh);
  selectedItemId = fresh.id;
  renderItemList();
  fillEditor();
  renderOverviewCards(currentUser, currentUser.permissions || [], catalogState);
  adminSaveStatus.textContent = "New item created. Fill it in and save the catalog when ready.";
});

duplicateItemButton.addEventListener("click", () => {
  const item = getSelectedItem();
  if (!item) {
    return;
  }

  const copy = {
    ...item,
    id: `${item.id}-copy-${Date.now()}`,
    title: `${item.title} (copy)`,
    featured: false
  };
  catalogState.items.unshift(copy);
  selectedItemId = copy.id;
  renderItemList();
  fillEditor();
  renderOverviewCards(currentUser, currentUser.permissions || [], catalogState);
  adminSaveStatus.textContent = "Item duplicated. Adjust title, price, image, or section if needed.";
});

deleteItemButton.addEventListener("click", () => {
  if (!selectedItemId) {
    return;
  }

  catalogState.items = catalogState.items.filter((item) => item.id !== selectedItemId);
  selectedItemId = catalogState.items[0]?.id || null;
  renderItemList();
  fillEditor();
  renderOverviewCards(currentUser, currentUser.permissions || [], catalogState);
  adminSaveStatus.textContent = "Item removed locally. Save the catalog to apply the final state.";
});

saveCatalogButton.addEventListener("click", async () => {
  adminSaveStatus.textContent = "Saving catalog...";
  try {
    const { response, data } = await getJson("/api/secure/catalog-admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ catalog: catalogState })
    });

    if (!response.ok) {
      adminSaveStatus.textContent = data.error || "Failed to save catalog.";
      return;
    }

    catalogState = data.catalog;
    renderOverviewCards(currentUser, currentUser.permissions || [], catalogState);
    adminSaveStatus.textContent = "Catalog saved. Refresh the public market page to confirm the new state.";
    await loadActionLogs();
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      adminSaveStatus.textContent = "A save error occurred.";
    }
  }
});

exportCatalogButton.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(catalogState, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "alpha-sector-catalog.json";
  link.click();
  URL.revokeObjectURL(url);
});

newUserButton.addEventListener("click", () => {
  userState.mode = "create";
  userState.selectedUserId = null;
  renderUserList();
  fillUserForm();
  userAdminStatus.textContent = "Create mode is active. Fill the form and save the new account.";
});

userForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = buildUserPayload();

  try {
    if (userState.mode === "create") {
      const data = await postUserAction("create_user", payload);
      userState.mode = "edit";
      userState.selectedUserId = payload.id || slugify(payload.username);
      syncUserState(data, "New account created.");
      await loadActionLogs();
      return;
    }

    const data = await postUserAction("update_profile", payload);
    syncUserState(data, `Profile for ${payload.username} updated.`);
    await loadActionLogs();
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      userAdminStatus.textContent = error.message;
    }
  }
});

setPasswordButton.addEventListener("click", async () => {
  if (userState.mode !== "edit") {
    userAdminStatus.textContent = "Create the account first, then set or rotate the password.";
    return;
  }

  const payload = buildUserPayload();
  try {
    const data = await postUserAction("set_password", {
      id: payload.id,
      password: payload.password,
      mustChangePassword: payload.mustChangePassword
    });
    userForm.elements.password.value = "";
    syncUserState(data, `Password updated for ${payload.username}.`);
    await loadActionLogs();
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      userAdminStatus.textContent = error.message;
    }
  }
});

deleteUserButton.addEventListener("click", async () => {
  if (userState.mode !== "edit") {
    return;
  }

  const user = getSelectedManagedUser();
  if (!user) {
    return;
  }

  try {
    const data = await postUserAction("delete_user", { id: user.id });
    userState.selectedUserId = data.users[0]?.id || null;
    syncUserState(data, `Account ${user.username} removed.`);
    await loadActionLogs();
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      userAdminStatus.textContent = error.message;
    }
  }
});

siteSettingsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  siteAdminStatus.textContent = "Saving shell settings...";

  try {
    const payload = buildSiteSettingsPayload();
    const { response, data } = await getJson("/api/secure/site-admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        settings: payload,
        globalAccessCode: siteSettingsForm.elements.globalAccessCode.value.trim()
      })
    });

    if (!response.ok) {
      siteAdminStatus.textContent = data.error || "Failed to update shell settings.";
      return;
    }

    siteState.settings = data.settings;
    siteState.auth = data.auth;
    fillSiteSettingsForm(siteState.settings, siteState.auth);
    siteAdminStatus.textContent = "Shell settings and access code updated.";
    await loadActionLogs();
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      siteAdminStatus.textContent = "Failed to update shell settings.";
    }
  }
});

async function bootAdmin() {
  try {
    const { response, data } = await getJson("/api/secure/catalog-admin");

    if (response.status === 401) {
      adminHeroStatus.textContent = "This panel is locked. Sign in to the closed sector first.";
      storageNote.textContent = "Only authenticated users with catalog-management rights can use this page.";
      return;
    }

    if (!response.ok || !data.capabilities?.canManageCatalog) {
      adminHeroStatus.textContent = "You do not have enough rights for this panel.";
      storageNote.textContent = "Trader or leader permissions are required to manage the catalog.";
      return;
    }

    currentUser = data.user;
    catalogState = data.catalog;
    selectedItemId = catalogState.items[0]?.id || null;

    adminHeroStatus.textContent = `Access granted. Role: ${currentUser.roleLabel}.`;
    storageNote.textContent = data.note || "Current storage mode is active.";
    adminNavActions.innerHTML = '<a href="/api/auth/logout" class="button button--ghost">Logout</a><a href="/zakryta-baza" class="button button--ghost">Closed Base</a><a href="/sales" class="button button--ghost">Public Price</a>';

    renderSectionOptions();
    renderItemList();
    fillEditor();
    renderOverviewCards(currentUser, currentUser.permissions || [], catalogState);
    renderRoadmapCards(currentUser.permissions || []);
    adminLayout.classList.remove("is-hidden");

    if (data.capabilities?.canManageUsers) {
      await loadUserAdmin();
    }

    if (data.capabilities?.canManageSite) {
      await loadSiteAdmin();
      await loadActionLogs();
    }
  } catch (error) {
    if (error.message !== "PASSWORD_CHANGE_REQUIRED") {
      adminHeroStatus.textContent = "Failed to load the admin panel.";
      storageNote.textContent = "Refresh the page or check access rights.";
    }
  }
}

bootAdmin();

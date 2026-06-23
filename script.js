const body = document.body;
const modeToggle = document.getElementById("modeToggle");
const quotes = document.querySelectorAll(".quote");

modeToggle?.addEventListener("click", () => {
  body.classList.toggle("compact");
  const compactEnabled = body.classList.contains("compact");
  modeToggle.textContent = compactEnabled ? "Звичайний режим" : "Стислий режим";
});

quotes.forEach((quote) => {
  quote.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(quote.textContent.replaceAll('"', "").trim());
      quote.classList.add("copied");
      const previousText = quote.textContent;
      quote.textContent = "Скопійовано";

      window.setTimeout(() => {
        quote.textContent = previousText;
        quote.classList.remove("copied");
      }, 1200);
    } catch {
      quote.classList.add("copied");
    }
  });
});

async function bootSessionButtons() {
  const accessLinks = document.querySelectorAll("[data-auth-link]");
  if (!accessLinks.length) {
    return;
  }

  try {
    const response = await fetch("/api/auth/session", { credentials: "include" });
    const data = await response.json();

    if (!data.authenticated) {
      return;
    }

    accessLinks.forEach((link) => {
      if (link.dataset.authLink === "login") {
        if (data.passwordChangeRequired) {
          link.textContent = "Змінити пароль";
          link.setAttribute("href", "/change-password");
          return;
        }

        link.textContent = "Закрита база";
        link.setAttribute("href", "/zakryta-baza");
      }
    });
  } catch {
    // leave public state as-is
  }
}

bootSessionButtons();

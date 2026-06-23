module.exports = async (req, res) => {
  try {
    const response = await fetch(
      "https://script.google.com/macros/s/AKfycbxDjeHqlsWf-34MKKe-hQ8bEJvYpfx-ZNbb7NUCkAMg_MMMcwbhwUn6md-rYAmoc8yI/exec"
    );

    if (!response.ok) {
      throw new Error("Failed to fetch script data");
    }

    const data = await response.json();
    const normalizedEntries = Object.entries(data || {}).map(([key, value]) => [
      String(key).trim(),
      value
    ]);
    const normalizedData = Object.fromEntries(normalizedEntries);
    const value = normalizedData.vacancy_count ?? null;

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(200).end(JSON.stringify({
      vacancyCount: value ?? null
    }));
  } catch {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.status(200).end(JSON.stringify({
      vacancyCount: null
    }));
  }
};

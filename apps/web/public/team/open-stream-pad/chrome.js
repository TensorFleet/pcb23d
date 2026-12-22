// Only the original site theme control is retained. No tracking, forms or navigation.
(() => {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const apply = (theme) => {
    root.dataset.theme = theme;
    if (!toggle) return;
    toggle.textContent = theme === "light" ? toggle.dataset.dark : toggle.dataset.light;
    toggle.setAttribute("aria-label", theme === "light" ? toggle.dataset.toDark : toggle.dataset.toLight);
  };
  try { apply(localStorage.getItem("fabplane-theme") === "light" ? "light" : "dark"); } catch { apply("dark"); }
  toggle?.addEventListener("click", () => {
    const theme = root.dataset.theme === "light" ? "dark" : "light";
    apply(theme);
    try { localStorage.setItem("fabplane-theme", theme); } catch {}
  });
})();

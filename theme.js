(() => {
  const key = "bw-client-theme";
  const saved = localStorage.getItem(key);
  document.documentElement.dataset.theme = saved || "dark";
  function sync() {
    const light = document.documentElement.dataset.theme === "light";
    document.querySelectorAll("#themeToggle").forEach(btn => {
      btn.innerHTML = light ? "☾ <span>Dark mode</span>" : "☼ <span>Light mode</span>";
      btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    });
  }
  document.addEventListener("DOMContentLoaded", () => {
    sync();
    document.querySelectorAll("#themeToggle").forEach(btn => btn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem(key, next);
      sync();
    }));
  });
})();
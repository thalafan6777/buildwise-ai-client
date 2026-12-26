const statusBox = document.getElementById("status");
const companyGrid = document.getElementById("companyGrid");
function showStatus(message, type="empty", retry=false) {
  statusBox.className = `status ${type}`;
  statusBox.innerHTML = `<span>${message}</span>${retry ? ' <button class="retry" onclick="loadCompanies()">Try again</button>' : ""}`;
}
async function loadCompanies() {
  showStatus('<span class="spinner"></span> Loading companies…', "loading");
  companyGrid.innerHTML = "";
  try {
    const res = await fetch("/api/companies");
    if (!res.ok) throw new Error("Could not load companies");
    const data = await res.json();
    const companies = data.companies || [];
    if (!companies.length) return showStatus("Nothing here yet. There are no companies to display right now.");
    statusBox.className = "status hidden";
    companyGrid.innerHTML = companies.map(c => `
      <a class="directory-card" href="projects.html?company=${encodeURIComponent(c.id)}">
        <div class="card-icon">${escapeHtml((c.name || "B").trim().charAt(0).toUpperCase())}</div>
        <div class="card-content"><p class="eyebrow">COMPANY</p><h2>${escapeHtml(c.name || "Company")}</h2>
        <p class="muted">${escapeHtml(c.location || "BuildWise project portfolio")}</p></div>
        <span class="card-arrow">↗</span>
      </a>`).join("");
  } catch (e) { showStatus("We couldn't connect to the project directory.", "error", true); }
}
function escapeHtml(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
loadCompanies();
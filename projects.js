const params = new URLSearchParams(location.search);
const companyId = params.get("company");
const statusBox = document.getElementById("status");
const grid = document.getElementById("projectGrid");
const title = document.getElementById("companyTitle");
const subtitle = document.getElementById("companySubtitle");
function status(message, type="empty", retry=false) {
  statusBox.className = `status ${type}`;
  statusBox.innerHTML = `<span>${message}</span>${retry ? ' <button class="retry" onclick="loadProjects()">Try again</button>' : ""}`;
}
async function loadProjects() {
  if (!companyId) { status("No company was selected. Return to the company directory."); return; }
  status('<span class="spinner"></span> Loading projects…', "loading");
  grid.innerHTML = "";
  try {
    const res = await fetch(`/api/projects?company=${encodeURIComponent(companyId)}`);
    if (!res.ok) throw new Error("Request failed");
    const data = await res.json();
    title.textContent = data.company?.name || "Company projects";
    subtitle.textContent = "Select a project to view its current progress.";
    const projects = data.projects || [];
    if (!projects.length) return status("Nothing here yet. This company has no projects to display.");
    statusBox.className = "status hidden";
    grid.innerHTML = projects.map(p => `
      <a class="directory-card project-card" href="project.html?company=${encodeURIComponent(companyId)}&project=${encodeURIComponent(p.id)}">
        <div class="card-icon">⌂</div><div class="card-content">
          <p class="eyebrow">${escapeHtml(p.status || "PROJECT")}</p><h2>${escapeHtml(p.name || "Untitled project")}</h2>
          <p class="muted">${escapeHtml(p.location || "Location not provided")}</p>
          <div class="progress-track"><span style="width:${safePercent(p.progress)}%"></span></div>
          <p class="progress-label">${safePercent(p.progress)}% progress</p>
        </div><span class="card-arrow">↗</span>
      </a>`).join("");
  } catch (e) { status("We couldn't load this company's projects.", "error", true); }
}
function safePercent(v) { const n=Number(v); return Number.isFinite(n) ? Math.max(0,Math.min(100,n)) : 0; }
function escapeHtml(v) { return String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
loadProjects();
const params = new URLSearchParams(location.search);
const companyId = params.get("company");
const projectId = params.get("project");
const statusBox = document.getElementById("detailStatus");
const target = document.getElementById("projectDetail");
document.getElementById("backProjects").href = `projects.html?company=${encodeURIComponent(companyId || "")}`;
function esc(v) { return String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function empty(text) { return `<div class="empty-inline">${esc(text)}</div>`; }
function rows(items, type) {
  if (!items.length) return empty(type === "workers" ? "No worker information available." : type === "materials" ? "No stock or materials have been added yet." : type === "tasks" ? "No open tasks." : "No open problems.");
  return `<div class="data-list">${items.map(x=>`<article class="data-row"><div><h3>${esc(x.title || x.name || x.material || "Item")}</h3><p>${esc(x.detail || x.description || x.category || "")}</p></div><span class="pill">${esc(x.status || x.quantityLabel || "Listed")}</span></article>`).join("")}</div>`;
}
async function loadProject() {
  if (!companyId || !projectId) { statusBox.textContent = "Project not found. Return to the company directory."; return; }
  try {
    const res = await fetch(`/api/project?company=${encodeURIComponent(companyId)}&project=${encodeURIComponent(projectId)}`);
    if (!res.ok) throw new Error("Could not load project");
    const d = await res.json(), p = d.project;
    if (!p) throw new Error("Project not found");
    statusBox.className = "status hidden";
    target.innerHTML = `
      <section class="project-heading"><p class="eyebrow">${esc(d.company?.name || "COMPANY")}</p><h1>${esc(p.name)}</h1><p class="sub">${esc(p.location || "Project overview")}</p>
        <div class="project-meta"><span class="pill">${esc(p.status || "In progress")}</span><span>${Number(p.progress)||0}% complete</span></div>
        <div class="progress-track large"><span style="width:${Math.max(0,Math.min(100,Number(p.progress)||0))}%"></span></div>
        ${p.description ? `<p class="description">${esc(p.description)}</p>` : ""}
      </section>
      <nav class="section-nav"><a href="#workers">Workers</a><a href="#materials">Stock & materials</a><a href="#tasks">Open tasks</a><a href="#problems">Open problems</a><a href="#payments">Worker payments</a></nav>
      <div class="section-grid">
        <section class="info-section" id="workers"><div class="section-title"><span class="section-number">01</span><div><p class="eyebrow">PEOPLE</p><h2>Workers</h2></div></div>${rows(p.workers,"workers")}</section>
        <section class="info-section" id="materials"><div class="section-title"><span class="section-number">02</span><div><p class="eyebrow">INVENTORY</p><h2>Stock & materials</h2></div></div>${rows(p.materials,"materials")}</section>
        <section class="info-section" id="tasks"><div class="section-title"><span class="section-number">03</span><div><p class="eyebrow">WORKFLOW</p><h2>Open tasks</h2></div></div>${rows(p.tasks,"tasks")}</section>
        <section class="info-section" id="problems"><div class="section-title"><span class="section-number">04</span><div><p class="eyebrow">SITE ISSUES</p><h2>Open problems</h2></div></div>${rows(p.problems,"problems")}</section>
        <section class="info-section privacy-section" id="payments"><div class="section-title"><span class="section-number">05</span><div><p class="eyebrow">PRIVATE INFORMATION</p><h2>Worker payments</h2></div></div><div class="private-note"><strong>Payment details are private.</strong><p>Individual worker payment records and amounts are not available in this public project portal.</p></div></section>
      </div>`;
  } catch (e) { statusBox.className="status error"; statusBox.textContent="We couldn't load this project. Please return to the project directory and try again."; }
}
loadProject();
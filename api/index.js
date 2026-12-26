const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = (supabaseUrl && serviceKey)
  ? createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

function send(res, code, body) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  return res.status(code).json(body);
}
function publicCompany(row) {
  return { id: row.id, name: row.name || "Company" };
}
function arr(v) { return Array.isArray(v) ? v : []; }
function linked(item, project) {
  const id = item.projectId ?? item.project_id ?? item.project ?? item.projectID;
  return id == null || String(id) === String(project.id) || String(id) === String(project.projectId);
}
function publicItem(item, kind) {
  // Explicit allow-list: no wage/payment fields, private notes, phone numbers or email addresses.
  const base = {
    title: item.title || item.name || item.material || item.task || item.problem || kind,
    status: item.status || item.priority || "",
    description: item.publicDescription || item.description || "",
    quantityLabel: item.quantity != null ? `${item.quantity}${item.unit ? " " + item.unit : ""}` : ""
  };
  return {
    title: String(base.title).slice(0, 120),
    status: String(base.status).slice(0, 50),
    detail: String(base.description).slice(0, 240),
    quantityLabel: String(base.quantityLabel).slice(0, 50)
  };
}
function projectView(p, payload) {
  const pid = p.id ?? p.projectId ?? p.project_id;
  const workers = arr(payload.workers).filter(x => linked(x, p));
  const materials = arr(payload.materials).filter(x => linked(x, p));
  const tasks = arr(payload.tasks).filter(x => linked(x, p) && !/completed|closed|done/i.test(String(x.status || "")));
  const problems = arr(payload.problems).filter(x => linked(x, p) && !/resolved|closed|fixed/i.test(String(x.status || "")));
  // Worker identity is not exposed. The public portal only shows role/category and aggregate count.
  const workerGroups = {};
  workers.forEach(w => {
    const role = String(w.role || w.trade || w.category || "Site worker").slice(0, 60);
    workerGroups[role] = (workerGroups[role] || 0) + 1;
  });
  const safeWorkers = Object.entries(workerGroups).map(([role, count]) => ({
    title: role, status: `${count} assigned`, detail: "Role-based headcount only"
  }));
  return {
    id: String(pid ?? ""),
    name: String(p.name || p.projectName || "Untitled project"),
    location: String(p.location || ""),
    status: String(p.status || ""),
    progress: Number(p.progress || p.completion || 0),
    description: String(p.publicDescription || p.description || ""),
    workers: safeWorkers,
    materials: materials.map(x => publicItem(x, "Material")),
    tasks: tasks.map(x => publicItem(x, "Task")),
    problems: problems.map(x => publicItem(x, "Problem"))
  };
}
async function getCompany(id) {
  const { data, error } = await supabase.from("companies").select("id,name").eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}
async function getPayload(companyId) {
  const { data, error } = await supabase.from("workspace_data").select("payload").eq("company_id", companyId).maybeSingle();
  if (error) throw error;
  return data?.payload || {};
}
module.exports = async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
  if (!supabase) return send(res, 500, { error: "Server environment variables are missing." });
  const path = req.query.__path || req.url.split("?")[0].replace(/^\/api\/?/, "");
  try {
    if (path === "companies") {
      const { data, error } = await supabase.from("companies").select("id,name").order("name", { ascending: true });
      if (error) throw error;
      return send(res, 200, { companies: arr(data).map(publicCompany) });
    }
    if (path === "projects") {
      const companyId = req.query.company;
      if (!companyId) return send(res, 400, { error: "Company is required." });
      const company = await getCompany(companyId);
      if (!company) return send(res, 404, { error: "Company not found." });
      const payload = await getPayload(companyId);
      const projects = arr(payload.projects).map(p => projectView(p, payload)).filter(p => p.id);
      return send(res, 200, { company: publicCompany(company), projects: projects.map(({workers,materials,tasks,problems,...summary}) => summary) });
    }
    if (path === "project") {
      const companyId = req.query.company, projectId = req.query.project;
      if (!companyId || !projectId) return send(res, 400, { error: "Company and project are required." });
      const company = await getCompany(companyId);
      if (!company) return send(res, 404, { error: "Company not found." });
      const payload = await getPayload(companyId);
      const p = arr(payload.projects).find(x => String(x.id ?? x.projectId ?? x.project_id ?? "") === String(projectId));
      if (!p) return send(res, 404, { error: "Project not found." });
      return send(res, 200, { company: publicCompany(company), project: projectView(p, payload) });
    }
    return send(res, 404, { error: "API route not found." });
  } catch (e) {
    console.error("Client portal API error:", e);
    return send(res, 500, { error: "Unable to load public project data." });
  }
};

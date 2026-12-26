# BuildWise AI Client Portal v2

A separate, login-free public project directory:
1. Select a company.
2. Select a project.
3. View workers (role-level counts only), stock & materials, open tasks and open problems.
4. Worker payment details are explicitly private and are not returned by the API.

## Deploy
1. Create a separate GitHub repository for this portal and upload the contents of this folder.
2. Import that repository into Vercel.
3. Add these Vercel Environment Variables:
   - `SUPABASE_URL` — your Supabase project URL.
   - `SUPABASE_SERVICE_ROLE_KEY` — your Supabase secret key (`sb_secret_...`) or legacy service-role key.
4. Redeploy.

The service-role key is used only in `api/index.js` on the server. Never put it in browser JavaScript or commit it to GitHub.

## Logo
Place your BuildWise AI logo at `assets/buildwise-logo.png`. If the image is absent, the text fallback appears.

## Database assumptions
This version follows the app structure discussed for BuildWise:
- `companies`: `id`, `name`
- `workspace_data`: `company_id`, `payload`
- `payload.projects`, `payload.workers`, `payload.materials`, `payload.tasks`, `payload.problems`

The API filters worker/material/task/problem records using `projectId`, `project_id`, `project`, or `projectID` when present. Records without a project link are currently treated as workspace-wide and may appear under each project; verify your actual JSON structure and adjust `linked()` before publishing.

## Public exposure warning
This portal is intentionally public and lists all companies. Only publish after company owners have approved public visibility. Review every field in the API allow-list before deployment. Worker names, contact details, wages and individual payment records are never returned. The Worker Payments section explains that this information is private.

## Test after deployment
- `/api/companies`
- `/api/projects?company=YOUR_COMPANY_UUID`
- `/api/project?company=YOUR_COMPANY_UUID&project=YOUR_PROJECT_ID`

If your existing project IDs are not stored in `id`, `projectId`, or `project_id`, update the matching logic in `api/index.js`.

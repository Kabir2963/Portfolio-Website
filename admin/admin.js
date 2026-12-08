const $ = (s, r = document) => r.querySelector(s);
const h = (t, a = {}, ...k) => {
  const e = document.createElement(t);
  for (const [n, v] of Object.entries(a)) {
    if (n === "class") e.className = v;
    else if (n.startsWith("on")) e[n] = v;
    else if (v !== false && v != null) e.setAttribute(n, v === true ? "" : v);
  }
  k.flat().forEach(c => { if (c === false || c == null) return; e.append(c.nodeType ? c : document.createTextNode(c)); });
  return e;
};
const isVid = u => /\.(mp4|webm|mov)(\?|$)/i.test(u);
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const b64 = s => { const b = new TextEncoder().encode(s); let o = ""; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g, "")), c => c.charCodeAt(0)));
let cfg = JSON.parse(localStorage.getItem("cms_cfg") || sessionStorage.getItem("cms_cfg") || "null");
let C, sha, dirty = false, tab = "site";

async function gh(path, { method = "GET", body } = {}) {
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}` + (method === "GET" ? `?ref=${encodeURIComponent(cfg.branch)}&t=${Date.now()}` : "");
  const r = await fetch(url, { method, headers: { Authorization: "Bearer " + cfg.token, Accept: "application/vnd.github+json", "Content-Type": "application/json" }, body: body && JSON.stringify({ ...body, branch: cfg.branch }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.message || "HTTP " + r.status); e.status = r.status; throw e; }
  return j;
}
const rawBase = () => `https://raw.githubusercontent.com/${cfg.owner}/${cfg.repo}/${cfg.branch}/`;
function toast(msg, bad) { const t = h("div", { class: "toast" + (bad ? " bad" : "") }, msg); document.body.append(t); setTimeout(() => t.remove(), bad ? 6000 : 3000); }
function mark(d = true) { if (d) dirty = true; const s = $("#status"); if (s) { s.textContent = dirty ? "Unsaved changes" : "All changes published"; s.className = "status" + (dirty ? " dirty" : ""); } }
window.onbeforeunload = e => dirty ? (e.preventDefault(), "") : undefined;

/* ---------- form helpers ---------- */
const inp = (label, o, k, { area, rows = 4, type = "text", ph } = {}) => {
  const el = area ? h("textarea", { rows, placeholder: ph }) : h("input", { type, placeholder: ph });
  el.value = o[k] ?? ""; el.oninput = () => { o[k] = el.value; mark(); };
  return h("label", { class: "f" }, label, el);
};
const mediaField = (label, o, k) => {
  const el = h("input", { placeholder: "assets/uploads/..." }); el.value = o[k] || ""; el.oninput = () => { o[k] = el.value; mark(); };
  return h("label", { class: "f" }, label, h("div", { class: "row" }, el, h("button", { type: "button", class: "btn sm", onclick: () => pickMedia(p => { el.value = p; o[k] = p; mark(); }) }, "Choose / upload")));
};
const list = (label, arr, { media } = {}) => {
  const box = h("div", { class: "f" }, h("span", {}, label));
  const add = h("div", { class: "row" },
    h("button", { type: "button", class: "btn sm", onclick: () => { arr.push(""); mark(); draw(); } }, "+ Add"),
    media && h("button", { type: "button", class: "btn sm", onclick: () => pickMedia(p => { arr.push(p); mark(); draw(); }) }, "+ From library"));
  function draw() {
    box.querySelectorAll(".li").forEach(x => x.remove());
    arr.forEach((v, i) => {
      const el = h("input"); el.value = v; el.oninput = () => { arr[i] = el.value; mark(); };
      const mv = d => () => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; mark(); draw(); };
      box.insertBefore(h("div", { class: "row li" }, el,
        media && h("button", { type: "button", class: "btn sm", onclick: () => pickMedia(p => { arr[i] = p; mark(); draw(); }) }, "Choose"),
        h("button", { type: "button", class: "btn sm", onclick: mv(-1) }, "↑"), h("button", { type: "button", class: "btn sm", onclick: mv(1) }, "↓"),
        h("button", { type: "button", class: "btn sm danger", onclick: () => { arr.splice(i, 1); mark(); draw(); } }, "✕")), add);
    });
  }
  box.append(add); draw(); return box;
};
function collection(arr, { label, title, blank, form }) {
  const box = h("div");
  const draw = (open = -1) => box.replaceChildren(
    h("button", { class: "btn primary", style: "margin-bottom:14px", onclick: () => { arr.unshift(blank()); mark(); draw(0); } }, "+ Add " + label),
    ...arr.map((it, i) => {
      const mv = d => () => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; mark(); draw(j); };
      return h("details", { class: "item", open: i === open }, h("summary", {}, title(it) || "(untitled)"), form(it),
        h("div", { class: "row end" }, h("button", { class: "btn sm", onclick: mv(-1) }, "Move up"), h("button", { class: "btn sm", onclick: mv(1) }, "Move down"),
          h("button", { class: "btn sm danger", onclick: () => { if (confirm("Delete this " + label + "?")) { arr.splice(i, 1); mark(); draw(); } } }, "Delete")));
    }));
  draw(); return box;
}
function mdEditor(label, o, k, rows = 12) {
  const ta = h("textarea", { rows }); ta.value = o[k] || ""; ta.oninput = () => { o[k] = ta.value; mark(); };
  const prev = h("div", { class: "prev", hidden: true });
  const put = txt => { ta.setRangeText(txt, ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); ta.focus(); };
  const wrap = (a, b = "", ph = "text") => () => put(a + (ta.value.slice(ta.selectionStart, ta.selectionEnd) || ph) + b);
  const fix = html => html.replace(/(src|href)="assets\//g, `$1="${rawBase()}assets/`);
  const tools = h("div", { class: "row" },
    [["H2", wrap("\n\n## ", "\n\n", "Heading")], ["Bold", wrap("**", "**")], ["Link", wrap("[", "](https://)")], ["List", wrap("\n\n- ", "\n", "item")]].map(([l, f]) => h("button", { type: "button", class: "btn sm", onclick: f }, l)),
    h("button", { type: "button", class: "btn sm", onclick: () => pickMedia(p => put("\n\n![](" + p + ")\n\n")) }, "Image / video"),
    h("button", { type: "button", class: "btn sm", onclick: e => { prev.hidden = !prev.hidden; ta.hidden = !prev.hidden; if (!prev.hidden) prev.innerHTML = fix(md(ta.value)); e.target.textContent = prev.hidden ? "Preview" : "Edit"; } }, "Preview"));
  return h("div", { class: "f" }, h("span", {}, label + " (leave a blank line between paragraphs)"), tools, ta, prev);
}

/* ---------- media ---------- */
async function upload(file) {
  if (file.size > 50 * 1024 * 1024) throw new Error("file is over 50 MB");
  const name = Date.now() + "-" + file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.split(",")[1]); r.onerror = rej; r.readAsDataURL(file); });
  return (await gh("assets/uploads/" + name, { method: "PUT", body: { message: "CMS: upload " + name, content: data } })).content;
}
function mediaGrid(onPick) {
  const grid = h("div", { class: "mgrid" });
  const up = h("input", { type: "file", accept: "image/*,video/mp4,video/webm", multiple: true, style: "display:none" });
  const size = b => b < 1048576 ? Math.round(b / 1024) + " KB" : (b / 1048576).toFixed(1) + " MB";
  async function draw() {
    grid.replaceChildren(h("p", { class: "muted" }, "Loading..."));
    let items = [];
    try { items = (await gh("assets/uploads")).filter(x => x.type === "file" && x.name !== ".gitkeep"); }
    catch (e) { if (e.status !== 404) return grid.replaceChildren(h("p", { class: "err" }, e.message)); }
    items.sort((a, b) => b.name.localeCompare(a.name));
    grid.replaceChildren(...(items.length ? items.map(x => h("div", { class: "mcard" },
      isVid(x.name) ? h("video", { src: x.download_url, preload: "metadata", muted: true }) : h("img", { src: x.download_url, alt: "", loading: "lazy" }),
      h("small", {}, x.name.replace(/^\d+-/, "") + " · " + size(x.size)),
      h("div", { class: "row" },
        onPick ? h("button", { class: "btn sm primary", onclick: () => onPick(x.path) }, "Use") : h("button", { class: "btn sm", onclick: () => { navigator.clipboard && navigator.clipboard.writeText(x.path); toast("Path copied"); } }, "Copy path"),
        h("button", { class: "btn sm danger", onclick: async () => { if (!confirm("Delete " + x.name + "? Anything using it will break.")) return; try { await gh(x.path, { method: "DELETE", body: { message: "CMS: delete " + x.name, sha: x.sha } }); draw(); } catch (e) { toast(e.message, true); } } }, "Delete")))) : [h("p", { class: "muted" }, "No uploads yet.")]));
  }
  up.onchange = async () => {
    for (const f of up.files) { try { toast("Uploading " + f.name + "..."); await upload(f); } catch (e) { toast(f.name + ": " + e.message, true); } }
    up.value = ""; toast("Upload finished"); draw();
  };
  draw();
  return h("div", {}, h("div", { class: "row" }, h("button", { class: "btn primary", onclick: () => up.click() }, "Upload images / videos"),
    h("small", { class: "muted" }, "Up to 50 MB each. Cloudflare Pages allows 25 MB per file, so host larger videos on YouTube and paste the link.")), up, grid);
}
function pickMedia(cb) {
  const m = h("div", { class: "modal" }, h("div", { class: "mbox" }, h("div", { class: "row", style: "margin-bottom:14px" }, h("b", {}, "Media library"), h("span", { class: "sp" }), h("button", { class: "btn sm", onclick: () => m.remove() }, "Close")), mediaGrid(p => { m.remove(); cb(p); })));
  document.body.append(m);
}

/* ---------- views ---------- */
const views = {
  site: () => { const s = C.site; return h("div", {}, h("h2", {}, "Site & home"), inp("Site name", s, "name"), inp("Hero headline", s, "heroTitle"), inp("Hero text", s, "heroText", { area: 1, rows: 3 }), mediaField("Hero background image", s, "heroImage"),
    h("h3", {}, "Contact & social links"), inp("Email", s, "email"), inp("YouTube URL", s, "youtube"), inp("ArtStation URL", s, "artstation"), inp("LinkedIn URL", s, "linkedin")); },
  projects: () => h("div", {}, h("h2", {}, "Projects"), collection(C.projects, { label: "project", title: p => p.title, blank: () => ({ slug: "", title: "New project", year: String(new Date().getFullYear()), thumb: "", media: [], artstation: "", description: "", software: [] }),
    form: p => h("div", {}, inp("Title", p, "title"), inp("URL slug (auto if empty)", p, "slug"), inp("Year", p, "year"), mediaField("Thumbnail (portfolio grid)", p, "thumb"), list("Gallery images / videos", p.media, { media: true }),
      inp("ArtStation link (optional)", p, "artstation"), mdEditor("Description", p, "description", 8), list("Software used", p.software)) })),
  posts: () => h("div", {}, h("h2", {}, "Blog posts"), collection(C.posts, { label: "post", title: p => p.title, blank: () => ({ slug: "", title: "New post", date: new Date().toISOString().slice(0, 10), summary: "", body: "" }),
    form: p => h("div", {}, inp("Title", p, "title"), inp("URL slug (auto if empty)", p, "slug"), inp("Date", p, "date", { type: "date" }), inp("Summary (shown in the blog list)", p, "summary", { area: 1, rows: 2 }), mdEditor("Body. Use H2 headings: they build the Contents sidebar", p, "body", 16)) })),
  about: () => { const A = C.about; return h("div", {}, h("h2", {}, "About me"), inp("Summary", A, "summary", { area: 1, rows: 5 }),
    h("h3", {}, "Recommendations"), collection(A.recommendations, { label: "recommendation", title: r => r.name, blank: () => ({ name: "", role: "", date: "", text: "", photo: "" }),
      form: r => h("div", {}, inp("Name", r, "name"), inp("Job title @ Company", r, "role"), inp("Date", r, "date"), inp("Quote", r, "text", { area: 1 }), mediaField("Photo", r, "photo")) }),
    h("h3", {}, "Software knowledge"), list("Tags", A.software), h("h3", {}, "Skills"), list("Tags", A.skills),
    h("h3", {}, "Productions & experience"), collection(A.experience, { label: "role", title: j => j.title + " @ " + j.company, blank: () => ({ title: "", company: "", period: "", text: "", logo: "" }),
      form: j => h("div", {}, inp("Job title", j, "title"), inp("Company / production", j, "company"), inp("Period", j, "period"), inp("Description", j, "text", { area: 1 }), mediaField("Logo / image", j, "logo")) })); },
  media: () => h("div", {}, h("h2", {}, "Media library"), mediaGrid())
};

/* ---------- app shell ---------- */
function shell() {
  const nav = [["site", "Site & home"], ["projects", "Projects"], ["posts", "Blog posts"], ["about", "About me"], ["media", "Media library"]];
  const pane = h("main", { class: "pane" });
  $("#app").replaceChildren(
    h("header", { class: "top" }, h("b", {}, "Art of Kabir CMS"), h("span", { id: "status", class: "status" }), h("span", { class: "sp" }),
      h("a", { class: "btn sm", href: "../", target: "_blank" }, "View site"), h("button", { class: "btn sm", onclick: backup }, "Backup"), h("button", { class: "btn sm", onclick: reload }, "Reload"),
      h("button", { class: "btn sm", onclick: logout }, "Log out"), h("button", { class: "btn primary", id: "pub", onclick: save }, "Publish")),
    h("div", { class: "body" }, h("nav", { class: "side" }, nav.map(([k, l]) => h("button", { class: k === tab ? "on" : "", onclick: () => { tab = k; shell(); } }, l))), pane));
  pane.append(views[tab]()); mark(false);
}
function prepare() {
  for (const key of ["projects", "posts"]) {
    const seen = new Set();
    C[key].forEach((it, i) => {
      const base = slugify(it.slug || it.title || "") || key.slice(0, -1) + "-" + (i + 1); let s = base, n = 2;
      while (seen.has(s)) s = base + "-" + n++;
      it.slug = s; seen.add(s);
      if (key === "posts" && !it.date) it.date = new Date().toISOString().slice(0, 10);
      if (key === "projects") { it.media = it.media.filter(Boolean); it.software = it.software.filter(Boolean); }
    });
  }
  C.about.software = C.about.software.filter(Boolean); C.about.skills = C.about.skills.filter(Boolean);
}
async function save() {
  const b = $("#pub"); b.disabled = true; b.textContent = "Publishing...";
  try {
    prepare();
    const r = await gh("content/site.json", { method: "PUT", body: { message: "CMS: update content", content: b64(JSON.stringify(C, null, 2) + "\n"), sha } });
    sha = r.content.sha; dirty = false; toast("Published. The live site updates in about a minute."); shell();
  } catch (e) { toast(e.status === 409 || e.status === 422 ? "Content changed elsewhere. Use Backup, then Reload, and retry." : e.message, true); b.disabled = false; b.textContent = "Publish"; }
}
async function load() { const f = await gh("content/site.json"); sha = f.sha; C = JSON.parse(unb64(f.content)); dirty = false; shell(); }
function reload() { if (dirty && !confirm("Discard unsaved changes?")) return; load().catch(e => toast(e.message, true)); }
function backup() { const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(C, null, 2)], { type: "application/json" })), download: "site-backup.json" }); a.click(); }
function logout() { if (dirty && !confirm("Discard unsaved changes?")) return; dirty = false; localStorage.removeItem("cms_cfg"); sessionStorage.removeItem("cms_cfg"); cfg = null; login(); }

function login(msg) {
  const gp = location.hostname.endsWith("github.io"), parts = location.pathname.split("/").filter(Boolean);
  const c = cfg || { owner: gp ? location.hostname.split(".")[0] : "", repo: gp ? (parts.length >= 2 ? parts[0] : location.hostname) : "", branch: "main", token: "" };
  const remember = h("input", { type: "checkbox", style: "width:auto" });
  $("#app").replaceChildren(h("div", { class: "login" }, h("h2", {}, "CMS login"), msg && h("p", { class: "err" }, msg),
    h("p", {}, "Edits are saved as commits to your GitHub repo, so your site redeploys automatically. Nothing is sent anywhere else."),
    h("ol", {}, h("li", {}, "GitHub → Settings → Developer settings → Fine-grained tokens → Generate new token."), h("li", {}, "Repository access: only this repo. Permissions: Contents = Read and write."), h("li", {}, "Paste the token below.")),
    inp("GitHub username or org", c, "owner"), inp("Repository name", c, "repo"), inp("Branch", c, "branch"), inp("Access token", c, "token", { type: "password" }),
    h("label", { class: "f row" }, remember, "Remember on this device (stores the token in this browser)"),
    h("button", { class: "btn primary", onclick: async e => {
      e.target.disabled = true; cfg = { ...c, owner: c.owner.trim(), repo: c.repo.trim(), branch: c.branch.trim() || "main", token: c.token.trim() };
      try { await load(); (remember.checked ? localStorage : sessionStorage).setItem("cms_cfg", JSON.stringify(cfg)); }
      catch (err) { cfg = null; login(err.status === 401 ? "Bad token." : err.status === 404 ? "content/site.json not found. Check username, repo and branch, and that the token can access the repo." : err.message); }
    } }, "Connect")));
}
cfg ? load().catch(e => login(e.status === 401 ? "Session expired. Log in again." : e.message)) : login();

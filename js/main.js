const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtDate = d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
const param = k => new URLSearchParams(location.search).get(k);
const ICON = {
  yt: '<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  li: '<svg viewBox="0 0 24 24"><path d="M4 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM2 9h4v12H2zM9 9h4v2c.7-1.2 2-2.2 4-2.2 3.5 0 4 2.3 4 5.2V21h-4v-6c0-1.5 0-3-2-3s-2 1.5-2 3v6H9z"/></svg>',
  as: '<svg viewBox="0 0 24 24"><path d="M2 17l2 3.5h12.5l-2-3.5zM13 4L2 17h5.5l8-13.5zM15.5 12.5l6.5 7.5-1.5-3-3-5z"/></svg>',
  mail: '<svg class="line" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><path d="M14 8V6.5c0-.7.3-1 1-1h2V2h-3c-3 0-4 2-4 4v2H8v3.5h2V22h4V11.5h2.7L17 8z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M17.5 3h3l-6.6 7.5L21.7 21h-6l-4.7-6.2L5.5 21h-3l7-8L2.3 3h6.2l4.2 5.7zm-1 16.2h1.7L7.6 4.7H5.8z"/></svg>'
};
const SPEC_ICONS = {
  triangles: '<svg viewBox="0 0 24 24"><path d="M12 4l9 16H3z"/></svg>',
  materials: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16"/><path d="M4 12L12 4M4 20L20 4M12 20l8-8"/></svg>',
  texture_size: '<svg viewBox="0 0 24 24"><rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/></svg>',
  workflow: '<svg viewBox="0 0 24 24"><path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-4 2-4 4s-1 3-2 4c3 1 7 0 7-4"/></svg>',
  collaborators: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M16 5a3 3 0 0 1 0 6M18 14c2 .7 3 2.5 3 6"/></svg>',
  target_engine: '<svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>'
};
const SPECS = [["triangles", "Triangles"], ["materials", "Materials"], ["texture_size", "Texture Size"], ["workflow", "Workflow"], ["target_engine", "Target Engine"]];
const specRows = sp => {
  if (!sp) return "";
  let rows = SPECS.filter(([k]) => sp[k]).map(([k, l]) => `<li>${SPEC_ICONS[k]}<span class="k">${l}:</span><span class="v">${esc(sp[k])}</span></li>`).join("");
  const people = (sp.collaborators || []).filter(c => c && c.name).map(c =>
    /^(https?:|mailto:)/i.test(c.link || "") ? `<a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name));
  if (people.length) rows += `<li>${SPEC_ICONS.collaborators}<span class="k">Collaborators:</span><span class="v">${people.join(", ")}</span></li>`;
  return rows ? `<hr><ul class="specs">${rows}</ul>` : "";
};
const PAGES = [["portfolio", "Portfolio"], ["blog", "Blog"], ["about", "About me"]];
const current = document.body.dataset.page;

function renderChrome() {
  if (SITE.hero) document.documentElement.style.setProperty("--hero", `url("${new URL(SITE.hero.replace(/^\//, ""), document.baseURI).href}")`);
  const active = { project: "portfolio", post: "blog" }[current] || current;
  const links = PAGES.map(([h, l]) => `<a href="${h}.html" class="${active === h ? "active" : ""}">${l}</a>`).join("");
  $("#site-header").outerHTML = `<header class="site-header"><div class="wrap">
    <a class="brand" href="index.html">ART OF KABIR</a>
    <nav class="nav" id="nav" aria-label="Main">${links}</nav>
    <a class="btn" href="contact.html">Contact me</a>
    <button class="menu-toggle" aria-label="Menu" aria-expanded="false">&#9776;</button></div></header>`;
  const t = $(".menu-toggle");
  t.onclick = () => t.setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
  const s = (href, label, icon, ext = true) => `<a href="${href}" aria-label="${label}"${ext ? ' target="_blank" rel="noopener"' : ""}>${icon}</a>`;
  $("#site-footer").outerHTML = `<footer class="site-footer"><div class="wrap"><div class="row">
    <nav class="foot-links">${PAGES.map(([h, l]) => `<a href="${h}.html">${l}</a>`).join("")}<a href="contact.html">Contact me</a></nav>
    <div class="socials">${s(SITE.youtube, "YouTube", ICON.yt)}${s(SITE.linkedin, "LinkedIn", ICON.li)}${s(SITE.artstation, "ArtStation", ICON.as)}${s("mailto:" + SITE.email, "Email", ICON.mail, false)}</div></div>
    <p class="copy">&copy; ${SITE.year} ${SITE.name}. All rights reserved.</p></div></footer>`;
}

const pages = {
  index() {
    const h = $(".hero"); if (!h) return;
    if (SITE.hero_title) $("h1", h).textContent = SITE.hero_title;
    if (SITE.hero_text) $("p", h).textContent = SITE.hero_text;
    if (SITE.hero_button_1) $(".btn:not(.ghost)", h).textContent = SITE.hero_button_1;
    if (SITE.hero_button_2) $(".btn.ghost", h).textContent = SITE.hero_button_2;
  },
  portfolio() {
    $("#grid").innerHTML = PROJECTS.filter(p => !p.is_hidden).map(p => `<a class="card" href="project.html?p=${p.slug}"><div class="thumb"><img src="${p.thumb}" alt="${esc(p.title)}" loading="lazy"></div><h3>${esc(p.title)}</h3><span>${p.year}</span></a>`).join("");
  },
  project() {
    const vis = PROJECTS.filter(x => !x.is_hidden);
    const p = vis.find(x => x.slug === param("p")) || vis[0];
    if (!p) { $("#gallery").innerHTML = ""; $("#info").innerHTML = '<a class="back" href="portfolio.html">Back to portfolio</a><p>Project not found.</p>'; return; }
    document.title = p.title + " | " + SITE.name;
    const items = p.gallery || [];
    $("#gallery").innerHTML = items.filter(g => g && g.image).map(g => `<figure><img src="${g.image}" alt="${esc(g.caption || p.title)}" loading="lazy">${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}</figure>`).join("");
    $("#info").innerHTML = `<a class="back" href="portfolio.html">Back to portfolio</a><h1>${esc(p.title)}</h1>
      ${p.artstation ? `<a class="small" href="${p.artstation}" target="_blank" rel="noopener">View on ArtStation</a>` : ""}
      ${(p.description || []).map(d => `<p>${esc(d)}</p>`).join("")}<hr><h3>Software used</h3>
      <div class="tags">${(p.software || []).map(s => `<span>${esc(s)}</span>`).join("")}</div>${specRows(p.specs)}`;
  },
  blog() {
    $("#posts").innerHTML = POSTS.filter(p => !p.is_hidden).sort((a, b) => b.date.localeCompare(a.date)).map((p, i) =>
      `<a class="post-item ${i === 0 ? "latest" : ""}" href="post.html?p=${p.slug}"><time>${fmtDate(p.date)}</time><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p></a>`).join("");
  },
  post() {
    const vis = POSTS.filter(x => !x.is_hidden);
    const p = vis.find(x => x.slug === param("p")) || vis[0];
    if (!p) { $("#title").textContent = "Post not found"; $("#body").innerHTML = ""; $("#toc").innerHTML = ""; return; }
    document.title = p.title + " | " + SITE.name;
    $("#title").textContent = p.title;
    $("#date").textContent = fmtDate(p.date);
    $("#body").innerHTML = p.body;
    const hs = [...document.querySelectorAll("#body h2")];
    hs.forEach((h, i) => h.id = "s" + i);
    const url = encodeURIComponent(location.href), ttl = encodeURIComponent(p.title);
    $("#toc").innerHTML = `<h3>Contents</h3>${hs.map(h => `<a href="#${h.id}">${esc(h.textContent)}</a>`).join("")}
      <div class="share"><a href="https://www.linkedin.com/sharing/share-offsite/?url=${url}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">${ICON.li}</a>
      <a href="https://www.facebook.com/sharer/sharer.php?u=${url}" target="_blank" rel="noopener" aria-label="Share on Facebook">${ICON.fb}</a>
      <a href="https://twitter.com/intent/tweet?url=${url}&text=${ttl}" target="_blank" rel="noopener" aria-label="Share on X">${ICON.x}</a></div>`;
    const links = [...document.querySelectorAll("#toc > a")];
    if (!hs.length || !("IntersectionObserver" in window)) return;
    links[0].classList.add("active");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach((l, i) => l.classList.toggle("active", hs[i] === e.target));
    }), { rootMargin: "-80px 0px -65% 0px" });
    hs.forEach(h => io.observe(h));
  },
  about() {
    const hideSec = (sel, off) => { if (off) $(sel).closest(".section").hidden = true; };
    $("#summary").textContent = ABOUT.summary || "";
    hideSec("#summary", ABOUT.hide_summary || !ABOUT.summary);
    const R = (ABOUT.recommendations || []).filter(r => !r.is_hidden); let n = 0, timer;
    const show = i => {
      n = i; const r = R[i];
      $("#reco").innerHTML = `<div class="reco-top"><div class="avatar">${r.photo ? `<img src="${r.photo}" alt="">` : esc(r.name[0])}</div><div><b>${esc(r.name)}</b><small>${esc(r.role)}</small><small>${esc(r.date)}</small></div></div><p>&ldquo;${esc(r.text)}&rdquo;</p>`;
      document.querySelectorAll("#dots button").forEach((b, j) => b.classList.toggle("on", j === i));
    };
    $("#dots").innerHTML = R.map((_, i) => `<button aria-label="Recommendation ${i + 1}"></button>`).join("");
    document.querySelectorAll("#dots button").forEach((b, i) => b.onclick = () => { clearInterval(timer); show(i); });
    if (R.length) show(0);
    hideSec("#reco", ABOUT.hide_recommendations || !R.length);
    if (R.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show((n + 1) % R.length), 7000);
    const tags = a => a.map(s => `<span>${esc(s)}</span>`).join("");
    const sw = ABOUT.software || [], sk = ABOUT.skills || [], xp = (ABOUT.experience || []).filter(j => !j.is_hidden);
    $("#software").innerHTML = tags(sw);
    $("#skills").innerHTML = tags(sk);
    hideSec("#software", ABOUT.hide_software || !sw.length);
    hideSec("#skills", ABOUT.hide_skills || !sk.length);
    hideSec("#jobs", ABOUT.hide_experience || !xp.length);
    $("#jobs").innerHTML = xp.map(j => `<div class="job"><div class="avatar">${j.logo ? `<img src="${j.logo}" alt="">` : esc(j.company[0])}</div><div><h3>${esc(j.title)}</h3><p>${esc(j.company)}</p><p>${esc(j.period)}</p><p>${esc(j.text)}</p></div></div>`).join("");
  },
  contact() {
    $("#form").addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const body = `${f.get("details")}\n\nFrom: ${f.get("name")} (${f.get("email")})`;
      location.href = `mailto:${SITE.email}?subject=${encodeURIComponent("Project enquiry from " + f.get("name"))}&body=${encodeURIComponent(body)}`;
    });
  }
};
DATA_READY.then(() => {
  renderChrome();
  if (pages[current]) pages[current]();
}).catch(err => {
  console.error(err);
  document.querySelector("main").innerHTML = '<div class="wrap"><p class="lead">Could not load site content.</p></div>';
});

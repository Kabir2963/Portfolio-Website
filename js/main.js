const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtDate = d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
const param = k => new URLSearchParams(location.search).get(k);
const isVid = u => /\.(mp4|webm|mov)(\?|$)/i.test(u);
const mediaEl = (src, alt) => isVid(src) ? `<video src="${esc(src)}" controls preload="metadata"></video>` : `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
const ICON = {
  yt: '<svg viewBox="0 0 24 24"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  li: '<svg viewBox="0 0 24 24"><path d="M4 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM2 9h4v12H2zM9 9h4v2c.7-1.2 2-2.2 4-2.2 3.5 0 4 2.3 4 5.2V21h-4v-6c0-1.5 0-3-2-3s-2 1.5-2 3v6H9z"/></svg>',
  as: '<svg viewBox="0 0 24 24"><path d="M2 17l2 3.5h12.5l-2-3.5zM13 4L2 17h5.5l8-13.5zM15.5 12.5l6.5 7.5-1.5-3-3-5z"/></svg>',
  mail: '<svg class="line" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><path d="M14 8V6.5c0-.7.3-1 1-1h2V2h-3c-3 0-4 2-4 4v2H8v3.5h2V22h4V11.5h2.7L17 8z"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M17.5 3h3l-6.6 7.5L21.7 21h-6l-4.7-6.2L5.5 21h-3l7-8L2.3 3h6.2l4.2 5.7zm-1 16.2h1.7L7.6 4.7H5.8z"/></svg>'
};
const PAGES = [["portfolio", "Portfolio"], ["blog", "Blog"], ["about", "About me"]];
const current = document.body.dataset.page;
let C, S;

function renderChrome() {
  const active = { project: "portfolio", post: "blog" }[current] || current;
  const links = PAGES.map(([h, l]) => `<a href="${h}.html" class="${active === h ? "active" : ""}">${l}</a>`).join("");
  $("#site-header").outerHTML = `<header class="site-header"><div class="wrap">
    <a class="brand" href="index.html">${esc((S.name || "").toUpperCase())}</a>
    <nav class="nav" id="nav" aria-label="Main">${links}</nav>
    <a class="btn" href="contact.html">Contact me</a>
    <button class="menu-toggle" aria-label="Menu" aria-expanded="false">&#9776;</button></div></header>`;
  const t = $(".menu-toggle");
  t.onclick = () => t.setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
  const s = (href, label, icon, ext = true) => href ? `<a href="${esc(href)}" aria-label="${label}"${ext ? ' target="_blank" rel="noopener"' : ""}>${icon}</a>` : "";
  $("#site-footer").outerHTML = `<footer class="site-footer"><div class="wrap"><div class="row">
    <nav class="foot-links">${PAGES.map(([h, l]) => `<a href="${h}.html">${l}</a>`).join("")}<a href="contact.html">Contact me</a></nav>
    <div class="socials">${s(S.youtube, "YouTube", ICON.yt)}${s(S.linkedin, "LinkedIn", ICON.li)}${s(S.artstation, "ArtStation", ICON.as)}${s(S.email && "mailto:" + S.email, "Email", ICON.mail, false)}</div></div>
    <p class="copy">&copy; ${new Date().getFullYear()} ${esc(S.name)}. All rights reserved.</p></div></footer>`;
}

const pages = {
  index() {
    $("#hero-title").textContent = S.heroTitle;
    $("#hero-text").textContent = S.heroText;
    if (S.heroImage) $(".hero").style.backgroundImage = `linear-gradient(180deg,rgba(10,11,13,.5),#0a0b0d 92%),url("${S.heroImage}")`;
  },
  portfolio() {
    $("#grid").innerHTML = C.projects.map(p => `<a class="card" href="project.html?p=${encodeURIComponent(p.slug)}"><div class="thumb"><img src="${esc(p.thumb || p.media[0])}" alt="${esc(p.title)}" loading="lazy"></div><h3>${esc(p.title)}</h3><span>${esc(p.year)}</span></a>`).join("") || '<p class="lead">No projects yet.</p>';
  },
  project() {
    const p = C.projects.find(x => x.slug === param("p")) || C.projects[0];
    if (!p) return;
    document.title = p.title + " | " + S.name;
    $("#gallery").innerHTML = p.media.map(m => mediaEl(m, p.title)).join("");
    $("#info").innerHTML = `<a class="back" href="portfolio.html">Back to portfolio</a><h1>${esc(p.title)}</h1>
      ${p.artstation ? `<a class="small" href="${esc(p.artstation)}" target="_blank" rel="noopener">View on ArtStation</a>` : ""}
      <div class="desc">${md(p.description)}</div>${p.software.length ? `<hr><h3>Software used</h3><div class="tags">${p.software.map(s => `<span>${esc(s)}</span>`).join("")}</div>` : ""}`;
  },
  blog() {
    $("#posts").innerHTML = C.posts.slice().sort((a, b) => b.date.localeCompare(a.date)).map((p, i) =>
      `<a class="post-item ${i === 0 ? "latest" : ""}" href="post.html?p=${encodeURIComponent(p.slug)}"><time>${fmtDate(p.date)}</time><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p></a>`).join("");
  },
  post() {
    const p = C.posts.find(x => x.slug === param("p")) || C.posts[0];
    if (!p) return;
    document.title = p.title + " | " + S.name;
    $("#title").textContent = p.title;
    $("#date").textContent = fmtDate(p.date);
    $("#body").innerHTML = md(p.body);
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
    const A = C.about, R = A.recommendations; let n = 0, timer;
    $("#summary").textContent = A.summary;
    const show = i => {
      n = i; const r = R[i];
      $("#reco").innerHTML = `<div class="reco-top"><div class="avatar">${r.photo ? `<img src="${esc(r.photo)}" alt="">` : esc((r.name || "?")[0])}</div><div><b>${esc(r.name)}</b><small>${esc(r.role)}</small><small>${esc(r.date)}</small></div></div><p>&ldquo;${esc(r.text)}&rdquo;</p>`;
      document.querySelectorAll("#dots button").forEach((b, j) => b.classList.toggle("on", j === i));
    };
    if (R.length) {
      $("#dots").innerHTML = R.map((_, i) => `<button aria-label="Recommendation ${i + 1}"></button>`).join("");
      document.querySelectorAll("#dots button").forEach((b, i) => b.onclick = () => { clearInterval(timer); show(i); });
      show(0);
      if (R.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show((n + 1) % R.length), 7000);
    } else $("#reco").parentElement.remove();
    const tags = a => a.map(s => `<span>${esc(s)}</span>`).join("");
    $("#software").innerHTML = tags(A.software);
    $("#skills").innerHTML = tags(A.skills);
    $("#jobs").innerHTML = A.experience.map(j => `<div class="job"><div class="avatar">${j.logo ? `<img src="${esc(j.logo)}" alt="">` : esc((j.company || "?")[0])}</div><div><h3>${esc(j.title)}</h3><p>${esc(j.company)}</p><p>${esc(j.period)}</p><p>${esc(j.text)}</p></div></div>`).join("");
  },
  contact() {
    $("#form").addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const body = `${f.get("details")}\n\nFrom: ${f.get("name")} (${f.get("email")})`;
      location.href = `mailto:${S.email}?subject=${encodeURIComponent("Project enquiry from " + f.get("name"))}&body=${encodeURIComponent(body)}`;
    });
  }
};

(async function boot() {
  try {
    C = await (await fetch("content/site.json", { cache: "no-cache" })).json();
    S = C.site;
  } catch (e) {
    $("#site-header").outerHTML = $("#site-footer").outerHTML = "";
    $("main").innerHTML = '<div class="wrap"><p class="lead">Could not load content/site.json. If you opened the file directly, run a local server: python3 -m http.server</p></div>';
    return;
  }
  renderChrome();
  pages[current] && pages[current]();
})();

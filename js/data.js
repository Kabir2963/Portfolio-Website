/* Content now lives in /data/*.json and is edited through Pages CMS (see .pages.yml). */
let SITE, PROJECTS, POSTS, ABOUT;
const DATA_READY = Promise.all(["site", "projects", "posts", "about"].map(n =>
  fetch("data/" + n + ".json").then(r => { if (!r.ok) throw new Error(n + ".json: " + r.status); return r.json(); })
)).then(([site, projects, posts, about]) => {
  SITE = Object.assign(site, { year: new Date().getFullYear() });
  PROJECTS = projects.projects; POSTS = posts.posts; ABOUT = about;
});

/* Startup loader: shown once per browser session, then fades out. */
(function () {
  try {
    if (sessionStorage.getItem("splashSeen") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sessionStorage.setItem("splashSeen", "1");
  } catch (e) {}
  const css = document.createElement("style");
  css.textContent = `
#splash{position:fixed;inset:0;z-index:1000;background:#0a0b0d;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;transition:opacity .5s ease}
#splash.hide{opacity:0;pointer-events:none}
#splash .name{color:#f4f4f6;font:800 clamp(1.4rem,4vw,2.2rem)/1 Inter,system-ui,sans-serif;letter-spacing:.3em;padding-left:.3em}
#splash .bar{width:min(280px,60vw);height:3px;background:#1f2127;overflow:hidden}
#splash .bar i{display:block;height:100%;width:0;background:#1f8a1f;animation:splashfill 1.4s cubic-bezier(.3,.6,.3,1) forwards}
@keyframes splashfill{to{width:100%}}`;
  document.head.appendChild(css);
  const el = document.createElement("div");
  el.id = "splash";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<div class="name">ART OF KABIR</div><div class="bar"><i></i></div>';
  document.body.appendChild(el);
  document.documentElement.style.overflow = "hidden";
  let done = false;
  const close = () => {
    if (done) return; done = true;
    el.classList.add("hide");
    document.documentElement.style.overflow = "";
    setTimeout(() => { el.remove(); css.remove(); }, 600);
  };
  const minTime = new Promise(r => setTimeout(r, 1500));
  Promise.all([minTime, DATA_READY.catch(() => {})]).then(close);
  setTimeout(close, 5000); // safety net
})();

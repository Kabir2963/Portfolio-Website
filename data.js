/* Content now lives in /data/*.json and is edited through Pages CMS (see .pages.yml). */
let SITE, PROJECTS, POSTS, ABOUT;
const DATA_READY = Promise.all(["site", "projects", "posts", "about"].map(n =>
  fetch("data/" + n + ".json").then(r => { if (!r.ok) throw new Error(n + ".json: " + r.status); return r.json(); })
)).then(([site, projects, posts, about]) => {
  SITE = Object.assign(site, { year: new Date().getFullYear() });
  PROJECTS = projects.projects; POSTS = posts.posts; ABOUT = about;
});

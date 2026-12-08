# Art of Kabir

Static portfolio website (plain HTML, CSS and JavaScript, no build step).

## Structure
- `index.html`, `portfolio.html`, `project.html`, `blog.html`, `post.html`, `about.html`, `contact.html`
- `css/style.css` styles
- `data/*.json` **content** (projects, blog posts, About, social links), editable via Pages CMS or by hand
- `.pages.yml` Pages CMS configuration
- `js/data.js` loads the JSON files
- `js/main.js` shared header/footer and page logic
- `assets/images/` put `hero.jpg`, `drone-1.jpg`, `drone-2.jpg` here

## Run locally
Content is loaded with `fetch`, so opening the file directly won't work. Run `python3 -m http.server` and visit http://localhost:8000.

## Deploy to GitHub Pages
1. Push this folder to a GitHub repo (branch `main`).
2. In the repo go to **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` redeploys via `.github/workflows/pages.yml`.

All links are relative, so it works at `username.github.io/repo-name/` as well as on a custom domain.

# Art of Kabir

Static portfolio website (plain HTML, CSS and JavaScript, no build step).

## Structure
- `index.html`, `portfolio.html`, `project.html`, `blog.html`, `post.html`, `about.html`, `contact.html`
- `css/style.css` styles
- `js/data.js` **edit this** to change projects, blog posts, About content and social links
- `js/main.js` shared header/footer and page logic
- `assets/images/` put `hero.jpg`, `drone-1.jpg`, `drone-2.jpg` here

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

## Deploy to GitHub Pages
1. Push this folder to a GitHub repo (branch `main`).
2. In the repo go to **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` redeploys via `.github/workflows/pages.yml`.

All links are relative, so it works at `username.github.io/repo-name/` as well as on a custom domain.

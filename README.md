# Art of Kabir

Static portfolio website (plain HTML, CSS and JavaScript, no build step).

## Structure
- `index.html`, `portfolio.html`, `project.html`, `blog.html`, `post.html`, `about.html`, `contact.html`
- `css/style.css` styles
- `content/site.json` all site content (projects, posts, About, socials). The CMS edits this file
- `admin/` the CMS (open `/admin/` on your live site)
- `js/main.js` renders every page from `content/site.json`; `js/md.js` is the Markdown renderer
- `assets/images/` starter images (`hero.jpg`, `drone-1.jpg`, `drone-2.jpg`); `assets/uploads/` is where the CMS saves uploads

## Run locally
Pages load `content/site.json`, so run a local server: `python3 -m http.server` and visit http://localhost:8000.

## Deploy to GitHub Pages
1. Push this folder to a GitHub repo (branch `main`).
2. In the repo go to **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` redeploys via `.github/workflows/pages.yml`.

All links are relative, so it works at `username.github.io/repo-name/` as well as on a custom domain.

## Using the CMS
1. Create a **fine-grained personal access token** (GitHub > Settings > Developer settings): access to this repo only, **Contents: Read and write**.
2. Open `https://your-site/admin/`, enter username, repo, branch and the token.
3. Edit text, projects, posts and About; upload images and videos in the Media library.
4. Click **Publish**. The CMS commits to the repo and GitHub Pages / Cloudflare Pages redeploys in about a minute.

Notes: the token stays in your browser only. Uploads are limited to 50 MB (GitHub API) and Cloudflare Pages caps files at 25 MB, so use YouTube links for big videos. Keep the repo's Pages source as **GitHub Actions** (workflow included) or connect the repo to Cloudflare Pages with no build command and output directory `/`.

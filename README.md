# Muhammad Saim — Robotics & AI Portfolio + 1-Page CERN CV

Full-stack Node.js & Vercel-ready personal engineering portfolio and international 1-page CERN Technical CV.

## Project Contents
- `public/index.html` — Responsive PC & Mobile Robotics, Embedded Systems & AI Portfolio Webpage
- `public/cv.html` (`/cv`) — Printable 1-Page International A4 Technical CV (CERN Standard)
- `public/Muhammad_Saim_CERN_CV.pdf` — Ready-to-submit 1-Page A4 CERN CV (PDF)
- `public/Muhammad_Saim_CERN_CV.tex` — Editable Overleaf LaTeX CV source
- `api/profile.js` & `api/contact.js` — Vercel Node.js Serverless API endpoints
- `server.js` — Zero-dependency Node.js local server (`npm start`)
- `local_preview.py` — Python local preview fallback (`python local_preview.py`)
- `push-to-github.ps1` — Automated GitHub push script reading `.env` (`GITHUB_REPO` & `GITHUB_PAT`)

## GitHub + Vercel + Custom Domain Workflow (From Your Notebook)
1. **Create GitHub Repo**: Create a new repository on GitHub (e.g., `muhammad-saim-portfolio`) and paste its HTTPS URL into `.env` under `GITHUB_REPO=`.
2. **Generate Token**: In GitHub → *Settings* → *Developer settings* → *Fine-grained personal access tokens*, select your repo with **Contents: Read and write**, and paste the token into `.env` under `GITHUB_PAT=`.
3. **Push to GitHub**: Ask Antigravity *"push this code into my GitHub repo using .env"* (or run `.\push-to-github.ps1`).
4. **Deploy on Vercel & Attach Domain**:
   - Open [Vercel](https://vercel.com) → **Add New Project** → **Import** your GitHub repo → **Deploy**.
   - Go to **Project Settings → Domains** on Vercel and attach your custom domain.

import { github, email, projects } from './projects.mjs'
const paths = {
  rotate:'M4 7V3m0 4h5M4 7a9 9 0 1 1-1 8M9 12h6',
  inspect:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
  down:'M12 4v16m-7-7 7 7 7-7', up:'M12 20V4m-7 7 7-7 7 7',
  arrow:'M5 19 19 5M5 5h14v14', right:'M4 12h16m-7-7 7 7-7 7',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  play:'M6 4v16l14-8z',pause:'M8 5v14m8-14v14',
  replay:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  menu:'M3 8h18M3 16h18',close:'M5 5l14 14M5 19 19 5',
  motion:'M2 10v4m5-8v12m5-16v20m5-16v12m5-8v4',
  mail:'M2 5h20v14H2zM2 6l10 7L22 6',
  plus:'M4 12h16M12 4v16', printer:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z'
}
export const icon = name => `<svg class="icon i-${name}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
export const external = (url,text) => `<a class="text-link" href="${url}">${text} ${icon('arrow')}</a>`
export const download = (cv,label,primary='') => `<a class="btn ${primary}" href="/Muhammad_Saim_${cv?'CV':'Resume'}.pdf" aria-label="${label} ? ${cv?'academic CV':'software r?sum?'}" download>${label} ${icon('download')}</a>`
export const links = p => `<div class="links">${p.live?external(p.live,'Open ExamVision'):''}${p.repo?external(p.repo,p.live?'Source code':'Project repository'):''}</div>`
export const brand = `<a class="brand" href="/"><img src="/logo.svg" alt="" width="46" height="28">Muhammad Saim</a>`
const domain = 'https://www.saimsandhu.me'
export function layout(path,title,description,content) {
  const home = path==='/'
  const canonical = domain+path
  const person = {'@context':'https://schema.org','@type':'Person',name:'Muhammad Saim',url:domain+'/',email:'mailto:'+email,sameAs:[github],
    affiliation:{'@type':'CollegeOrUniversity',name:'The University of Lahore'},
    knowsAbout:['Software engineering','Applied AI','Robotics'],
    subjectOf:Object.entries(projects).slice(0,5).map(([key,p])=>({'@type':'CreativeWork',name:p.name,url:domain+'/#'+key,description:p.lead||p.work[0]}))}
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="author" content="Muhammad Saim">
<meta name="theme-color" content="#090D14">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Muhammad Saim">
<meta property="og:locale" content="en_US">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${domain}/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="Muhammad Saim and a concept illustration of a robotic arm">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${domain}/social.png">
<meta name="twitter:image:alt" content="Muhammad Saim’s portfolio with a three-joint arm concept illustration">
<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/touch-icon.png">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
${home?'': '<link rel="stylesheet" href="/document.css">'}
${home?`<script type="application/ld+json">${JSON.stringify(person)}</script>`:''}
<script type="module" src="/app.js"></script>
</head>
<body id="top">
<a href="#main" class="skip">Skip to content</a>
<header class="site-header"><div class="wrap bar">
${brand}
<button class="menu" aria-expanded="false" aria-controls="nav" aria-label="Menu" hidden>${icon('menu')}${icon('close')}</button>
<nav id="nav" aria-label="Main"><a href="/#work">Work</a><a href="/#about">About</a><a href="/cv">CV ${icon('arrow')}</a><a class="contact" href="/#contact">Contact ${icon('arrow')}</a></nav>
<button class="motion" aria-labelledby="motion-label" aria-describedby="motion-tip" aria-pressed="true" hidden>${icon('motion')}<b id="motion-label">Motion</b><span id="motion-tip" role="tooltip"></span></button>
</div></header>
<main id="main">${content}</main>
<footer><div class="wrap"><span>© 2026 Muhammad Saim</span><a href="#top">Back to top ${icon('up')}</a></div></footer>
</body></html>`
}
export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/','/resume','/cv'].map(p=>`<url><loc>${domain+p}</loc></url>`).join('')}</urlset>`
export const robots = 'User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n'

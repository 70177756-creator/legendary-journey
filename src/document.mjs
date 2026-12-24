import { projects, github, email, courses } from './projects.mjs'
import { layout, external, download, icon, links } from './layout.mjs'

export function documentPage(cv){
  const name = cv?'Academic CV':'Software résumé'
  const title = cv?'Robotics and Artificial Intelligence Undergraduate':'Software Engineering and Applied AI'
  function entries(keys) {
    return keys.map(key=>{
      const p=projects[key]
      const text=(!cv&&key==='examvision')?p.work.slice(0,3):p.work
      return `<article><h3>${p.name}${key==='examvision'?' · December 2026':''}</h3>
      <div class="tools">${p.tools}</div><p>${text.join(' ')}</p>${links(p)}</article>`
    }).join('')
  }
  return layout(cv?'/cv':'/resume',name+' — Muhammad Saim',title+' at The University of Lahore. Read or download Muhammad Saim’s '+name+'.',
    `<div class="paper wrap">
    <div class="actions">${download(cv,'Download PDF','primary')}<button class="btn print" hidden>Print ${icon('printer')}</button>${external(cv?'/resume':'/cv',cv?'Software résumé':'Academic CV')}</div>
    <div class="mono">${name}</div>
    <h1>Muhammad Saim</h1><p class="role">${title}</p>
    <div class="links">Lahore, Pakistan <a href="mailto:${email}">${email}</a><a href="/">saimsandhu.me</a><a href="${github}">GitHub</a></div>
    <section><h2>Education</h2><h3>The University of Lahore</h3>
    <p>BS in Robotics and Artificial Intelligence · October 2024 – July 2028 (expected)</p>
    ${cv?'<p>Department of Intelligent Systems, Faculty of Information Technology<br>76 credit hours earned through Summer 2026</p>':''}
    <p>CGPA 3.87/4.00 · 100% merit scholarship · Dean’s Honor List</p>
    <p><strong>Selected coursework${cv?' (A grades)':''}</strong> — ${courses.slice(0,cv?7:3).join(', ')}.</p></section>
    ${cv?'<section><h2>Research interests</h2><p>I study how people can supervise automated systems, from reviewing the evidence behind an AI-generated grade to taking manual control of a mobile robot.</p></section>':''}
    <section><h2>${cv?'Software and AI projects':'Selected projects'}</h2>
    ${entries(cv?['examvision','paddlecourt','tennis','analysis']:['examvision','paddlecourt','rover','phantom','tennis'])}</section>
    ${cv?`<section class="robotics"><h2>Robotics and control projects</h2>${entries(['rover','quadruped','phantom','suspension','power'])}</section>`:''}
    <section><h2>Technical skills</h2>
    <p><strong>Languages</strong> — TypeScript, JavaScript, Python, C++, SQL, MATLAB</p>
    <p><strong>Web and data</strong> — Next.js, Node.js, FastAPI, PostgreSQL, NumPy, pandas, scikit-learn</p>
    <p><strong>Engineering tools</strong> — Git, Linux, Docker, ROS 2, ESP32, Arduino, SolidWorks, Simulink</p></section>
    ${cv?'<section><h2>Languages</h2><p>Punjabi (native), Urdu (fluent), English (academic and technical communication)</p></section>':''}
    </div>`)
}

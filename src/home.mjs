import { readFileSync } from 'node:fs'
import { study } from './studies.mjs'
import { github, email, semester, projects, courses, workflow } from './projects.mjs'
import { layout, icon, external, links, download } from './layout.mjs'

const drawing = `<svg class="drawing" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="currentColor">
<circle cx="298" cy="284" r="234" stroke-opacity=".38"/>
<circle cx="298" cy="284" r="221" stroke-dasharray="3 7" stroke-opacity=".34"/>
<circle cx="298" cy="284" r="243" stroke-width="7" stroke-dasharray="1 6" stroke-opacity=".36"/>
<path d="M298 21v22m0 482v22M35 284h22m482 0h22M43 63h14m-7-7v14m482 405h14m-7-7v14M499 60h12m-6-6v12M39 456h12m-6-6v12"/>
<path stroke="#5996fc" d="M352 56a234 234 0 0 1 125 77M65 307a234 234 0 0 0 53 126"/>
<g fill="#8cbdff"><circle cx="352" cy="56" r="3"/><circle cx="118" cy="433" r="3"/><circle cx="532" cy="284" r="3"/></g>
<g transform="translate(290,508) scale(1,.33)">
 <circle r="167" stroke-opacity=".6" stroke-width="2"/><circle r="190" stroke-dasharray="4 7" stroke-opacity=".6" stroke-width="2"/>
 <circle r="216" stroke-opacity=".26" stroke-width="2"/>
</g></svg>`
const hero = `<section class="hero" aria-label="Introduction"><div class="wrap stage">
<div class="intro">
<div class="status"><i></i>Open to internships</div>
<h1>Muhammad<br>Saim<span>.</span></h1>
<p class="disciplines">Software Engineering <b>/</b> Applied AI <b>/</b> Robotics</p>
<p class="lead">I engineer intelligent software, AI-powered applications, and robotic systems that connect the digital and physical worlds.</p>
<p class="credential">BS Robotics &amp; AI · 3.87/4.00 CGPA · Full Merit Scholar</p>
<div class="actions"><a href="#work" class="btn primary">View work ${icon('down')}</a>${download(false,'Download résumé')}</div>
</div>
<figure class="study">
<div class="model">
${drawing}
<div class="arm"><picture><source type="image/webp" srcset="/arm-poster.webp"><img src="/arm-poster.png" alt="Concept illustration of a silver and blue robotic arm with a two-finger gripper" width="900" height="900" fetchpriority="high"></picture></div>
<svg class="callouts" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="#8fbaff">
<g><path d="M244 108h50l36-29h47"/><circle cx="244" cy="108" r="3"/><text x="387" y="83">J03</text></g>
<g><path d="M213 354h-41l-43 35H68"/><circle cx="213" cy="354" r="3"/><text x="24" y="393">J02</text></g>
<g><path d="M361 446h34l42-42h26"/><circle cx="361" cy="446" r="3"/><text x="473" y="408">J01</text></g>
</svg>
<button class="inspect mini" aria-controls="inspector" aria-expanded="false" hidden>${icon('inspect')}<span>Inspect</span></button>
</div>
<figcaption><span class="caption"><b>Fig. 01</b> 3D study of a three-joint arm <em>Concept illustration</em></span>
<span class="preview-joint" hidden></span>
<button class="play mini" hidden>${icon('play')}${icon('pause')}<span>Play motion</span></button>
<div id="inspector" hidden>
<div class="controls" role="group" aria-label="Inspect the arm">
${['Base yaw','Shoulder pitch','Elbow pitch'].map((name,i)=>`<button class="joint" aria-pressed="false" title="${name}" aria-label="J0${i+1} ${name}">J0${i+1}</button>`).join('')}
<button class="explode" aria-pressed="false">Explode</button>
<button class="reset" aria-label="Reset camera and reassemble arm">${icon('rotate')}Reset</button>
</div>
<div class="joint-info" role="status"></div>
</div></figcaption>
</figure>
<a class="scroll" href="#work"><i></i> Scroll to explore</a>
</div></section>`

const review = readFileSync('src/examvision-review.svg','utf8').trim()
const sample = `<figure class="review">
<div class="animate review-body">${review}
<div class="small-review">
<div class="mono">Illustrative example</div><p>A rover travels 12 m in 3 s. Find its average speed. Show the formula and include units.</p>
<strong>Student answer &nbsp; 4 m/s</strong>
<dl class="ev-rubric"><dt>Formula shown</dt><dd>0 / 1</dd><dt>Correct magnitude</dt><dd>1 / 1</dd><dt>Correct units</dt><dd>1 / 1</dd></dl>
<div class="ev-score">AI suggestion &nbsp; <strong>2 / 3</strong></div><p class="ev-check">✓ Teacher approved</p>
</div></div>
<figcaption><span>The teacher approved 2 of 3 marks. The speed and units were correct, but the formula was missing.</span><button class="mini replay" hidden>${icon('replay')} Replay</button></figcaption>
</figure>`
const demo = `<div class="demo" hidden>
<h4>Try a teacher review</h4><p>Choose a synthetic answer for the same question. This local demo uses a fixed rubric.</p>
<label for="answer">Sample answer</label>
<select id="answer"><option>4 m/s</option><option>v = d/t = 12/3 = 4 m/s</option><option>4</option></select>
<p class="suggestion" aria-live="polite"></p>
<div><label for="mark">Final mark</label> <select id="mark">${[0,1,2,3].map(x=>`<option value="${x}">${x} / 3</option>`).join('')}</select><button class="mini approve">Approve</button></div><output aria-live="polite"></output>
</div>`
const process = `<div class="workflow animate"><h4>From exam paper to published marks</h4>
<ol>${workflow.map(([title,info],i)=>`<li><button hidden aria-pressed="false"><i>${i+1}</i>${title}<small>Pending</small></button><div><strong>${title}</strong> ${info}</div></li>`).join('')}</ol>
<p hidden></p></div>`
const court = `<div class="panel booking animate">
<div class="mono">Sample reservation</div>
<svg viewBox="0 0 480 205" role="img" aria-label="Top view of a padel court">
<g stroke="currentColor" stroke-width="2" fill="none"><rect x="51" y="11" width="378" height="183" fill="currentColor" fill-opacity=".09"/><path d="M106 11v183M374 11v183M94 102h292"/><path d="M240 5v195" stroke-width="5"/><path d="M240 5v195" stroke="#0c2530" stroke-dasharray="2 4" stroke-width="3"/></g>
<circle cx="315" cy="62" r="7" fill="#d9ff93"/><path d="M308 69l-35 26" stroke="#d9ff93" stroke-dasharray="3 5"/></svg>
<div class="readout"><strong>Court 01</strong><span>18:00 – 19:00</span></div>
<div class="readout"><span class="availability" role="status">Available</span><time>60:00</time></div>
<button class="mini reserve" hidden>Reserve slot ${icon('right')}</button></div>`

const rover = `<div class="panel scan animate"><div class="mono">Simulation · Synthetic LiDAR</div>
<svg viewBox="0 0 480 284" role="img" aria-label="Top-down sensor scan with an obstacle ahead and a turn command">
<defs><linearGradient id="fan" x2="0" y2="1"><stop stop-color="#5698ff" stop-opacity=".27"/><stop offset="1" stop-color="#5698ff" stop-opacity=".04"/></linearGradient></defs>
<g fill="none" stroke="#79abff">
<path d="M240 211 46 142A206 206 0 0 1 434 142Z" fill="url(#fan)" stroke-opacity=".6"/>
${[60,110,160].map(r=>`<circle cx="240" cy="211" r="${r}" stroke-dasharray="3 6" opacity=".4"/>`).join('')}
<path class="beam" d="M240 211V6" stroke-width="2"/>
<g fill="#71452e" stroke="#ffbe8c"><rect x="205" y="68" width="86" height="34" rx="4"/><rect x="354" y="112" width="31" height="45" rx="4"/><rect x="86" y="53" width="37" height="66" rx="4"/></g>
<g class="command" stroke="#94ffdb" stroke-width="4"><path d="M240 198q0-54-81-73m9 18-11-19 22-9"/></g>
<g fill="#17263e" stroke-width="2"><rect x="203" y="182" width="74" height="72" rx="10" fill="#263e62"/><path d="M194 187h12v24h-12zM194 225h12v24h-12zM274 187h12v24h-12zM274 225h12v24h-12z"/>
<circle cx="240" cy="214" r="18"/><path d="m232 218 8-10 8 10" stroke="#fff"/></g></g></svg>
<p role="status">Autonomous command · Turn left</p><button class="mini override" aria-pressed="false" hidden>Keyboard override</button></div>`

function chapter(key,index,visual,detail){
  const p=projects[key]
  return `<article id="${key}" class="reveal"><div class="chapter">
<div class="copy"><div class="mono">0${index} &nbsp; / &nbsp; ${p.field}</div><h3><a href="#${key}">${p.name}</a></h3>
<div class="tools">${p.tools}</div><p class="problem">${p.lead}</p><p>${p.work[0]}</p>${links(p)}</div>
${visual}
<div class="details">${detail}</div>
</div>
${study(key)}
</article>`
}
const work = `<section id="work" class="wrap block">
<h2>Selected work<span>.</span></h2>
${chapter('examvision',1,sample,`<h4>Who decides the mark?</h4><p>${projects.examvision.work[1]}</p>${demo}<h4>Resuming a grading run</h4><p>${projects.examvision.work.slice(2).join(' ')}</p>`)}
${process}
${chapter('paddlecourt',2,court,`<p>${projects.paddlecourt.work[1]} <span class="interactive-copy">Try a sample booking to see the timer start. It runs in this browser only and sends no email.</span><noscript>The sample shows an available court before a reservation starts the session timer.</noscript></p>`)}
${chapter('rover',3,rover,`<p>${projects.rover.work[1]}</p><p class="interactive-copy">Switch the command source to compare the two directions in this simulated scan.</p><noscript>The simulated scan shows an autonomous left turn. Keyboard override would issue a right turn instead.</noscript>`)}
<div class="index reveal"><h3>More projects</h3>
${['quadruped','phantom','tennis'].map((key,i)=>{
  const p=projects[key]
  const content=key==='tennis'?`<div>${p.work.join(' ')}${links(p)}</div>`:study(key,true)
  return `<details id="${key}"><summary><small>0${i+4}</small>${p.name}<span>${p.tools}</span>${icon('plus')}</summary>${content}</details>`
}).join('')}</div></section>`

const about = `<section id="about" class="block"><div class="wrap">
<div class="bio reveal"><div><h2>About<span>.</span></h2><img loading="lazy" src="/profile.jpeg" width="148" height="164" alt="Muhammad Saim"></div>
<div><p class="problem">I’m a ${semester} Robotics and Artificial Intelligence student at The University of Lahore.</p>
<p>I like building systems that let people see what the software decided and take control when needed. In ExamVision, that means checking the evidence behind a grade. On the ROS 2 rover, it means overriding an autonomous command with the keyboard.</p>
<p>I’m looking for software engineering and applied AI internships, and I’m interested in robotics research collaborations.</p></div></div>
<div class="bio reveal" id="education"><h3>Education</h3><div><h4>The University of Lahore</h4>
<p>BS in Robotics and Artificial Intelligence<br>October 2024 – July 2028 (expected) · Lahore, Pakistan</p>
<div class="honors"><span><b>3.87/4.00</b> CGPA</span><span><b>100%</b> Merit scholarship</span><span><b>Dean’s</b> Honor List</span></div>
<details><summary>Selected coursework with A grades ${icon('plus')}</summary><ul>${courses.map(c=>`<li>${c}</li>`).join('')}</ul></details>
</div></div>
<div class="bio documents" id="documents"><h3>Documents</h3><div>
${[false,true].map(cv=>`<div>${external(cv?'/cv':'/resume',cv?'Academic CV':'Software résumé')}${download(cv,'Download PDF')}</div>`).join('')}
</div></div>
</div></section>
<section id="contact" class="wrap block reveal"><div class="mono">Contact · Lahore, Pakistan</div>
<h2>Get in touch<span>.</span></h2>
<div class="links"><a class="text-link" href="mailto:${email}">${icon('mail')} ${email}</a>${external(github,'GitHub')}</div></section>`
export const home = layout('/','Muhammad Saim — Software Engineering, Applied AI & Robotics',
  'Explore Muhammad Saim’s work in applied AI and robotics, from '+projects.examvision.name+' to a ROS 2 rover, and download his résumé or academic CV.',hero+work+about)

import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'

const port = process.env.TEST_PORT || '4187'
const baseURL = 'http://127.0.0.1:'+port
const server = spawn(process.execPath,['scripts/local_server.js'],{
  env:{...process.env, PORT:port},stdio:['ignore','pipe','inherit']
})
let browser
const failures=[]
const out='verification/'
const links=new Set()
async function pageAt(width,height,options={}){
  const context=await browser.newContext({baseURL,viewport:{width,height}, ...options})
  const page=await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>failures.push(e.message))
  page.on('console',m=>{if(m.type()==='error')failures.push(m.text())})
  page.on('requestfailed',req=>failures.push(req.url()+' '+req.failure()?.errorText))
  page.on('response',r=>{if(r.status()>=400)failures.push(r.url()+' '+r.status())})
  return page
}
async function checkLayout(page){
  // Include deferred screenshots even when the associated study is collapsed.
  await page.evaluate(async()=>Promise.all([...document.images].map(img=>{
    img.loading='eager'
    return img.decode()
  })))
  const result=await page.evaluate(()=>({
    width:document.documentElement.scrollWidth-innerWidth,
    broken:[...document.images].filter(img=>!img.complete||!img.naturalWidth).map(img=>img.src),
    hrefs:[...document.links].map(link=>link.href)
  }))
  assert.equal(result.width,0,page.url()+' overflow')
  assert.deepEqual(result.broken,[])
  for(const href of result.hrefs) links.add(href)
}
async function jump(page,selector,delay=750) {
  await page.locator(selector).first().evaluate(el=>el.scrollIntoView({behavior:'instant'}))
  await page.waitForTimeout(delay)
}
async function shot(page,name){
  await page.screenshot({path:out+name+'.png'})
}
async function audit(page){
  const {violations}=await new AxeBuilder({page}).analyze()
  for(const v of violations) failures.push(v.id+': '+JSON.stringify(v.nodes.map(n=>n.target))+' '+v.nodes[0].failureSummary)
  console.log('axe',page.url(),violations.length,'violations')
}
async function inspectArm(p,width){
  const box=await p.locator('.model').boundingBox()
  const x=box.x+.4*box.width, y=box.y+.65*box.height
  await p.mouse.move(x,y)
  await p.waitForSelector('.preview-joint')
  await p.mouse.down()
  await p.mouse.move(x+box.width*.15,y,{steps:4})
  await p.mouse.up()
  await p.waitForSelector('#inspector')
  await p.locator('.joint').nth(1).click()
  assert.match(await p.innerText('.joint-info'),/Shoulder/)
  await p.click('.explode')
  await p.waitForTimeout(850)
  assert.equal(await p.getAttribute('.explode','aria-pressed'),'true')
  await shot(p,'inspect-'+width)
  await p.click('.reset')
  await p.waitForSelector('.hero:not(.moving)')
  assert.equal(await p.getAttribute('.explode','aria-pressed'),'false')
  await p.keyboard.press('ArrowLeft')
  await p.waitForSelector('.hero.moving')
  await p.keyboard.press('Escape')
  await p.waitForSelector('.hero:not(.moving)')
  assert(await p.locator('.inspect:focus').count())
}
async function studies(p,width,capture=false){
  for(const id of ['examvision-study','paddlecourt-study','rover-study','quadruped','phantom']){
    const button=p.locator('#'+id+' summary')
    await button.focus()
    await p.keyboard.press('Enter')
    await p.waitForSelector('#'+id+' .case-body')
    assert.equal(await p.locator('#'+id+' .architecture li').count(),4)
    await checkLayout(p)
    if(capture){
      await button.evaluate(el=>el.blur())
      await p.locator('#'+id+' .case-body').screenshot({path:out+id+'-'+width+'.png'})
      if(id==='examvision-study')assert(await p.evaluate(()=>
        document.querySelector('.review').getBoundingClientRect().bottom <=
        document.querySelector('.case').getBoundingClientRect().top
      ),'Sticky graphic overlaps the expanded case study')
    }
    await button.focus()
    await p.keyboard.press('Enter')
  }
}
async function home(width,height){
  const p=await pageAt(width,height)
  await p.goto('/')
  await p.waitForSelector('.arm.ready')
  await p.waitForTimeout(850)
  assert(await p.locator('.intro').isVisible())
  assert(await p.locator('.hero .btn').last().evaluate(el=>el.getBoundingClientRect().bottom<innerHeight))
  await shot(p,'hero-'+width)
  if(width===1366||width===390)await inspectArm(p,width)
  if(width===390||width===320){
    await p.locator('.menu').focus()
    await p.keyboard.press('Enter')
    assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Work')
    await p.keyboard.press('Escape')
    assert(await p.locator('.menu:focus').count())
    await p.locator('.menu').click()
    await p.locator('#nav a').first().click()
    await p.waitForTimeout(1100)
    assert.equal(new URL(p.url()).hash,'#work')
    assert(!await p.locator('nav').isVisible())
  }
  if(width===1366){
    const play=p.locator('.play')
    await play.evaluate(el=>el.focus({preventScroll:true}))
    await p.keyboard.press('Space')
    // Synchronize with a rendered pose, even on slow software WebGL.
    await p.waitForSelector('.hero.moving .play.playing')
    await p.keyboard.press('Space')
    assert.equal(await play.innerText(),'Resume motion')
    await shot(p,'motion')
    await play.click()
    await p.waitForFunction(()=>document.querySelector('.play span').textContent==='Play motion')
    await p.evaluate(()=>scrollTo({top:230,behavior:'instant'}))
    await p.waitForSelector('.hero.moving')
    await shot(p,'scroll')
    await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
    await p.waitForSelector('.hero:not(.moving)')
  }
  await jump(p,'#examvision',width===1366||width===390?3700:650)
  if(width===1366||width===390){
    await shot(p,'examvision-'+width)
    await p.locator('.replay').click()
    await p.waitForTimeout(150)
    const check=width===390?'.small-review .ev-check':'svg .ev-check'
    assert.equal(await p.locator(check).evaluate(el=>getComputedStyle(el).opacity),'0','Replay')
    await p.waitForFunction(selector=>getComputedStyle(document.querySelector(selector)).opacity==='1',check)
    await p.selectOption('#answer',{index:1})
    assert.equal(await p.inputValue('#mark'),'3')
    await p.selectOption('#mark','2')
    await p.locator('.approve').click()
    assert.match(await p.innerText('output'),/approved 2/)
    for(const i of [1,2,3,4,0]){
      await p.locator('.workflow button').nth(i).click()
      assert.equal(await p.locator('.workflow .done').count(),i)
      assert((await p.innerText('.workflow p')).length>30)
      if(i===3&&width===1366){
        await jump(p,'.workflow')
        await shot(p,'workflow')
      }
    }
    await jump(p,'#paddlecourt')
    await p.locator('.reserve').click()
    await p.waitForTimeout(1250)
    assert.match(await p.innerText('time'),/^59:/)
    await shot(p,'paddlecourt-'+width)
    await p.locator('.reserve').click()
    assert.equal(await p.innerText('time'),'60:00')
    await jump(p,'#rover')
    await p.locator('.override').focus()
    await p.keyboard.press('Enter')
    assert.match(await p.innerText('.scan p'),/Turn right/)
    await p.waitForTimeout(500)
    await shot(p,'rover-'+width)
    await p.locator('.override').click()
    assert.match(await p.innerText('.scan p'),/Turn left/)
    await jump(p,'#about')
    await shot(p,'about-'+width)
    await audit(p)
  }
  await jump(p,'#contact')
  await checkLayout(p)
  if(width===1366)await p.screenshot({path:out+'portfolio.png',fullPage:true})
  await studies(p,width,width===1366||width===390)
  await p.context().close()
  console.log('Homepage OK',width,height)
}
async function fallback(kind) {
  const p=await pageAt(390,844,{javaScriptEnabled:kind!=='noJS',reducedMotion:kind==='reduced'?'reduce':'no-preference'})
  if(kind==='modelError')await p.route('**/arm-study.glb',route=>route.fulfill({body:'Invalid model'}))
  if(kind==='saver')await p.addInitScript(()=>Object.defineProperty(navigator.connection,'saveData',{value:true}))
  if(kind==='noGL')await p.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:original.call(this,type,...args)}
  })
  await p.goto('/')
  if(kind==='manual'){
    await p.waitForSelector('.arm.ready')
    await p.emulateMedia({reducedMotion:'reduce'})
    await p.waitForSelector('canvas',{state:'detached'})
    assert(!await p.locator('canvas').count())
    await p.emulateMedia({reducedMotion:'no-preference'})
    await p.waitForSelector('.arm.ready')
    await p.locator('.motion').click()
    await p.reload()
    assert.equal(await p.locator('.motion').getAttribute('aria-pressed'),'false')
  }
  await p.waitForLoadState('networkidle')
  assert(!await p.locator('canvas').count())
  assert.equal(await p.locator('.arm img').evaluate(el=>getComputedStyle(el).opacity),'1')
  assert(!await p.locator('.play').isVisible())
  if(kind==='reduced')await shot(p,'poster')
  await jump(p,'#contact',300)
  await checkLayout(p)
  if(!['noGL','modelError'].includes(kind))assert.equal(await p.locator('.small-review .ev-check').evaluate(el=>getComputedStyle(el).opacity),'1')
  await p.context().close()
  console.log('Fallback OK',kind)
}
async function touch(){
  const p=await pageAt(390,844,{hasTouch:true,isMobile:true})
  await p.goto('/')
  await p.waitForLoadState('networkidle')
  assert.equal(await p.locator('canvas').count(),0)
  await p.tap('.play')
  await p.waitForSelector('.play.playing')
  await p.tap('.play')
  assert.equal((await p.innerText('.play')).trim(),'Resume motion')
  const model=await p.locator('.model').boundingBox()
  await p.touchscreen.tap(model.x+.4*model.width,model.y+.65*model.height)
  await p.waitForSelector('#inspector')
  assert.match(await p.innerText('.joint-info'),/pitch|yaw/)
  await p.tap('.inspect')
  await p.reload()
  await p.touchscreen.tap(model.x+.4*model.width,model.y+.65*model.height)
  await p.waitForSelector('#inspector')
  assert.match(await p.innerText('.joint-info'),/pitch|yaw/)
  await p.reload()
  await p.evaluate(()=>scrollTo({top:140,behavior:'instant'}))
  await p.waitForSelector('.arm.ready')
  await p.waitForSelector('.hero.moving')
  await p.context().close()
  console.log('Touch loading, tap and scrub OK')
}
async function docs(){
  const p=await pageAt(1366,860)
  for(const key of ['cv','resume']){
    const file='Muhammad_Saim_'+(key==='cv'?'CV':'Resume')+'.pdf'
    await p.goto('/'+key)
    await p.evaluate(()=>document.fonts.ready)
    await audit(p)
    await shot(p,key)
    await p.pdf({path:out+'print-'+key+'.pdf',preferCSSPageSize:true})
    const [download]=await Promise.all([p.waitForEvent('download'),p.locator('[download]').click()])
    assert.equal(download.suggestedFilename(),file)
    assert.deepEqual(await readFile(await download.path()),await readFile('public/'+file))
    const pdf=await p.request.get('/'+file)
    assert.equal(pdf.headers()['content-type'],'application/pdf')
    assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-')
    for(const width of [320,390,768,1366,1920]){
      await p.setViewportSize({width,height:820})
      await checkLayout(p)
    }
    assert((await p.request.get('/'+key+'.html')).ok())
    assert((await p.request.get('/'+key+'/')).ok())
  }
  for(const path of ['/robots.txt','/sitemap.xml','/social.png','/arm-poster.png','/favicon.svg','/touch-icon.png','/api/profile']){
    assert((await p.request.get(path)).ok())
  }
  for(const path of ['/portfolio-kit/PROFILE.md','/Muhammad_Saim_CV.tex','/.env']){
    assert.equal((await p.request.get(path)).status(),404)
  }
  assert(!('phone' in await (await p.request.get('/api/profile')).json()))
  await p.context().close()
  console.log('Both downloads, clean URLs, documents and private file exclusions OK')
}
async function checkLinks(){
  const p=await pageAt(1366,768,{reducedMotion:'reduce'})
  await p.goto('/')
  const external=new Set()
  for(const href of links){
    const url=new URL(href)
    if(url.protocol==='mailto:')assert.equal(href,'mailto:saimsandhu132@gmail.com')
    else if(url.origin!==baseURL)external.add(href)
    else if(url.hash)assert(await p.locator(url.hash).count(),href)
    else assert((await p.request.get(href)).ok(),href)
  }
  if(process.env.CHECK_EXTERNAL)for(const href of external){
    const response=await p.request.get(href,{timeout:25000})
    assert(response.ok(),href+' '+response.status())
    console.log(response.status(),href)
  }
  console.log(links.size,'links checked,',external.size,'external')
  await p.context().close()
}
async function crossBrowser(engine){
  if(!existsSync(engine.executablePath()))return console.log(engine.name(),'unavailable')
  browser=await engine.launch()
  for(const [width,height] of [[1366,768],[768,1024],[390,844],[320,700]]){
    const p=await pageAt(width,height)
    await p.goto('/')
    await p.waitForLoadState('networkidle')
    await p.waitForTimeout(900)
    const live=await p.locator('.arm.ready').count()
    await shot(p,engine.name()+'-'+width)
    if(live && width===1366){
      await p.click('.inspect')
      await p.click('.explode')
      await p.click('.reset')
      await p.click('.inspect')
      await p.click('.play')
      await p.click('.play')
      assert.equal((await p.innerText('.play')).trim(),'Resume motion')
    }
    if(width<740){
      await p.click('.menu')
      await p.keyboard.press('Escape')
      assert(!await p.locator('nav').isVisible())
    }
    await p.emulateMedia({reducedMotion:'reduce'})
    await studies(p,width)
    await p.click('.reserve')
    assert.equal((await p.innerText('.availability')).trim(),'Reserved')
    await p.click('.override')
    assert.match(await p.innerText('.scan p'),/Turn right/)
    await p.selectOption('#answer',{index:1})
    await p.click('.approve')
    assert.match(await p.innerText('output'),/approved 3/)
    for(const path of ['/cv','/resume']){
      await p.goto(path)
      await checkLayout(p)
    }
    console.log(engine.name(),browser.version(),width,live?'WebGL':'poster','OK')
    await p.context().close()
  }
  await browser.close()
}
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server failed')})])
  await mkdir(out,{recursive:true})
  browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  await touch()
  await docs()
  for(const size of [[1366,768],[390,844],[320,700],[768,1024],[1920,1080]])await home(...size)
  for(const mode of ['reduced','saver','manual','noGL','modelError','noJS'])await fallback(mode)
  await checkLinks()
  await browser.close()
  for(const engine of [firefox,webkit])await crossBrowser(engine)
  assert.deepEqual(failures,[])
  console.log('All checks passed. No console errors or failed requests.')
}finally{
  if(failures.length)console.error(failures)
  await browser?.close()
  server.kill()
}

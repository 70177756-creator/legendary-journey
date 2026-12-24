const $ = selector => document.querySelector(selector)
const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const toggle = $('.motion')
const motionLabel = $('.motion span')
const arm = $('.arm')
let manualOff = false
let active
try { manualOff = localStorage.getItem('motion') === 'off' } catch {}
function updateMotion() {
  const limited = reduced.matches || navigator.connection?.saveData
  const enabled = !manualOff && !limited
  root.classList.toggle('motion-on',enabled)
  toggle.hidden = !!limited
  toggle.setAttribute('aria-pressed',String(enabled))
  motionLabel.textContent = enabled?'Turn animations off':'Turn animations on'
  toggle.querySelector('b').textContent=enabled?'Motion on':'Motion off'
  if(!arm) return
  active?.abort()
  if(!enabled) return
  const controller = new AbortController()
  active = controller
  const {signal}=controller
  const play=$('.play')
  const label=play.querySelector('span')
  const inspect=$('.inspect')
  let loading=false, requested=null, firstPointer, pendingGesture, interact
  const cancel=()=>{
    play.hidden=true
    inspect.hidden=true
    inspect.disabled=false
    inspect.querySelector('span').textContent='Inspect'
    play.disabled=false
    label.textContent='Play motion'
  }
  signal.addEventListener('abort',cancel,{once:true})
  async function load(){
    if(signal.aborted || loading)return
    loading=true
    try {
      const {mount} = await import('/arm.js')
      if(signal.aborted)return
      interact=await mount(arm,signal,()=>controller.abort())
      if(signal.aborted)return
      play.removeEventListener('click',requestPlay)
      inspect.removeEventListener('click',requestPlay)
      play.disabled=false
      inspect.disabled=false
      inspect.querySelector('span').textContent='Inspect'
      label.textContent='Play motion'
      if(requested)requested.click()
      else if(pendingGesture)interact(...pendingGesture)
    } catch { controller.abort() }
  }
  function requestPlay(event){
    requested=event.currentTarget
    requested.querySelector('span').textContent='Loading…'
    requested.disabled=true
    load()
  }
  // On touch devices, leave the poster in place until the visitor interacts.
  if(matchMedia('(pointer: coarse)').matches){
    play.hidden=false
    inspect.hidden=false
    inspect.addEventListener('click',requestPlay,{signal})
    play.addEventListener('click',requestPlay,{signal})
    window.addEventListener('scroll',load,{passive:true,once:true,signal})
    // A first tap may finish before the GLB arrives. Preserve that gesture only
    // when the browser hasn't claimed it for vertical scrolling or pinch zoom.
    const model=arm.closest('.model')
    model.addEventListener('pointerdown',event=>{
      if(interact || inspect.contains(event.target) || !event.isPrimary)return
      firstPointer=event
      load()
    },{signal})
    model.addEventListener('pointercancel',()=>{firstPointer=null},{signal})
    model.addEventListener('pointerup',event=>{
      if(event.pointerId!==firstPointer?.pointerId)return
      const dx=event.clientX-firstPointer.clientX
      firstPointer=null
      if(interact)interact(event,dx)
      else pendingGesture=[event,dx]
    },{signal})
    window.addEventListener('scroll',()=>{pendingGesture=null},{passive:true,signal})
  }else{
    requestAnimationFrame(()=>requestAnimationFrame(load))
  }
}
toggle.addEventListener('click',()=>{
  manualOff=!manualOff
  try {localStorage.setItem('motion',manualOff?'off':'on')} catch {}
  updateMotion()
})
reduced.addEventListener('change', updateMotion)
navigator.connection?.addEventListener('change',updateMotion)
window.addEventListener('pagehide',()=>active?.abort())
window.addEventListener('pageshow',e=>{if(e.persisted) updateMotion()})
updateMotion()

const menu=$('.menu')
const nav=$('#nav')
root.classList.add('js')
menu.hidden=false
function openMenu(open){
  menu.setAttribute('aria-expanded',String(open))
  nav.classList.toggle('open',open)
  if(open)nav.querySelector('a').focus()
}
menu.onclick=()=>openMenu(!nav.classList.contains('open'))
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('open')){
    openMenu(false)
    menu.focus()
  }
})
document.addEventListener('click',event=>{
  if(!menu.contains(event.target))openMenu(false)
})
document.addEventListener('focusin',event=>{
  if(!nav.contains(event.target)&&event.target!==menu)openMenu(false)
})
if($('.print')){
  $('.print').hidden=false
  $('.print').onclick=()=>window.print()
}
if(arm)setupWork()

function setupWork(){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const node=entry.target
      node.classList.toggle('visible',entry.isIntersecting)
      if(entry.isIntersecting)node.classList.add('seen')
    }
  })
  document.querySelectorAll('.animate,.reveal').forEach(node=>observer.observe(node))
  const replay=$('.replay')
  replay.hidden=false
  replay.onclick=()=>{
    const body=$('.review-body')
    body.getAnimations({subtree:true}).forEach(animation=>{animation.currentTime=0})
  }

  const steps=[...document.querySelectorAll('.workflow button')]
  const explanation=$('.workflow p')
  function showStep(index){
    steps.forEach((button,i)=>{
      const done=i<index
      button.setAttribute('aria-pressed',String(i===index))
      button.classList.toggle('done',done)
      button.querySelector('i').textContent=done?'✓':i+1
      button.querySelector('small').textContent=done?'Complete':i===index?'Current':'Pending'
    })
    explanation.textContent=steps[index].nextElementSibling.lastChild.textContent
    $('.workflow').style.setProperty('--progress',index*25+'%')
  }
  steps.forEach((button,i)=>{
    button.hidden=false
    button.nextElementSibling.hidden=true
    button.onclick=()=>showStep(i)
  })
  explanation.hidden=false
  explanation.setAttribute('aria-live','polite')
  showStep(0)

  const answer=$('#answer'), mark=$('#mark'), outcome=$('.demo output')
  $('.demo').hidden=false
  answer.onchange=()=>{
    const [score,reason]=[[2,'Missing formula.'],[3,'Formula, speed and units are correct.'],[1,'Missing formula and units.']][answer.selectedIndex]
    mark.value=String(score)
    $('.suggestion').textContent=`Suggested ${score}/3 · ${reason}`
    outcome.textContent=''
  }
  mark.onchange=()=>{outcome.textContent=''}
  $('.approve').onclick=()=>{outcome.textContent=`Teacher approved ${mark.value} of 3 marks.`}
  answer.onchange()

  const reserve=$('.reserve')
  const booking=$('.booking')
  let timer, end
  function tick(){
    const left=Math.max(0,Math.ceil((end-Date.now())/1000))
    $('.booking time').textContent=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':')
    if(!left)setBooking(false)
  }
  function setBooking(booked){
    clearInterval(timer)
    booking.classList.toggle('reserved',booked)
    $('.availability').textContent=booked?'Reserved':'Available'
    reserve.textContent=booked?'Reset sample':'Reserve slot'
    if(booked){
      end=Date.now()+3600000
      timer=setInterval(tick,1000)
    }else $('.booking time').textContent='60:00'
  }
  reserve.hidden=false
  reserve.onclick=()=>setBooking(!booking.classList.contains('reserved'))

  const override=$('.override')
  override.hidden=false
  override.onclick=()=>{
    const manual=$('.scan').classList.toggle('manual')
    override.setAttribute('aria-pressed',String(manual))
    $('.scan p').textContent=manual?'Keyboard override · Turn right':'Autonomous command · Turn left'
  }
  function expandProject(){
    const target=document.getElementById(location.hash.slice(1))
    if(target?.matches('.index details, details.case'))target.open=true
  }
  expandProject()
  window.addEventListener('hashchange',expandProject)
}

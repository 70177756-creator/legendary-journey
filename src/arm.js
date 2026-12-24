import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { inspection } from './inspection.js'

export async function mount(holder, signal, fallback) {
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context) throw Error('WebGL unavailable')
  const response=await fetch('/arm-study.glb',{signal})
  if(!response.ok) throw Error('Model unavailable')
  const model=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'/')
  const clip=THREE.AnimationClip.findByName(model.animations,'Joint study')
  if(signal.aborted) return
  if(!clip) throw Error('Animation unavailable')
  const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene=new THREE.Scene()
  const camera=new THREE.OrthographicCamera(-2.1,2.1,2.1,-2.1,.1,40)
  const pmrem=new THREE.PMREMGenerator(renderer)
  const room=new RoomEnvironment()
  const environment=pmrem.fromScene(room,.04)
  room.dispose()
  pmrem.dispose()
  scene.environment=environment.texture
  scene.environmentIntensity=.8
  scene.add(model.scene)
  function light(color,power,x,y,z) {
    const source=new THREE.DirectionalLight(color,power)
    source.position.set(x,y,z)
    scene.add(source)
  }
  light(0xfffaff,2.25,4,6,4)
  light(0xa6caff,1.7,-5,2,4)
  light(0x377bff,4,-2,3,-4)
  renderer.toneMapping=THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.04
  const mixer=new THREE.AnimationMixer(model.scene)
  const action=mixer.clipAction(clip)
  action.setLoop(THREE.LoopOnce,1)
  action.clampWhenFinished=true
  action.play()

  const hero=holder.closest('.hero')
  const play=hero.querySelector('.play')
  const label=play.querySelector('span')
  let visible=true, mode='scroll', start=0, progress=0, frame=0, size=0
  const inspector=inspection(hero,model.scene,camera,signal,schedule)
  function setMode(next){
    mode=next
    play.classList.toggle('playing',mode==='play')
    label.textContent=mode==='play'?'Pause motion':mode==='paused'?'Resume motion':'Play motion'
  }
  function draw(now){
    frame=0
    if(!visible||document.hidden||signal.aborted) return
    const width=holder.clientWidth
    if(!width)return
    if(inspector.opened() && mode==='play')setMode('paused')
    if(width!==size){
      renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
      renderer.setSize(width,width,false)
      size=width
    }
    if(mode==='scroll'){
      const rect=hero.getBoundingClientRect()
      progress=THREE.MathUtils.clamp((hero.offsetTop-rect.top)/rect.height,0,1)
    }else if(mode==='play'){
      progress=THREE.MathUtils.clamp((now-start)/4000,0,1)
      if(progress>=1) setMode('ended')
      else schedule()
    }
    // A clamped LoopOnce action pauses at the last key. Re-enable it for reverse scrubbing.
    action.paused=false
    mixer.setTime(1/24+4*progress)
    const {turn,focus,custom}=inspector.update(now)
    const angle=turn+THREE.MathUtils.degToRad(10)*Math.sin(Math.PI*progress)
    camera.position.set(4.75*Math.cos(angle)+8*Math.sin(angle),3.09,8*Math.cos(angle)-4.75*Math.sin(angle)).add(focus)
    camera.lookAt(focus)
    renderer.render(scene,camera)
    holder.classList.add('ready')
    hero.classList.toggle('moving',custom || (progress>.005 && progress<.995))
    play.hidden=inspector.opened()
  }
  function schedule(){
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(draw)
  }
  function visibility(){
    if(!visible||document.hidden){
      if(mode==='play') setMode('paused')
      cancelAnimationFrame(frame)
      frame=0
    }else schedule()
  }
  play.addEventListener('click',()=>{
    if(mode==='play') setMode('paused')
    else {
      start=performance.now()-(mode==='paused'?progress*4000:0)
      setMode('play')
      schedule()
    }
  },{signal})
  window.addEventListener('scroll',()=>{
    if(mode!=='scroll')setMode('scroll')
    schedule()
  },{passive:true,signal})
  document.addEventListener('visibilitychange',visibility,{signal})
  const views=new IntersectionObserver(([item])=>{visible=item.isIntersecting;visibility()})
  const sizes=new ResizeObserver(schedule)
  views.observe(holder)
  sizes.observe(holder)
  canvas.setAttribute('aria-hidden','true')
  canvas.addEventListener('webglcontextlost',fallback,{signal})
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame)
    views.disconnect()
    sizes.disconnect()
    setMode('scroll')
    play.hidden=true
    hero.classList.remove('moving')
    holder.classList.remove('ready')
    canvas.remove()
    mixer.stopAllAction()
    mixer.uncacheRoot(model.scene)
    model.scene.traverse(node=>{
      if(node.isMesh){
        node.geometry.dispose()
        node.material.dispose()
      }
    })
    environment.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  },{once:true})
  holder.append(canvas)
  draw(performance.now())
  return inspector.firstGesture
}

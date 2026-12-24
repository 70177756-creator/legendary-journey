import {Box3, MathUtils, Raycaster, Vector2, Vector3} from 'three'

const descriptions = [
  'Base yaw · Turns the whole arm left or right.',
  'Shoulder pitch · Raises or lowers the upper arm.',
  'Elbow pitch · Bends the forearm relative to the upper arm.'
]
const hint = 'Drag sideways or use ← → to rotate. Select a joint to inspect.'
export function inspection(hero, root, camera, signal, schedule) {
  const find = selector => hero.querySelector(selector)
  const model=find('.model'), inspect=find('.inspect'), panel=find('#inspector')
  const explode=find('.explode'), preview=find('.preview-joint')
  const joints=[...panel.querySelectorAll('.joint')]
  const ray=new Raycaster(), point=new Vector2(), focus=new Vector3()
  const names=['Base_yaw','Shoulder_pitch','Elbow_pitch','Fixed_tool']
  const parts=names.map(name=>root.getObjectByName(name))
  const complete=parts.every((node,i)=>node && (i===0 || node.parent===parts[i-1]))
  explode.hidden=!complete
  const origins=parts.map(part=>part?.position.clone())
  const meshes=[], highlighted=new Map()
  root.traverse(mesh=>{
    if(!mesh.isMesh)return
    const index=Math.max(0,Math.min(2,parts.indexOf(mesh.parent)))
    meshes.push(mesh)
    // Keep the shared GLB materials untouched. Only tint the rotating housings.
    const housing=mesh.parent===parts[index] && (index===0 || mesh.position.y<.31)
    if(housing || (index===0 && mesh.material.name==='Cobalt')){
      const tint=mesh.material.clone()
      tint.emissive.set(0x247aff)
      tint.emissiveIntensity=.85
      highlighted.set(mesh,{index,original:mesh.material,tint})
    }
  })
  let selected=-1, hover=-1, active=-1, drag=null
  let turn=0, target=0, spread=0, opened=false, separated=false, last=0
  function highlight(){
    const index=hover<0?selected:hover
    if(index===active)return
    active=index
    for(const [mesh,entry] of highlighted){
      mesh.material=entry.index===index?entry.tint:entry.original
    }
    joints.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)))
    const description=descriptions[index]||hint
    find('.joint-info').textContent=description
    preview.textContent=description
    preview.hidden=index<0||opened
    find('.caption').hidden=opened||!preview.hidden
    schedule()
  }
  function choose(index){
    selected=index
    hover=-1
    active=-2
    highlight()
  }
  function split(value){
    separated=value
    explode.setAttribute('aria-pressed',String(value))
    explode.textContent=value?'Assemble':'Explode'
    schedule()
  }
  function reset(){
    target=0
    split(false)
    choose(-1)
  }
  function open(state){
    if(state===opened)return
    opened=state
    panel.hidden=!state
    find('.play').hidden=state
    inspect.setAttribute('aria-expanded',String(state))
    inspect.querySelector('span').textContent=state?'Close':'Inspect'
    if(!state)reset()
    else choose(-1)
  }
  inspect.hidden=false
  inspect.addEventListener('click',()=>open(!opened),{signal})
  find('.reset').addEventListener('click',reset,{signal})
  explode.addEventListener('click',()=>split(!separated),{signal})
  joints.forEach((button,i)=>button.addEventListener('click',()=>choose(selected===i?-1:i),{signal}))
  hero.querySelector('figure').addEventListener('keydown',event=>{
    if(!opened)return
    if(event.key==='Escape'){
      open(false)
      inspect.focus({preventScroll:true})
    }else if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault()
      target+=event.key==='ArrowLeft'?-.3:.3
      schedule()
    }
  },{signal})
  function pick(event){
    const r=find('canvas').getBoundingClientRect()
    point.set((event.clientX-r.left)*2/r.width-1,1-(event.clientY-r.top)*2/r.height)
    ray.setFromCamera(point,camera)
    const hit=ray.intersectObjects(meshes,false)[0]?.object
    return hit?MathUtils.clamp(parts.indexOf(hit.parent),0,2):-1
  }
  model.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||inspect.contains(event.target))return
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,start:target,moved:false}
    model.setPointerCapture(event.pointerId)
  },{signal})
  model.addEventListener('pointermove',event=>{
    if(drag?.id===event.pointerId){
      const dx=event.clientX-drag.x
      if(!drag.moved && Math.abs(dx)<6)return
      drag.moved=true
      open(true)
      target=drag.start+dx/model.clientWidth*Math.PI*2
      schedule()
    }else if(event.pointerType==='mouse' && !inspect.contains(event.target)){
      hover=pick(event)
      highlight()
    }
  },{signal})
  model.addEventListener('pointerleave',()=>{hover=-1;highlight()},{signal})
  model.addEventListener('pointercancel',()=>{drag=null},{signal})
  model.addEventListener('pointerup',event=>{
    if(drag?.id!==event.pointerId)return
    if(!drag.moved && Math.abs(event.clientY-drag.y)<8){
      const hit=pick(event)
      if(hit>=0){open(true);choose(hit)}
    }
    drag=null
  },{signal})
  signal.addEventListener('abort',()=>{
    open(false)
    preview.hidden=true
    find('.caption').hidden=false
    inspect.hidden=true
    for(const [mesh,{original,tint}] of highlighted){
      mesh.material=original
      tint.dispose()
    }
  },{once:true})
  // Only local translations change during inspection. The mixer still owns rotations.
  const box=new Box3(), center=new Vector3(), base=new Vector3(-.15,1.36,0)
  function update(now){
    const t=1-Math.exp(-Math.min(48,Math.max(1,now-last))/70)
    last=now
    const goal=Number(separated)
    turn=Math.abs(turn-target)<.001?target:MathUtils.lerp(turn,target,t)
    spread=Math.abs(spread-goal)<.001?goal:MathUtils.lerp(spread,goal,t)
    if(turn!==target||spread!==goal)schedule()
    if(complete)parts.forEach((node,i)=>{
      node.position.copy(origins[i])
      node.position.y+=[.26,.42,.56,.32][i]*spread
    })
    const amount=Math.min(1,Math.abs(turn)*1.8+spread)
    focus.copy(base)
    if(amount)focus.lerp(box.setFromObject(root).getCenter(center),amount)
    camera.zoom=1/(1+.14*amount+.32*spread)
    camera.updateProjectionMatrix()
    return {focus,turn,custom:amount>0}
  }
  function firstGesture(event,dx){
    if(Math.abs(dx)<6){
      const index=pick(event)
      if(index>=0){open(true);choose(index)}
    }else{
      open(true)
      target=dx/model.clientWidth*Math.PI*2
      schedule()
    }
  }
  return {update,opened:()=>opened,firstGesture}
}

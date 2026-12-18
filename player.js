const $=s=>document.querySelector(s)
const stage=$('#stage'),dot=$('#point'),drawing=$('#drawing'),send=$('#send'),links=$('#links')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const duration=62000
let timer=0,playing=false,previousTime=0,position=0,lastText='',lastPaint='',request=0,segment=-1
const maxScroll=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight)
const progress=()=>clamp(scrollY/maxScroll())*100
const nearest=p=>stops.reduce((a,b)=>Math.abs(a-p)<Math.abs(b-p)?a:b)
const pulse=$('#pulse')
let sample=null,pausedAt=null,pulseAnimation=null
let stretch=0,velocity=0,angle=0,springFrame=0,springTime=0

// Die Feder verändert nur die Form. Der Mittelpunkt bleibt auf der Bahn.
function spring(time){
 const elapsed=Math.min(50,time-springTime)
 springTime=time
 const target=time-sample.time<45?sample.stretch:0
 // Kleine Zeitschritte halten die Feder auch bei langsamen Frames stabil.
 for(let ms=elapsed;ms>0;ms-=8){
  const dt=Math.min(8,ms)/1000
  velocity+=(1600*(target-stretch)-32*velocity)*dt
  stretch+=velocity*dt
 }
 const scale=1+stretch
 dot.style.transform='rotate('+angle+'rad) scale('+scale+','+1/scale+')'
 if(target||Math.abs(stretch)>.001||Math.abs(velocity)>.02){
  springFrame=requestAnimationFrame(spring)
 }else{
  springFrame=0
  dot.style.transform=''
  dot.classList.add('idle')
 }
}
function resetMotion(){
 cancelAnimationFrame(springFrame)
 springFrame=stretch=velocity=0
 sample=null
 pulseAnimation?.cancel()
 dot.style.transform=''
 dot.classList.remove('idle')
}
function movePoint(point,time,q,w,h){
 if(point.landed){
  if(sample)resetMotion()
  return
 }
 if(reduced.matches||pausedAt!==null)return
 if(sample&&(sample.w!==w||sample.h!==h||Math.abs(q-sample.q)>6))resetMotion()
 const {x,y,modelY}=point
 const offset=modelY===undefined?null:y-modelY
 if(offset===null)pulseAnimation?.cancel()
 let speed=0
 if(sample){
  const dx=x-sample.x,dy=y-sample.y
  speed=Math.hypot(dx,dy)/Math.max(8,Math.min(50,time-sample.time))
  if(speed>.025)angle=Math.atan2(dy,dx)
  // Beim Überqueren der Mitte in beiden Richtungen genau einmal auslösen.
  if(offset!==null&&sample.offset!==null&&sample.offset!==0&&sample.offset*offset<=0){
   pulse.setAttribute('cx',x)
   pulse.setAttribute('cy',modelY)
   pulseAnimation?.cancel()
   pulseAnimation=pulse.animate([
    {transform:'scale(1)',opacity:.78},
    {transform:'scale(1.85)',opacity:0}
   ],{duration:380,easing:'ease-out'})
  }
 }
 sample={x,y,offset,time,q,w,h,stretch:.22*clamp((speed-.025)/.65)}
 if(!springFrame){
  if(!sample.stretch){dot.classList.add('idle');return}
  dot.classList.remove('idle')
  springTime=time
  springFrame=requestAnimationFrame(spring)
 }
}

let displayed=progress(),lastFrame=0,stepMotion=null
function paint(time=performance.now()){
 request=0
 const target=progress()
 if(target!==pausedAt)pausedAt=null
 // Kurzes, zeitbasiertes Nachlaufen für Mausrad und Touch. Große Sprünge direkt anzeigen.
 const dt=lastFrame?Math.min(50,time-lastFrame):16
 lastFrame=time
 if(playing||reduced.matches||stepMotion?.target!==target)stepMotion=null
 if(stepMotion){
  displayed=lerp(stepMotion.from,target,accelerate((time-stepMotion.start)/390))
 }else if(playing||reduced.matches||Math.abs(target-displayed)>6)displayed=target
 else displayed=lerp(displayed,target,1-Math.exp(-dt/42))
 if(Math.abs(target-displayed)<.002){displayed=target;stepMotion=null}
 else invalidate()
 const p=displayed,i=chapters.reduce((n,[v],j)=>p>=v?j:n,0)
 const w=stage.clientWidth,h=stage.clientHeight
 const q=reduced.matches?nearest(p):(playing?position:p)
 const key=[w,h,q].join(':')
 if(key!==lastPaint){
  lastPaint=key
  const scene=story(q,w/h<1.12)
  const {W,H,point}=scene,scale=Math.min(w/W,h/H)
  $('#screen').setAttribute('viewBox','0 0 '+W+' '+H)
  $('#crop').setAttribute('width',W);$('#crop').setAttribute('height',H)
  drawing.innerHTML=scene.svg
  dot.setAttribute('cx',point.x);dot.setAttribute('cy',point.y);dot.setAttribute('r',point.r)
  movePoint(point,time,q,w,h)
  function place(el,attr){
   el.hidden=!attr||attr.opacity<=0
   if(el.hidden)return
   el.style.left=(w/2+(attr.x-W/2)*scale)+'px'
   el.style.top=(h/2+(attr.y-H/2)*scale)+'px'
   el.style.opacity=attr.opacity
   if(attr.d)el.style.width=el.style.height=Math.max(40,scale*attr.d)+'px'
  }
  place(send,scene.send);place(links,scene.links)
  if(!links.hidden)scene.links.reveal.forEach((amount,i)=>{
   const link=links.children[i]
   // Unsichtbare Links behalten ihren Platz, sind aber nicht fokussierbar.
   link.style.visibility=amount?'visible':'hidden'
   link.style.opacity=amount
   link.style.transform='translateY('+12*scale*(1-amount)+'px)'
  })
 }
 let index=Math.floor((p-23)/4)
 const label=p>=23&&p<59?groups[Math.floor(index/3)]+' · '+(index%3+1)+'/3':chapters[i][2]
 if(lastText!==label){
  lastText=label
  $('#label').textContent=label
  $('#reading').textContent=p>=23&&p<59?records[index].join('. '):i===9?reply.join(' '):i===7?ethics.join(' '):chapters[i][2]
 }
 if(segment!==i){
  segment=i
  buttons.forEach((b,j)=>b.setAttribute('aria-current',i===j?'step':'false'))
 }
 $('#skip').textContent=p<99.95?'Zur Antwort ↓':'Zum Anfang ↑'
 $('#prev').disabled=p<.05
 $('#next').disabled=p>99.95
 if(!playing)$('#play').textContent=p>99.95?'↻ Neustart':p<.1?'▷ Abspielen':'▷ Weiter'
 buttons.forEach((b,j)=>{
  let start=chapters[j][0],finish=chapters[j+1]?.[0]??100
  b.style.setProperty('--progress',clamp((p-start)/(finish-start))*100+'%')
 })
}
function invalidate(){if(!request)request=requestAnimationFrame(paint)}
function pause(){
 if(!playing)return
 playing=false
 pausedAt=progress()
 resetMotion()
 cancelAnimationFrame(timer)
 $('#play').setAttribute('aria-pressed','false')
 invalidate()
}
function run(time){
 if(!playing)return
 if(previousTime)position+=Math.min(100,time-previousTime)*100/duration
 previousTime=time
 position=Math.min(position,100)
 scrollTo(0,maxScroll()*position/100)
 invalidate()
 if(position>=100)pause()
 else timer=requestAnimationFrame(run)
}
function start(){
 if(playing)return
 position=progress()>=99.95?0:progress()
 pausedAt=null
 previousTime=0;playing=true
 $('#play').textContent='Ⅱ Pause'
 $('#play').setAttribute('aria-pressed','true')
 timer=requestAnimationFrame(run)
}
function go(p){
 pause()
 scrollTo(0,Math.round(maxScroll()*p/100))
 const target=progress()
 if(p===100)displayed=target
 stepMotion=p!==100&&Math.abs(target-displayed)<=6?{from:displayed,target,start:performance.now()}:null
 invalidate()
}
function step(dir){
 const p=progress()
 go(dir>0?stops.find(x=>x>p+.1)??100:stops.slice().reverse().find(x=>x<p-.1)??0)
}
// Die Vorschau wiederholt den zugänglichen Namen des Buttons nur visuell.
const preview=$('#preview')
let previewButton=null
function positionPreview(){
 if(!previewButton)return
 const center=previewButton.offsetLeft+previewButton.offsetWidth/2
 const width=preview.offsetWidth
 const left=Math.max(0,Math.min(center-width/2,preview.parentElement.clientWidth-width))
 preview.style.left=left+'px'
 preview.style.setProperty('--tip',(center-left)+'px')
}
function hidePreview(){
 previewButton?.classList.remove('previewing')
 previewButton=null
 preview.hidden=true
}
function showPreview(button){
 previewButton?.classList.remove('previewing')
 previewButton=button
 button.classList.add('previewing')
 preview.textContent=button.getAttribute('aria-label')
 preview.hidden=false
 positionPreview()
}
new ResizeObserver(positionPreview).observe(preview.parentElement)
const buttons=chapters.map(([a,v,name],i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label',name)
 b.onpointerenter=e=>{if(e.pointerType==='mouse')showPreview(b)}
 b.onfocus=()=>{if(b.matches(':focus-visible'))showPreview(b)}
 b.onpointerleave=b.onblur=()=>{if(previewButton===b)hidePreview()}
 b.onpointerdown=e=>{if(e.pointerType==='touch')hidePreview()}
 b.style.flex=(chapters[i+1]?.[0]??100)-a
 b.onclick=()=>go(v)
 $('nav').append(b)
 return b
})
$('#home').onclick=()=>go(0)
$('#skip').onclick=()=>go(progress()<99.95?100:0)
$('#prev').onclick=()=>step(-1)
$('#next').onclick=()=>step(1)
$('#play').onclick=()=>playing?pause():start()
send.onclick=()=>{start();$('#play').focus({preventScroll:true})}
for(let event of ['wheel','touchstart','pointerdown']){
 addEventListener(event,e=>{if(!e.target.closest?.('#play')||event==='wheel')pause()},{passive:true})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'&&previewButton){hidePreview();return}
 if(e.key===' '&&!e.target.closest('button,a')){
  e.preventDefault();playing?pause():start();return
 }
 if(e.key==='Enter'&&progress()<.1&&!e.target.closest('button,a')){start();return}
 if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();step(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);return
 }
 if(e.key==='End'){e.preventDefault();go(100);return}
 if(['Escape','Home','PageUp','PageDown'].includes(e.key))pause()
})
addEventListener('scroll',invalidate,{passive:true})
addEventListener('resize',invalidate)
reduced.addEventListener('change',()=>{resetMotion();lastPaint='';invalidate()})
paint()

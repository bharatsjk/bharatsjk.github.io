const $=selector=>document.querySelector(selector)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const menu=$('dialog')
$('.shortcut').onclick=()=>menu.showModal()
menu.querySelector('button').onclick=()=>menu.close()
menu.onclick=e=>{if(e.target.closest('a')||e.target===menu)menu.close()}
addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault()
  menu.open?menu.close():menu.showModal()
 }
})
const sections=[...document.querySelectorAll('main[id],section[id]')]
function updateNav(){
 if(document.body.classList.contains("career")){document.body.classList.toggle("scrolled",scrollY>64);return}
 document.body.classList.toggle('scrolled',scrollY>64)
 const visible=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.45)
 const current=visible.find(el=>location.hash==="#"+el.id&&el.getBoundingClientRect().bottom>90) || (innerHeight+scrollY>=document.documentElement.scrollHeight-2 ? $("#about") : visible.pop())
 const active=current?.id==="home"?"work":current?.id
 document.querySelectorAll('nav a').forEach(a=>{
  if(active&&a.hash==="#"+active)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 })
}
addEventListener('scroll',updateNav,{passive:true})
addEventListener("hashchange",updateNav)
updateNav()
if($('.meta time')){
 const format=new Intl.DateTimeFormat('en-US',{timeZone:'America/Detroit',hour:'numeric',minute:'2-digit',timeZoneName:'short'})
 const tick=()=>$('.meta time').textContent=format.format(Date.now())
 tick();setInterval(tick,15000)
}
const wave=$('canvas')
if(wave){
 const ctx=wave.getContext('2d')
 let phase=0,px=.72,py=.42,x=px,y=py,playing=!reduced.matches,last=0,visible=true,frame
 function paint(){
  const w=wave.width,h=wave.height,small=w<h
  ctx.clearRect(0,0,w,h)
  const glow=ctx.createRadialGradient(w*x,h*y,0,w*x,h*y,w*.49)
  glow.addColorStop(0,'#aa432839');glow.addColorStop(1,'#9d3f1b00')
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
  ctx.save();ctx.globalCompositeOperation='lighter'
  ctx.lineWidth=Math.max(.65,w/2200)
  for(let j=0;j<210;j++){
   const t=j/210,p=phase+t*.9
   const grad=ctx.createLinearGradient(w*.28,0,w,0)
   grad.addColorStop(0,'#82331a00');grad.addColorStop(.3,'#aa401824')
   grad.addColorStop(.64,'#ff8c463e');grad.addColorStop(.81,'#ffd29a6b');grad.addColorStop(1,'#f24d203a')
   ctx.strokeStyle=grad;ctx.beginPath()
   const a=(small?.15:.36)+.065*Math.sin(p)+(y-.4)*.18
   ctx.moveTo(w*.24,h*(.84-t*.56))
   ctx.bezierCurveTo(w*(.64+(x-.72)*.05),h*(1.05-t*.28),w*(.67+t*.18),h*(a-.61+t*.83),w*1.1,h*(a+.25-t*.46+.09*Math.cos(t*4+phase)))
   ctx.stroke()
  }
  ctx.restore()
  const shade=ctx.createLinearGradient(0,0,w,0)
  shade.addColorStop(0,'#100f0e');shade.addColorStop(.39,'#100f0ee0');shade.addColorStop(.74,'#100f0e00')
  ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
 }
 function loop(now){
  if(now-last>=42){phase+=Math.min(now-last,100)*.00033;last=now;x+=(px-x)*.09;y+=(py-y)*.09;paint()}
  frame=requestAnimationFrame(loop)
 }
 function sync(){
  cancelAnimationFrame(frame)
  $('#motion').textContent=playing?'Pause motion Ⅱ':'Play motion ▷'
  if(visible&&playing)frame=requestAnimationFrame(loop)
 }
 $('#motion').onclick=()=>{playing=!playing;sync()}
 reduced.onchange=()=>{playing=!reduced.matches;sync()}
 new ResizeObserver(()=>{const ratio=Math.min(devicePixelRatio,1.6);wave.width=wave.clientWidth*ratio;wave.height=wave.clientHeight*ratio;paint()}).observe(wave)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(wave)
 $('.hero').onpointermove=e=>{px=e.clientX/innerWidth;py=e.clientY/innerHeight}
 $('.hero').onpointerleave=()=>{px=.72;py=.42}
 $('.brand').ondblclick=e=>{e.preventDefault();phase+=3;paint()}
 sync()
}
const stage=$('.stage')
if(stage && $("#light")){
 const scenes={amber:['none','#ad553f85'],glacier:['hue-rotate(192deg) saturate(.72)','#397e9990'],noir:['grayscale(1) contrast(1.18)','#736d6685']}
 let selected='amber'
 function demo(){
  const [filter,glow]=scenes[selected]
  $('.sample').style.filter='brightness('+$('#light').value+'%) '+(filter==='none'?'':filter)
  $('.feature').style.setProperty('--glow',glow)
  $('#level').textContent=$('#light').value+'%'
  document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.look===selected)))
 }
 document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>{selected=b.dataset.look;demo()})
 $('#light').oninput=demo;demo()
 stage.onpointermove=e=>{
  if(reduced.matches||e.pointerType!=='mouse')return
  const rect=stage.getBoundingClientRect()
  stage.style.setProperty('--ry',((e.clientX-rect.left)/rect.width-.5)*6+'deg')
  stage.style.setProperty('--rx',(.5-(e.clientY-rect.top)/rect.height)*5+'deg')
 }
 stage.onpointerleave=()=>{stage.style.removeProperty('--ry');stage.style.removeProperty('--rx')}
}
if($("#shot")){
const notes={
 playback:['Drift playback editor with a sunset sample and loop controls','Editor preview with sample artwork. Select the image to enlarge.'],
 color:['Drift color controls and a warm mountain illustration','Color editor with sample artwork. Select the image to enlarge.'],
 collections:['Drift 1.0 library with folders, favorites and playlist controls','Collections in Drift 1.0. Select the image to enlarge.']
}
const buttons=document.querySelectorAll('.tabs button')
buttons.forEach(b=>b.onclick=()=>{
 const name=b.dataset.shot, url='assets/'+name+'.png'
 const img=document.querySelector('#shot')
 img.src=url;img.alt=notes[name][0]
 document.querySelector('#full').href=url
 document.querySelector('#caption').textContent=notes[name][1]
 buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)))
})
 if(location.protocol==='https:'){
  fetch('https://api.github.com/repos/bharatsjk/Drift/releases',{credentials:'omit'}).then(r=>r.ok?r.json():[]).then(releases=>{
   const zip=releases.flatMap(r=>r.assets).find(a=>a.name===$('.cta').getAttribute('href').split('/').pop())
   if(zip)$('#count').textContent=zip.download_count.toLocaleString()+(zip.download_count===1?' Drift 1.0 download on GitHub':' Drift 1.0 downloads on GitHub')
  }).catch(()=>{})
 }
}
if($('#scene')){
 $('#scene').onclick=()=>{
  const aurora=$('.sample').classList.toggle('aurora')
  $('.stage img').alt='Drift color editor with '+(aurora?'an aurora':'a sunset')+' sample'
  $('#scene').textContent=aurora?'Show sunset ↻':'Show aurora ↻'
 }
 $('#scene').textContent='Show aurora ↻'
 if(location.protocol==='https:'){
  fetch('https://api.github.com/repos/bharatsjk/Drift/commits?author=bharatsjk&per_page=3',{credentials:'omit'})
   .then(r=>r.ok?r.json():[]).then(commits=>{
    if(!commits.length)return
    const box=$('#activity')
    const heading=document.createElement('span')
    heading.className='label';heading.textContent='Recent Drift commits';box.append(heading)
    for(const entry of commits){
     const link=document.createElement('a')
     link.href='https://github.com/bharatsjk/Drift/commit/'+entry.sha
     link.textContent=entry.commit.message.split('\n')[0].slice(0,96)+' ↗'
     box.append(link)
    }
   }).catch(()=>{})
 }
}
if($('.steps')){
 const steps=[...document.querySelectorAll('.steps li')]
 const links=[...document.querySelectorAll('.track a')]
 const track=$('.track')
 let active=-1
 function follow(){
  const middle=innerHeight*.54
  let index=0
  steps.forEach((step,i)=>{if(step.getBoundingClientRect().top<=middle)index=i})
  if(active===index)return
  active=index
  steps.forEach((step,i)=>{
   step.classList.toggle('current-step',i===index)
   links[i].classList.toggle('passed',i<index)
   if(i===index)links[i].setAttribute('aria-current','step')
   else links[i].removeAttribute('aria-current')
  })
  $('.counter').textContent=String(index+1).padStart(2,'0')+' / 06'
  track.style.setProperty('--progress',index/(steps.length-1)*100+'%')
 }
 addEventListener('scroll',follow,{passive:true})
 addEventListener('resize',follow)
 follow()
 $('.steps').classList.add('enhanced')
 $('#print').hidden=false
 $('#print').onclick=()=>window.print()
}
if($('.concept-strip')){
 const strip=$('.concept-strip'),slides=[...strip.children],links=[...document.querySelectorAll('.concept-list a')]
 const motion=()=>reduced.matches?'instant':'smooth'
 const selected=()=>Math.round(strip.scrollLeft/strip.clientWidth)
 let active=-1
 function syncGallery(){
  const index=Math.min(slides.length-1,Math.max(0,selected()))
  $('.concept-rule').style.setProperty('--progress',strip.scrollLeft/strip.clientWidth*100+'%')
  if(index===active)return
  active=index
  links.forEach((link,i)=>i===index?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'))
  $('#position').textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0')
  $('#selected-concept').textContent=slides[index].querySelector('h3').textContent
 }
 function showSlide(n){
  const i=(n+slides.length)%slides.length
  strip.scrollTo({left:i*strip.clientWidth,behavior:Math.abs(i-active)>1?'instant':motion()})
 }
 $('.concept-rule').style.setProperty('--step',100/slides.length+'%')
 $('.gallery-buttons').hidden=false
 document.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>showSlide(selected()+Number(button.dataset.step)))
 links.forEach((link,i)=>link.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  showSlide(i)
  strip.focus({preventScroll:true})
  $('#future').scrollIntoView({block:'start',behavior:motion()})
 })
 strip.onkeydown=e=>{
  const dest={ArrowRight:selected()+1,ArrowLeft:selected()-1,Home:0,End:slides.length-1}
  if(Object.hasOwn(dest,e.key)){e.preventDefault();showSlide(dest[e.key])}
 }
 strip.addEventListener('scroll',syncGallery,{passive:true})
 new ResizeObserver(syncGallery).observe(strip)
 syncGallery()
}

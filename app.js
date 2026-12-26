const $=id=>document.getElementById(id)
const paths=[
'M7 6h10q4 0 5 10q0 6-6 0H8q-6 6-6 0Q3 6 7 6M6 11h4m-2-2v4m8-3h.1m2 2h.1',
'M12 6Q8 3 2 5v14q6-2 10 1q4-3 10-1V5q-6-2-10 1v14',
'M3 8h14v6q0 5-5 5H8q-5 0-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M6 2v2m4-2v2m4-2v2M2 22h18',
'M12 21C-8 9 6-3 12 7C18-3 32 9 12 21Z',
'M12 2l2 3 4-1 2 3-1 3 3 2-2 4-3 1-1 4h-4l-2-2-4 1-2-4 1-3-3-2 2-4 4-1 1-4Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
'M3 5v6h6M3 11a9 9 0 1 1 2 7',
'M4 9h4l5-5v16l-5-5H4ZM16 9q3 3 0 6m3-9q6 6 0 12',
'M4 9h4l5-5v16l-5-5H4ZM17 10l5 5m0-5-5 5',
'M6 4v16l13-8Z','M8 5v14M16 5v14']
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'" '+(i===8?'fill="currentColor"':i===9?'stroke-width="4"':'')+'/></svg>'
const tabs=[...document.querySelectorAll('nav button')]
tabs.forEach((b,i)=>{b.innerHTML=icon(i)+b.textContent;b.onclick=()=>{
 if(i===3)openPet()
 else if(i!==s.mode){if(i!==2)s.focus=i;setMode(i)}
}})
$('settings').innerHTML=icon(4)
$('reset').innerHTML=icon(5)
const key='little-helper-v1'
let s={mode:0,focus:0,times:[20,25,20],tone:0,sound:true,animal:'puppy',awake:true,dark:false,end:0,total:1200000,left:1200000,done:false}
try{Object.assign(s,JSON.parse(localStorage.getItem(key)))}catch{}
const defaults={puppy:'Ириска',badger:'Барсучок'}
s.names??={...defaults,puppy:s.name&&s.name!=='Mochi'?s.name:defaults.puppy}
if(!s.names.badger){
 if(s.names.puppy==='Барсучок')s.names.puppy=defaults.puppy
 s.names.badger=defaults.badger
}
delete s.names.cat
if(s.animal!=='badger')s.animal='puppy'
delete s.name
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
let context,lock,busy=false
function enable(){
 try{context??=new AudioContext();context.resume().catch(()=>{})}catch{}
}
function ping(which=s.tone){
 if(!context)return
 const t=context.currentTime,o=context.createOscillator(),v=context.createGain()
 o.frequency.value=[880,360,1350][which]
 o.frequency.exponentialRampToValueAtTime([877,870,2200][which],t+.16)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.17,t+.012)
 v.gain.exponentialRampToValueAtTime(.0001,t+(which?.4:1.6))
 o.connect(v).connect(context.destination);o.start();o.stop(t+1.7)
}
async function wake(){
 if(!s.end||!s.awake||document.hidden){if(lock)await lock.release().catch(()=>{});return}
 if(lock||busy||!navigator.wakeLock)return
 busy=true
 try{lock=await navigator.wakeLock.request('screen')
 lock.onrelease=()=>{lock=null}
 if(!s.end||!s.awake)await lock.release()
 }catch{$('note').textContent='Не удалось оставить экран включённым. Следи, чтобы он не погас во время отсчёта.'}
 finally{busy=false}
}
function setMode(mode,run=false,extra=0){
 s.mode=mode;s.done=false;s.left=s.total=extra||s.times[mode]*(mode===2?1000:60000)
 s.end=run?Date.now()+s.left:0
 update()
}
function update(){
 $('dog').querySelectorAll('use').forEach(el=>el.setAttribute('display',el.getAttribute('href').endsWith('#'+s.animal)?'inline':'none'));save();wake();document.body.classList.toggle('dark',s.dark)
 $('sound').innerHTML=icon(s.sound?6:7)
 $('sound').setAttribute('aria-label',s.sound?'Выключить звук':'Включить звук')
 tabs.slice(0,3).forEach((b,i)=>b.setAttribute('aria-pressed',s.mode===i))
 const rest=s.mode===2
 $('start').innerHTML=icon(s.end?9:8)+(s.end?'Пауза':s.done?'Дальше':s.left<s.total?'Продолжить':'Start')
 $('caption').textContent=s.done?'перерыв окончен':rest?'до конца перерыва':'до перерыва'
 $('heading').textContent=s.done?'С возвращением, Маша!':['Удачной игры, Маша!','Маша, всё получится!','Пора передохнуть!'][s.mode]
 $('message').textContent=s.done?'Ещё один раунд?':rest?'Посмотри в окно, а я посторожу экран ♡':s.end?'Я напомню, когда пора отдохнуть ♡':s.left<s.total?'Я подожду здесь ♡':'Жми Start, а я прослежу за временем ♡'
 $('later').hidden=!rest||s.done
 tick()
}
function tick(){
 if(s.end){
 s.left=Math.max(0,s.end-Date.now())
 if(!s.left){
 if(s.sound)ping()
 if(s.mode!==2){setMode(2,true);return}
 s.end=0;s.done=true;update();return
 }}
 let a=Math.ceil(s.left/1000)
 $('clock').textContent=[Math.floor(a/60),a%60].map(n=>String(n).padStart(2,'0')).join(':')
 $('progress').style.strokeDashoffset=100-100*s.left/s.total
}
$('start').onclick=()=>{
 enable()
 if(s.done)return setMode(s.focus,true)
 if(s.end){tick();if(s.done)return;s.end=0}
 else s.end=Date.now()+s.left
 update()
}
$('reset').onclick=()=>setMode(s.mode)
$('later').onclick=()=>{enable();setMode(s.focus,true,300000)}
$('sound').onclick=()=>{enable();s.sound=!s.sound;if(s.sound)ping();update()}
let n=0, draft, chosen
const reactions={
 puppy:['Гав! Ещё за ушком, пожалуйста ♡','Хвост виляет быстрее секундной стрелки!','Я за печенькой. Тебе принести?'],
 badger:['Почеши мне за ушком, и я покажу тебе свою норку ♡','У меня в норке есть комната для перерывов!','Полоски на месте? Тогда я готов!']
}
$('dog').onclick=()=>{
 const lines=reactions[s.animal]
 $('message').textContent=s.names[s.animal]+' — '+lines[n++%lines.length]
}
function showName(){
 $('name').value=draft[chosen]
 $('name').placeholder=defaults[chosen]
}
function openPet(){
 draft={...s.names}
 chosen=s.animal
 document.querySelector('input[value="'+chosen+'"]').checked=true
 showName()
 $('pet').showModal()
}
function rememberName(){draft[chosen]=$('name').value.trim()||defaults[chosen]}
document.querySelectorAll('[name=animal]').forEach(r=>r.onchange=()=>{
 rememberName()
 chosen=r.value
 showName()
})
$('cancelPet').onclick=()=>$('pet').close()
$('pet').querySelector('form').onsubmit=()=>{
 rememberName()
 s.names=draft
 s.animal=chosen
 n=0
 update()
 $('dog').click()
}
const fields=document.querySelectorAll('input[type=number]')
$('settings').onclick=()=>{
 fields.forEach((f,i)=>f.value=s.times[i]);$('night').checked=s.dark;$('awake').checked=s.awake
 $('tone').selectedIndex=s.tone;$('prefs').showModal()
}
$('test').onclick=()=>{enable();ping($('tone').selectedIndex)}
$('cancel').onclick=()=>$('prefs').close()
$('form').onsubmit=e=>{
 e.preventDefault();s.times=Array.from(fields,f=>+f.value);s.dark=$('night').checked;s.awake=$('awake').checked;s.tone=$('tone').selectedIndex
 $('prefs').close()
 if(!s.end&&s.left===s.total)setMode(s.mode);else update()
}
if(!navigator.wakeLock)$('awake').parentNode.hidden=true
document.addEventListener('visibilitychange',()=>{tick();wake()})
window.addEventListener('pageshow',tick)
update();setInterval(tick,250)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')


// Load analytics only on the published mashas-little-helper site.
if (location.origin === "https://veronello.github.io" &&
    location.pathname.startsWith("/mashas-little-helper/") &&
    navigator.doNotTrack !== "1" && !navigator.globalPrivacyControl) {
  const tracker = document.createElement("script");
  tracker.src = "https://cloud.umami.is/script.js";
  tracker.dataset.websiteId = "01108e2f-4e1e-4a2e-9895-bd313fab2e86";
  tracker.dataset.excludeSearch = "true";
  tracker.dataset.excludeHash = "true";
  tracker.dataset.doNotTrack = "true";
  tracker.referrerPolicy = "no-referrer";
  // Count project visits without reporting exercises, timer state or referrers.
  window.projectPageview = (type, payload) => {
    if (type !== "event" || payload.name) return false;
    return { ...payload, url: "/mashas-little-helper/", title: "Masha’s Little Helper", referrer: "" };
  };
  tracker.dataset.beforeSend = "projectPageview";
  document.head.appendChild(tracker);
}

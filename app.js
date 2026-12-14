const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const paths={
bars:'M4 20V12M12 20V4M20 20V9',gear:'M9 4l1-2h4l1 2 2 1 2-.2 2 3.5-1.4 2v3.4l1.4 2-2 3.5-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3.5 1.4-2v-3.4L3 8.3l2-3.5L7 5z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
full:'M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5',exit:'M8 4v5H3M21 9h-5V4M16 20v-5h5M3 15h5v5',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',down:'M6 9l6 6 6-6',reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
play:'M5 4Q5 2 7 3L21 11Q22 12 21 13L7 21Q5 22 5 20Z',pause:'M5 4h4v16H5zM15 4h4v16h-4z',
list:'M2 6l2 2 4-5M11 6h11M2 13l2 2 4-5M11 13h11M11 20h11M3 20h3',sound:'M3 10v4M7.5 6v12M12 3v18M16.5 7v10M21 10v4',
image:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M3 17l5-5 4 4 4-5 5 6M16 8a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
x:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
rain:'M7 16l-1 3M12 17l-1 4M17 16l-1 3M5 13a4 4 0 0 1 0-8 6 6 0 0 1 11 2 4 4 0 1 1 2 6',
wave:'M2 6q3-3 7 0t7 0q3-3 6 0M2 12q3-3 7 0t7 0q3-3 6 0M2 18q3-3 7 0t7 0q3-3 6 0',
music:'M9 17V5l12-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5M16 15l5-5',download:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
for(let i=0;i<38;i++)$('#stars').insertAdjacentHTML('beforeend','<div class="spark" style="top:'+(i<26?Math.random()*34:75+Math.random()*20)+'%;left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*5+'s"></div>')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const day=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
const dateLabel=s=>new Date(s+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})
let tmsg,storageOK=true
function toast(t){clearTimeout(tmsg);$('#toast').textContent=t;tmsg=setTimeout(()=>$('#toast').textContent='',3600)}
let state={dur:[25,5,15],mode:0,ms:1500000,end:0,active:null,tasks:[],sessions:[],scene:0,chime:true,vol:.4}
const key='studyloop-1:'+new URL('./',location.href).pathname
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{toast('Storage unavailable. Progress is temporary.')}
const s=state,save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{if(storageOK)toast('Unable to save. Keep this tab open.');storageOK=false}}
const task=()=>s.tasks.find(t=>t.id===s.active), names=['Focus','Short break','Long break'],types=['Revision','Lab','Project','Placement','Assignment','Other']
const lengthMs=()=>s.dur[s.mode]*60000
const dirty=()=>s.end||s.ms!==lengthMs()
const remain=()=>s.end?Math.max(0,s.end-Date.now()):s.ms
const modal=$('#modal'),body=$('#body')
let panel='',filter='Open',install=null,wake=null
function hide(){modal.close();panel=''}
function show(id,title,html){
 panel=id;$('#heading').textContent=title;body.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('#close').onclick=hide
modal.oncancel=()=>panel=''
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)hide()}}
function confirmChange(title,info,yes,cb,cancel=hide){
 show('confirm',title,'<p>'+info+'</p><div class="row spaced"><button id="yes" class="primary">'+yes+'</button><button id="no">Cancel</button></div>')
 $('#yes').onclick=()=>{hide();cb()};$('#no').onclick=cancel
}
function interrupt(cb,cancel){
 if(!dirty())return cb()
 confirmChange('Reset this timer?','The current round will be discarded. Only finished focus rounds count toward your insights.','Reset timer',cb,cancel)
}
async function lock(){
 if(wake||!s.end||document.hidden||!navigator.wakeLock)return
 try{wake=await navigator.wakeLock.request('screen');wake.onrelease=()=>wake=null;if(!s.end)wake.release()}catch{}
}
function update(){
 all('[data-mode]').forEach((el,i)=>el.setAttribute('aria-pressed',i===s.mode))
 $('#start').innerHTML=icon(s.end?'pause':'play')+(s.end?'Pause':dirty()?'Resume':s.mode?'Start break':'Start focus')
 $('#taskName').textContent=task()?.title||'Select a task'
 $('#fraction').textContent=s.tasks.length?s.tasks.filter(t=>t.done).length+'/'+s.tasks.length:''
 if(!s.end&&wake)wake.release()
 if(s.end)lock()
 tick()
}
function reset(mode=s.mode){s.mode=mode;s.end=0;s.ms=lengthMs();save();update()}
all('[data-mode]').forEach((el,i)=>el.onclick=()=>{if(i!==s.mode)interrupt(()=>reset(i))})
$('#reset').onclick=()=>interrupt(()=>reset())
$('#start').onclick=()=>{
 if(s.chime)audio()
 if(s.end){if(!remain())return tick();s.ms=remain();s.end=0}
 else s.end=Date.now()+s.ms
 save();update()
}
function tick(){
 const n=Math.ceil(remain()/1000)
 const str=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 if($('#time').textContent!==str)$('#time').textContent=str
 const title=(s.end?str+' · ':'')+names[s.mode]+' · StudyLoop'
 if(document.title!==title)document.title=title
 if(s.end&&!n)finish()
}
function finish(){
 const focus=s.mode===0,mins=s.dur[s.mode],t=task(),id=s.end
 if(focus&&!s.sessions.some(v=>v.id===id))s.sessions.unshift({id,date:day(new Date(id)),mins,title:t?.title||'Free focus',type:t?.type||'Focus'})
 if(s.chime&&ctx)bell()
 const next=focus?(s.sessions.filter(v=>v.date===day()).length%4===0?2:1):0
 reset(next)
 show('finish',focus?'Focus complete':'Break complete','<p>'+(focus?mins+' min recorded for '+esc(t?.title||'Free focus')+'.':'Ready for your next focus round?')+'</p>'+(focus&&t?'<label class="section row"><input id="done" type="checkbox">Mark task complete</label>':'')+'<button class="primary wideBtn spaced" id="next">'+(focus?'Start '+s.dur[next]+' min break':'Start focus')+'</button><button class="wideBtn spaced" id="later">Maybe later</button>')
 if($('#done'))$('#done').onchange=e=>{t.done=e.target.checked;s.active=t.done?null:t.id;save();update()}
 $('#next').onclick=()=>{hide();$('#start').click()};$('#later').onclick=hide
}
setInterval(tick,300)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();lock()}})
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){Object.assign(s,JSON.parse(e.newValue));theme();update();if(panel==='tasks')tasks()}})
function tasks(){
 const list=s.tasks.filter(t=>t.done===(filter==='Done')).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'))
 show('tasks','Study tasks','<form id="add"><input name="title" required maxlength="100" aria-label="Task name" placeholder="e.g. Revise antenna theory" autocomplete="off"><div class="row"><label>Category<select name="type">'+types.map(v=>'<option>'+v+'</option>').join('')+'</select></label><label>Due date<input type="date" name="due"></label></div><button class="primary wideBtn">Add task</button></form><div class="tab">'+['Open','Done'].map(x=>'<button class="'+(filter===x?'active':'')+'" data-filter="'+x+'">'+x+' · '+s.tasks.filter(t=>t.done===(x==='Done')).length+'</button>').join('')+'</div>'+(list.length?'<p>'+(filter==='Open'?'Select a task for the timer or tick it to finish.':'Untick a task to reopen it.')+'</p>':'<p>'+(filter==='Open'?'Add a task above, or focus without one.':'Completed tasks will appear here.')+'</p>')+list.map(t=>'<div class="tile '+(s.active===t.id?'selected ':'')+(t.done?'done':'')+'"><input type="checkbox" aria-label="Complete '+esc(t.title)+'" data-done="'+t.id+'" '+(t.done?'checked':'')+'><button class="task" data-pick="'+t.id+'"><b>'+esc(t.title)+'</b><small>'+t.type+(t.due?' · '+(t.due<day()&&!t.done?'Overdue · ':'')+dateLabel(t.due):'')+(s.active===t.id?' · Selected':'')+'</small></button><button class="icon" aria-label="Edit task" data-edit="'+t.id+'">'+icon('edit')+'</button><button class="icon" aria-label="Delete task" data-delete="'+t.id+'">'+icon('trash')+'</button></div>').join('')+(s.active?'<button id="clear" class="mutedBtn">Clear selection</button>':''))
 $('#add').onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target),title=f.get('title').trim();if(!title)return e.target.elements.title.focus()
  const t={title,id:Date.now(),type:f.get('type'),due:f.get('due'),done:false}
  s.tasks.unshift(t);if(!s.active&&!dirty())s.active=t.id
  filter='Open';save();update();tasks()
 }
 all('[data-filter]').forEach(el=>el.onclick=()=>{filter=el.dataset.filter;tasks()})
 function select(id){const apply=()=>{s.active=id;reset();hide()};if(s.active===id)return hide();if(!s.mode)interrupt(apply,tasks);else apply()}
 if($('#clear'))$('#clear').onclick=()=>select(null)
 list.forEach(t=>{
  const find=k=>$('[data-'+k+'="'+t.id+'"]')
  function commit(){save();update();tasks()}
  function change(fn){if(t.id===s.active&&!s.mode&&dirty())interrupt(()=>{reset();fn()},tasks);else fn()}
  find('pick').onclick=()=>t.done?find('done').click():select(t.id)
  find('done').onchange=()=>change(()=>{t.done=!t.done;if(t.id===s.active)s.active=null;commit()})
  find('delete').onclick=()=>confirmChange('Delete task?',esc(t.title)+(s.active===t.id&&!s.mode&&dirty()?' · This also resets the focus timer.':''),'Delete',()=>{s.tasks=s.tasks.filter(v=>v!==t);if(t.id===s.active){s.active=null;if(!s.mode)reset()}commit()},tasks)
  find('edit').onclick=()=>{
   $('#add').elements.title.value=t.title;$('#add').elements.type.value=t.type;$('#add').elements.due.value=t.due;$('#add button').textContent='Save changes'
   $('#add').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(f.get('title').trim()){t.title=f.get('title').trim();t.type=f.get('type');t.due=f.get('due');commit()}}
   $('#add').elements.title.focus();modal.scrollTop=0
  }
 })
}
function insights(){
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-6);return {date:d.toLocaleDateString('en',{weekday:'short'}),val:s.sessions.filter(x=>x.date===day(d)).reduce((a,x)=>a+x.mins,0)}})
 const max=Math.max(1,...week.map(x=>x.val))
 const sums={}
 s.sessions.forEach(x=>{sums[x.type]=(sums[x.type]||0)+x.mins})
 show('insights','Study insights','<div class="row"><div class="stat"><small>Today</small><b>'+week[6].val+' min</b></div><div class="stat"><small>Last 7 days</small><b>'+week.reduce((a,v)=>a+v.val,0)+' min</b></div></div><h3>Daily focus · minutes</h3><div class="chart">'+week.map(v=>'<div class="bar">'+v.val+'<div class="'+(!v.val?'empty':'')+'" style="height:'+Math.round(78*v.val/max)+'px"></div>'+v.date+'</div>').join('')+'</div><p>Only completed focus rounds count. Breaks are excluded.</p>'+(s.sessions.length?'<h3>All time by category</h3>'+Object.entries(sums).map(([k,v])=>'<div class="split section"><span>'+esc(k)+'</span><b>'+v+' min</b></div>').join('')+'<h3>Recent sessions</h3>'+s.sessions.slice(0,15).map(v=>'<div class="section"><b>'+esc(v.title)+'</b><p>'+dateLabel(v.date)+' · '+v.mins+' min · '+esc(v.type)+'</p></div>').join(''):'<h3>No sessions yet</h3><p>Finish your first focus round to see your history.</p>'))
}
const scenes=[['Twilight lake','none','#ffe4f3'],['Moonlight','hue-rotate(-36deg) saturate(.82) brightness(.76)','#c9e0ff'],['Rose valley','hue-rotate(40deg) saturate(1.07)','#ffe2c8'],['Midnight','saturate(.35) brightness(.45)','#e1e3ff']]
function theme(){
 document.body.style.setProperty('--tint',scenes[s.scene][1]);document.body.style.setProperty('--accent',scenes[s.scene][2])
}
function scene(){
 show('scene','Choose a scene',scenes.map(([title,css],i)=>'<button data-scene="'+i+'" class="choice '+(i===s.scene?'selected':'')+'"><img style="filter:'+css+'" alt="" src="lake.png">'+title+(i===s.scene?icon('check'):'')+'</button>').join(''))
 all('[data-scene]').forEach(el=>el.onclick=()=>{s.scene=+el.dataset.scene;theme();save();hide()})
}
let ctx,track,music,source,sound=0
function audio(){
 try{if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
 if(ctx.state==='suspended')ctx.resume()
 return true}catch{return false}
}
function note(freq,delay=0,duration=1,dest=ctx.destination,amp=.15){
 const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;osc.frequency.value=freq
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(g);g.connect(dest);osc.start(t);osc.stop(t+duration+.1)
}
function bell(){[523,659,784].forEach((f,i)=>note(f,i*.23,1.8))}
function playSound(n){
 clearInterval(music);if(source){source.stop();source=null}if(track)track.disconnect()
 sound=n
 if(n){
 if(!audio()){sound=0;return}
 track=ctx.createGain();track.gain.value=s.vol;track.connect(ctx.destination)
 if(n===3){
 const tones=[220,329.63,440,523.25,659.25,587.33,440,329.63,196,293.66,392,493.88,587.33,392,329.63,293.66];let i=0
 const step=()=>{note(tones[i%tones.length],0,3,track,.22);if(i%4===0)note(tones[i<8?0:8]/2,0,5,track,.16);i=(i+1)%tones.length}
 step();music=setInterval(step,780)
 }else{
 const buf=ctx.createBuffer(2,ctx.sampleRate*6,ctx.sampleRate)
 for(let ch=0;ch<2;ch++){let prev=0;const data=buf.getChannelData(ch);for(let i=0;i<data.length;i++){const v=Math.random()*2-1;prev=.987*prev+.042*v;data[i]=n===1?.24*v+.32*prev:prev}}
 source=ctx.createBufferSource();source.buffer=buf;source.loop=true
 const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=n===1?4600:700;source.connect(low);low.connect(track);source.start()
 }
 }
 $('#soundName').textContent=['Sounds','Rain','Noise','Piano'][sound]
}
function sounds(){
 show('sounds','Focus sounds',['Off','Soft rain','Brown noise','Calm keys'].map((name,i)=>'<button class="choice '+(i===sound?'selected':'')+'" data-sound="'+i+'">'+icon(['mute','rain','wave','music'][i])+name+(i===sound?icon('check'):'')+'</button>').join('')+'<label class="spaced">Volume<input type="range" min="0" max="100" value="'+Math.round(s.vol*100)+'"></label><p>Sounds play until switched off or the page closes.</p>')
 all('[data-sound]').forEach(el=>el.onclick=()=>{playSound(+el.dataset.sound);sounds()})
 $('input[type=range]').oninput=e=>{s.vol=e.target.value/100;if(track)track.gain.value=s.vol;save()}
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e})
function settings(){
 show('settings','Settings','<form id="prefs"><h3>Timer lengths in minutes</h3><div class="row">'+['Focus','Short break','Long break'].map((x,i)=>'<label>'+x+'<input type="number" required min="1" max="99" value="'+s.dur[i]+'"></label>').join('')+'</div><label class="section row"><input id="chime" type="checkbox" '+(s.chime?'checked':'')+'>Play a sound when a round ends</label><button class="primary wideBtn spaced">Save settings</button></form><h3>Use as an app</h3><button class="mutedBtn" id="install">'+icon('download')+'Install StudyLoop</button><div id="instructions"></div><p>Your tasks and sessions are saved in this browser on this device. They do not sync across devices.</p><h3>Focus on Android</h3><p>To pause distracting apps, open Android Settings, then Digital Wellbeing and Focus mode. This website can time your sessions but cannot block other apps or track system screen time.</p><p>Keep this page open for alerts. If the browser sleeps, the timer catches up when you return.</p>')
 $('#install').onclick=async()=>{
 if(install){await install.prompt();install=null;return}
 $('#instructions').innerHTML='<p class="section">'+(matchMedia('(display-mode: standalone)').matches?'StudyLoop is already running as an app.':'On Android, open the browser menu and choose Add to Home screen or Install app. On iPhone, use Safari’s Share menu and Add to Home Screen. On a computer, look for Install in the browser menu. If unavailable, bookmark this page.')+'</p>'}
 $('#prefs').onsubmit=e=>{
  e.preventDefault()
  const vals=all('#prefs input[type=number]').map(el=>+el.value),chime=$('#chime').checked
  function apply(){const change=vals[s.mode]!==s.dur[s.mode];s.dur=vals;s.chime=chime;if(change)reset();else save();hide();toast('Settings saved')}
  if(vals[s.mode]!==s.dur[s.mode])interrupt(apply,settings);else apply()
 }
}
const panels={settings,scene,sounds,tasks,insights}
all('[data-open]').forEach(el=>el.onclick=()=>{filter='Open';panels[el.dataset.open]()})
const full=$('#full')
if(!document.fullscreenEnabled)full.hidden=true
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Full screen is unavailable in this browser.')}}
document.addEventListener('fullscreenchange',()=>{full.innerHTML=icon(document.fullscreenElement?'exit':'full');full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')})
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!modal.open&&!e.repeat&&e.target===document.body){e.preventDefault();$('#start').click()}})
theme();update()
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})

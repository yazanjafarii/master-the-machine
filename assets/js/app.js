(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
$('#yr').textContent=new Date().getFullYear();

/* ---------- menu ---------- */
const mb=$('.menu-btn'), menu=$('#menu');
mb.addEventListener('click',()=>{const o=menu.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
$$('#menu a').forEach(a=>a.addEventListener('click',()=>menu.classList.remove('open')));

/* ---------- toast ---------- */
let tt; function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),3600)}

/* ---------- three spaces ---------- */
const GLYPH={
 kin:'<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="#7E1F2B" stroke-width="1.4"><path d="M14 64 C28 52 30 36 42 28 C54 20 64 22 70 16"/><path d="M16 68 C32 58 36 42 46 34 C56 26 66 28 72 22"/><path d="M12 60 C24 46 26 32 38 24 C50 16 60 18 66 12"/><circle cx="14" cy="66" r="5"/><circle cx="70" cy="18" r="5"/></svg>',
 psy:'<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="#2F5D7C" stroke-width="1.4"><circle cx="42" cy="40" r="9"/><path d="M42 49 L44 76 M51 40 L72 34 M33 40 L12 30 M38 32 L28 10 M47 32 L58 10 M36 47 L18 62 M48 47 L64 64"/><path d="M72 34 l6-6 M72 34 l7 4 M12 30 l-5-7 M12 30 l-6 5 M44 76 l-6 4 M44 76 l6 4"/></svg>',
 phi:'<svg class="glyph" viewBox="0 0 84 84" fill="none" stroke="#A88A4A" stroke-width="1.4"><path d="M18 18 h48 M14 13 h56 M22 22 h40 M18 70 h48 M14 75 h56"/><path d="M26 24 v44 M34 24 v44 M42 24 v44 M50 24 v44 M58 24 v44"/></svg>'
};
const SPACES=[
 {k:'kin',name:'Kinesiology',sum:'How the body moves, why it breaks down and how it rebuilds. Pain, tendons, motor control and getting back to what you love.',lessons:[
   ['Pain science','Why pain persists after tissue heals, and how to turn the volume back down.'],
   ['Load and tendons','How tendons, bone and muscle adapt to the load you give them, and what happens when it outpaces them.'],
   ['Motor control','How your nervous system plans, coordinates and learns movement.'],
   ['Rehab and return to sport','From the first days after injury to the tests that say you are ready.']]},
 {k:'psy',name:'Psychology',sum:'The brain behind the body. Motivation, stress, habits and how your nervous system learns.',lessons:[
   ['Dopamine and motivation','Master your reward pathways for drive that lasts.'],
   ['Nervous system regulation','Vagal tone, stress resilience and calming an alarm that won\'t switch off.'],
   ['Neuroplasticity','How repetition rewires the brain, and how to use it on purpose.'],
   ['Attention and habits','Why focus breaks, and how habits form in roughly two months, not 21 days.']]},
 {k:'phi',name:'Philosophy',sum:'Why move at all? The Stoics, the mind-body problem, meaning and free will, applied to real life.',lessons:[
   ['The Stoics on control','Epictetus and Marcus Aurelius on what is and isn\'t up to you.'],
   ['The mind-body problem','Are you a brain in a body, or something more? Pain makes the question practical.'],
   ['Meaning','Viktor Frankl, Nietzsche and why people with a "why" endure.'],
   ['Free will and the brain','What experiments on decisions do and don\'t tell us about choice.']]}
];
$('#spaceList').innerHTML=SPACES.map((s,i)=>`
 <div class="space ${s.k}" aria-expanded="false">
  <button class="space-row" aria-controls="sb${i}">
   ${GLYPH[s.k]}<h3>${s.name}</h3><p class="sum">${s.sum}</p>
   <span class="open-lbl"><span class="lbl">Open</span><span class="plus" aria-hidden="true">+</span></span>
  </button>
  <div class="bar"></div>
  <div class="space-body" id="sb${i}"><div><div class="lessons">${s.lessons.map(l=>`<div class="lesson"><h4>${l[0]}</h4><p>${l[1]}</p></div>`).join('')}</div></div></div>
 </div>`).join('');
$$('.space').forEach(sp=>$('.space-row',sp).addEventListener('click',()=>{
  const o=sp.getAttribute('aria-expanded')!=='true';sp.setAttribute('aria-expanded',o);$('.lbl',sp).textContent=o?'Close':'Open';
}));

/* ---------- injury finder ---------- */
const C=window.CONDITIONS;
const REGION_ORDER=['Neck & head','Shoulder','Elbow','Wrist & hand','Upper back & ribs','Lower back','Hip, pelvis & thigh','Knee','Lower leg','Foot & ankle','Whole body & pain'];
const SEV={1:'Minor. Usually self-managed',2:'Mild. Physio helps it settle faster',3:'Moderate. See a physio or doctor',4:'Serious. Get a medical assessment soon',5:'Urgent. Emergency or surgical care'};
const ACUTE=/pop|snap|fell|fall|rolled|twisted|hit|kicked|tackle|landing|punched|dislocat|broken|fracture|tear|torn|gave way|car accident/;
C.forEach(c=>{c.blob=(c.n+' '+c.a.join(' ')+' '+c.k.join(' ')+' '+c.w).toLowerCase();c.acute=ACUTE.test(c.k.join(' ')+' '+c.n.toLowerCase())});
const STOP=new Set('i my me the a an and or of to in on at it is was when with for after have has had its im i\'m from that this but so very really just get got feel feels felt like pain hurts hurt sore'.split(' '));
const SYN={knee:['knee','kneecap','patella'],ankle:['ankle'],heel:['heel'],back:['back','spine','lumbar'],neck:['neck'],shoulder:['shoulder'],elbow:['elbow'],wrist:['wrist'],hand:['hand','finger','thumb'],hip:['hip','groin'],shin:['shin','tibia'],calf:['calf'],thigh:['thigh','hamstring','quad'],foot:['foot','toe','arch']};
const TOG=[['acute','Started suddenly'],['gradual','Came on gradually'],['swelling','Swelling'],['numb','Numbness or tingling'],['unstable','Gives way or feels loose'],['lock','Clicking or locking'],['night','Wakes me at night'],['kid','Under 18']];
const state={region:null,tog:new Set()};
window.__finder={get region(){return state.region},setRegion};

$('#regionChips').innerHTML=['All regions',...REGION_ORDER].map(r=>`<button type="button" class="chip" data-r="${esc(r)}" aria-pressed="${r==='All regions'}">${esc(r)}</button>`).join('');
$('#toggles').innerHTML=TOG.map(t=>`<button type="button" class="chip" data-t="${t[0]}" aria-pressed="false">${t[1]}</button>`).join('');
$$('#regionChips .chip').forEach(b=>b.addEventListener('click',()=>{const r=b.dataset.r==='All regions'?null:b.dataset.r;setRegion(r);window.__pickBody&&window.__pickBody.select(r)}));
$$('#toggles .chip').forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.t;state.tog.has(t)?state.tog.delete(t):state.tog.add(t);b.setAttribute('aria-pressed',state.tog.has(t));if($('#results').innerHTML)run()}));

function setRegion(r,fromBody){
  state.region=r||null;
  $$('#regionChips .chip').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.r==='All regions'&&!state.region)||b.dataset.r===state.region));
  $('#pickLabel').textContent=state.region||'Whole body';
  run(true);
}

function score(c,text,words){
  let s=0;
  for(const k of c.k){const kk=k.toLowerCase(); if(text.includes(kk)) s+= kk.includes(' ')?4:2.2;}
  for(const a of [c.n,...c.a]){const al=a.toLowerCase().replace(/\(.*?\)/g,'').trim(); if(al.length>3&&text.includes(al)) s+=6;}
  for(const w of words){ if(w.length>3&&c.blob.includes(w)) s+=.6; }
  for(const [k,arr] of Object.entries(SYN)){ if(arr.some(a=>text.includes(a)) && arr.some(a=>c.blob.includes(a))) s+=1.2; }
  const T=state.tog;
  if(T.has('acute')) s+= c.acute?2:-1;
  if(T.has('gradual')) s+= c.acute?-1.5:1.5;
  if(T.has('swelling')&&/swell|bruis|bursitis|cyst/.test(c.blob)) s+=1.5;
  if(T.has('numb')&&/numb|tingl|nerve|burning|pins/.test(c.blob)) s+=2.5;
  if(T.has('unstable')&&/giving way|gave way|unstable|instab|loose|dislocat|slips|shift/.test(c.blob)) s+=2.5;
  if(T.has('lock')&&/lock|catch|click|clunk|snap/.test(c.blob)) s+=2;
  if(T.has('night')&&/night/.test(c.blob)) s+=1.2;
  if(T.has('kid')) s+= /child|kid|adolescent|teen|young|growth/.test(c.blob)?3:0;
  return s;
}
const RED=[
 [/(can'?t|cannot|unable to) (pee|urinate|control (my )?(bladder|bowel))|saddle|numb (groin|bum|butt)|incontinen|bladder|bowel/,'Numbness around the groin or changes in bladder or bowel control with back pain can mean cauda equina syndrome. Go to the emergency department now.'],
 [/chest pain|pain in (my )?chest|short(ness)? of breath|jaw pain|left arm pain/,'Chest pain, shortness of breath or pain spreading to the arm or jaw needs emergency care. Call emergency services.'],
 [/dark urine|cola|tea colou?red urine|brown urine/,'Dark urine after hard exercise can be rhabdomyolysis, which can damage the kidneys. Get medical care today.'],
 [/worst headache|thunderclap|slurred|vomit(ing)? after|seizure|unequal pupils|passed out|blacked out|lost consciousness/,'After a head knock, a worsening headache, vomiting, seizure, confusion or slurred speech is an emergency. Go to the emergency department.'],
 [/fever|night sweats|weight loss|history of cancer/,'Pain with fever, night sweats, unexplained weight loss or a history of cancer needs a medical assessment soon.'],
 [/(can'?t|cannot|unable to) (walk|bear weight|put weight|stand)|deform|bone sticking|out of place|looks wrong/,'Not being able to bear weight, or a visible deformity, can mean a fracture or dislocation. Get it assessed today.'],
 [/cold (foot|hand)|pale (foot|hand)|blue (foot|hand)|calf (is )?(swollen|red|warm|hot)/,'A cold, pale limb, or a swollen, warm, red calf without injury, needs urgent assessment.'],
 [/(both|two) (legs|arms) (numb|weak|tingl)|clumsy hands|losing balance/,'Numbness or weakness in both arms or both legs can mean spinal cord compression. Get urgent medical care.']
];
function run(silent){
  const raw=$('#askText').value.trim(), text=raw.toLowerCase();
  const alerts=RED.filter(r=>r[0].test(text)).map(r=>r[1]);
  const al=$('#redAlert');
  if(alerts.length){al.innerHTML='<strong>Get this checked first</strong>'+alerts.map(a=>`<p style="margin:6px 0 0">${a}</p>`).join('');al.classList.add('show')} else al.classList.remove('show');
  if(!raw&&!state.region&&!state.tog.size){ if(!silent)toast('Describe what is going on, or pick a body part.'); $('#results').innerHTML=''; return; }
  const words=text.split(/[^a-z']+/).filter(w=>w&&!STOP.has(w));
  let list=C.filter(c=>!state.region||c.r===state.region).map(c=>({c,s:score(c,text,words)}));
  if(raw){ list=list.filter(x=>x.s>0.5).sort((a,b)=>b.s-a.s); const m=list.length?list[0].s:0; list=list.filter(x=>x.s>=m*.3); }
  else list.sort((a,b)=>b.s-a.s||a.c.n.localeCompare(b.c.n));
  const top=raw?list.slice(0,8):list;
  const max=top.length?Math.max(...top.map(x=>x.s),1):1;
  const where=state.region?` in ${state.region.toLowerCase()}`:'';
  if(!top.length){$('#results').innerHTML=`<p class="count">No close matches${where}. Add more detail, such as where exactly it hurts, how it started and what makes it worse, or choose "Whole body".</p>`;return}
  $('#results').innerHTML=`<p class="count">${raw?`Best matches${where}, most likely first`:`All ${top.length} conditions${where}`}</p>`+top.map((x,i)=>card(x.c,raw?Math.round(x.s/max*100):null,i===0&&raw)).join('');
  bindCards($('#results'));
  if(raw&&!state.region&&window.__pickBody) {window.__pickBody.highlight(top[0].c.r);$('#pickLabel').textContent='Best match: '+top[0].c.r;}
  if(!silent) $('#results').scrollIntoView({behavior:'smooth',block:'start'});
}
function card(c,pct,open){
  const refs=c.refs.map(r=>`<li><span class="kind">${esc(r.type)}</span><a href="https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/" target="_blank" rel="noopener">${esc(r.title)}</a><span class="src">${esc([r.au,r.j,r.y].filter(Boolean).join(', '))}</span></li>`).join('');
  const pq=encodeURIComponent(c.pq);
  return `<div class="res" aria-expanded="${open?'true':'false'}">
   <button class="res-head"><div><h3>${esc(c.n)}</h3><div class="meta">${esc(c.r)}${c.a.length?`, also called ${esc(c.a.slice(0,2).join(' or '))}`:''}</div></div>
   ${pct!==null?`<div class="match" title="How closely it matches what you wrote">${pct}%<i><b style="width:${pct}%"></b></i></div>`:''}</button>
   <div class="res-body"><div><div class="detail">
     <div><h4>What it is</h4><p>${esc(c.w)}</p></div>
     <div><h4>Why it happens</h4><p>${esc(c.y)}</p></div>
     <div><h4>Typical signs</h4><ul>${c.s.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
     <div><h4>How serious is it?</h4><div class="sev sev-${c.l}"><div class="sev-scale">${[1,2,3,4,5].map(i=>`<span class="${i<=c.l?'on':''}"></span>`).join('')}</div><b>${SEV[c.l]}</b></div>
       <h4 style="margin-top:16px">Recovery time</h4><p>${esc(c.t)}</p></div>
     <div class="full"><h4>How it's fixed</h4><ol>${c.f.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>
     <div><h4>Does it need surgery?</h4><p>${esc(c.surg)}</p></div>
     <div class="rf"><h4>Red flags: get checked if</h4><ul>${c.rf.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
     <div class="full refs"><h4>What the research says</h4>${refs?`<p>The guidance above is based on reviews and guidelines like these. Open any of them on PubMed:</p><ul style="list-style:none;padding:0">${refs}</ul>`:''}
       <p style="margin:6px 0 0"><a href="https://pubmed.ncbi.nlm.nih.gov/?term=${pq}&filter=pubt.systematicreview&filter=pubt.guideline" target="_blank" rel="noopener">See all reviews and guidelines on PubMed</a></p></div>
   </div></div></div></div>`;
}
function bindCards(root){ $$('.res',root).forEach(r=>$('.res-head',r).onclick=()=>r.setAttribute('aria-expanded',r.getAttribute('aria-expanded')!=='true')); }
$('#askForm').addEventListener('submit',e=>{e.preventDefault();run()});
$('#clearAsk').addEventListener('click',()=>{$('#askText').value='';state.tog.clear();$$('#toggles .chip').forEach(b=>b.setAttribute('aria-pressed','false'));setRegion(null);window.__pickBody&&window.__pickBody.select(null);$('#results').innerHTML='';$('#redAlert').classList.remove('show')});

/* library */
function renderLib(q=''){
  q=q.toLowerCase();
  $('#library').innerHTML=REGION_ORDER.map(r=>{
    const items=C.filter(c=>c.r===r&&(!q||c.blob.includes(q))).sort((a,b)=>a.n.localeCompare(b.n));
    if(!items.length)return '';
    return `<div class="lib-group"><h4>${esc(r)}</h4>${items.map(c=>`<button data-id="${c.id}">${esc(c.n)}</button>`).join('')}</div>`;
  }).join('')||'<p class="muted">No conditions match that search.</p>';
  $$('#library button').forEach(b=>b.onclick=()=>{
    const c=C.find(x=>x.id===b.dataset.id);
    $('#results').innerHTML=`<p class="count">From the library</p>`+card(c,null,true); bindCards($('#results'));
    $('#results').scrollIntoView({behavior:'smooth',block:'start'});
  });
}
renderLib(); $('#libSearch').addEventListener('input',e=>renderLib(e.target.value));

/* ---------- field notes ---------- */
const QS=window.QUOTE_STAGES;
$('#noteTabs').innerHTML=QS.map((s,i)=>`<button role="tab" aria-selected="${i===0}" data-i="${i}">${esc(s.name)}</button>`).join('');
function showNotes(i){ $$('#noteTabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.i==i)); $('#notesGrid').innerHTML=QS[i].quotes.map(q=>`<div class="note"><div class="t">${esc(q.text)}</div><div class="s">${esc(q.subtitle)}</div></div>`).join(''); }
$$('#noteTabs button').forEach(b=>b.onclick=()=>showNotes(+b.dataset.i)); showNotes(0);

/* ---------- anatomy atlas ---------- */
const AG=window.ANATOMY_GROUPS, AD=window.ANATOMY_DETAIL;
function renderAtlas(v){
  $$('.atlas-tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.view===v));
  $('#atlasGrid').innerHTML=AG[v].map(g=>`<div class="ag">${g.cat?`<div class="cat">${esc(g.cat)}</div>`:''}<h4>${esc(g.title)}</h4><div class="d">${esc(g.desc)}</div>${g.items.map(it=>`<button data-id="${it[0]}" data-name="${esc(it[1])}" data-group="${esc(g.title)}">${esc(it[1])}</button>`).join('')}</div>`).join('');
  $$('#atlasGrid button').forEach(b=>b.onclick=()=>openAnat(b.dataset.id,b.dataset.name,b.dataset.group));
}
$$('.atlas-tabs button').forEach(b=>b.onclick=()=>renderAtlas(b.dataset.view)); renderAtlas('regional');
function openAnat(id,name,group){
  const d=AD[id];
  const body=d?`<div class="crumb">${esc(d.breadcrumb)}</div><h3 id="dTitle">${esc(d.title)}</h3><p class="muted">${esc(d.subtitle)}</p><p>${esc(d.overview)}</p>
    <div class="facts">${d.infoCards.map(f=>`<div><small>${esc(f.title)}</small><b>${esc(f.value)}</b></div>`).join('')}</div>
    ${d.sections.map(s=>`<h5>${esc(s.title.replace(/^[^A-Za-z]+/,''))}</h5><ul>${s.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`).join('')}`
   :`<div class="crumb">${esc(group)}</div><h3 id="dTitle">${esc(name)}</h3><p>A full page on the ${esc(name.toLowerCase())} is being written, covering its anatomy, histology, physiology, clinical relevance and pathology.</p>
    <p class="muted">Want it sooner? Tell me which structures to cover next on Instagram.</p><a class="btn" href="https://ig.me/m/yazanjaafari" target="_blank" rel="noopener">Request this page</a>`;
  openDrawer(body);
}
function openDrawer(html){ $('#drawerBody').innerHTML=html; const d=$('#drawer'); d.style.display='block'; requestAnimationFrame(()=>d.classList.add('open')); d.setAttribute('aria-hidden','false'); $('.close',d).focus(); }
function closeDrawer(){ const d=$('#drawer'); d.classList.remove('open'); d.setAttribute('aria-hidden','true'); setTimeout(()=>d.style.display='',300); }
$$('[data-close]').forEach(e=>e.addEventListener('click',closeDrawer));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer()});
$('#loadSketch').onclick=()=>{$('#sketchFrame').innerHTML='<iframe title="Human anatomy 3D model" src="https://sketchfab.com/models/99ed50c60bbe424a8133f42408f58b56/embed?autospin=0&autostart=1&ui_theme=dark&ui_infos=0&ui_watermark=0" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>'};

/* ---------- contact ---------- */
$$('[data-topic]').forEach(a=>a.addEventListener('click',()=>{$('#topicSel').value=a.dataset.topic}));
$('#msgForm').addEventListener('submit',async e=>{
  e.preventDefault(); const f=new FormData(e.target);
  const msg=`Hi Yazan, I'm ${f.get('name')} (${f.get('email')}). Topic: ${f.get('topic')}.\n\n${f.get('message')}`;
  try{await navigator.clipboard.writeText(msg); toast('Message copied. Paste it into the Instagram chat that just opened.');}catch(err){toast('Opening Instagram. Copy your message from the form.');}
  window.open('https://ig.me/m/yazanjaafari','_blank','noopener');
});
})();

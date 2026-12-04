import {MODULES as M} from './data.js';
const K='casd-explorers-v1',$=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const blank=()=>({name:'',done:{},xp:0,best:0});
let S=blank();
try{S={...S,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch{}};
const n=()=>Object.keys(S.done).length,lvl=()=>Math.floor(S.xp/50)+1;
const BADGES=[['🌱','Primer paso',()=>n()>=1],['🧭','Explorador completo',()=>n()>=M.length],['🧠','Mente brillante',()=>S.best>=80],['🔥','100 XP',()=>S.xp>=100]];

function runQuiz(el,qs,done){
  let i=0,sc=0;
  const show=()=>{
    if(i>=qs.length)return done(sc);
    const [t,o,c]=qs[i];
    el.innerHTML=`<p class="muted">Pregunta ${i+1} de ${qs.length}</p><h3>${t}</h3><div class="opts">${o.map((x,j)=>`<button data-j="${j}">${x}</button>`).join('')}</div><div id="fb"></div>`;
    const bs=[...el.querySelectorAll('.opts button')];
    bs.forEach(b=>b.onclick=()=>{
      const j=+b.dataset.j;
      bs.forEach((x,k)=>{x.disabled=true;if(k===c)x.classList.add('ok')});
      if(j===c)sc++;else b.classList.add('bad');
      el.querySelector('#fb').innerHTML=`<p>${j===c?'¡Correcto! 🎉':'Casi. La respuesta correcta está en verde.'}</p><button class="btn" id="nx">${i+1<qs.length?'Siguiente':'Ver resultado'}</button>`;
      const nx=el.querySelector('#nx');nx.onclick=()=>{i++;show()};nx.focus();
    });
  };
  show();
}

function lab(s){
  const v={};s.inputs.forEach(x=>v[x.k]=x.v);
  const el=document.createElement('div');el.className='card';
  el.innerHTML=`<h3>🔬 Laboratorio</h3><p class="muted">Mueve los deslizadores y observa cómo cambia la fuerza (valores ideales, sin rozamiento).</p>${s.inputs.map(x=>`<label>${x.l}: <b id="o-${x.k}">${x.v}</b><input type="range" min="${x.min}" max="${x.max}" step="${x.s}" value="${x.v}" data-k="${x.k}"></label>`).join('')}<div id="res"></div>`;
  const draw=()=>{el.querySelector('#res').innerHTML=s.f(v).map(([l,x,p])=>`<div class="row"><span>${l}</span><b>${x}</b>${p!=null?`<i style="--p:${p}%"></i>`:''}</div>`).join('')};
  el.querySelectorAll('input').forEach(i=>i.oninput=()=>{v[i.dataset.k]=+i.value;el.querySelector('#o-'+i.dataset.k).textContent=i.value;draw()});
  draw();return el;
}

function home(){
  if(!S.name){
    app.innerHTML=`<div class="hero"><h1>⚙️ Exploradores de los Mecanismos</h1><p>Descubre cómo funcionan las máquinas que mueven el mundo. Aprende, experimenta y gana XP.</p><form id="f"><input type="text" id="nm" placeholder="¿Cómo te llamas?" maxlength="30" required><button class="btn">Comenzar</button></form></div>`;
    $('#f').onsubmit=e=>{e.preventDefault();S.name=$('#nm').value.trim();save();route()};
    return;
  }
  const p=Math.round(n()/M.length*100);
  app.innerHTML=`<div class="hero"><h1>¡Hola, ${esc(S.name)}! 👋</h1><p>Nivel ${lvl()} · ${S.xp} XP · ${n()} de ${M.length} módulos</p><div class="bar"><i style="width:${p}%"></i></div></div><div class="grid">${M.map(m=>`<a class="card ${m.id in S.done?'done':''}" href="#/m/${m.id}"><div class="ico">${m.icon}</div><h3>${m.name}</h3><p class="muted">${m.id in S.done?'✅ Completado':'Por explorar'}</p></a>`).join('')}</div>`;
}

function mod(id){
  const m=M.find(x=>x.id===id);
  if(!m){location.hash='#/';return}
  app.innerHTML=`<p><a href="#/">← Volver al panel</a></p><div class="card"><div class="ico">${m.icon}</div><h2>${m.name}</h2><p>${m.text}</p><p class="formula">${m.formula}</p><p><b>Ejemplos:</b> ${m.ex}</p></div><div id="lab"></div><div class="card"><h3>📝 Pon a prueba lo aprendido</h3><div id="qz"></div></div>`;
  if(m.sim)$('#lab').append(lab(m.sim));
  runQuiz($('#qz'),m.q,sc=>{
    const prev=S.done[m.id]??-1,gain=(prev<0?10:0)+5*Math.max(0,sc-Math.max(prev,0));
    S.xp+=gain;S.done[m.id]=Math.max(prev,sc);save();
    $('#qz').innerHTML=`<h3>${sc} de ${m.q.length} correctas</h3><p>${gain?`+${gain} XP`:'Sin XP nuevo esta vez.'}${prev<0?' · ¡Módulo completado! 🎉':''}</p><a class="btn" href="#/">Volver al panel</a>`;
  });
}

function ev(){
  const qs=M.flatMap(m=>m.q).sort(()=>Math.random()-.5).slice(0,10);
  app.innerHTML=`<h2>🎓 Evaluación final</h2><div class="card" id="qz"></div>`;
  runQuiz($('#qz'),qs,sc=>{
    const pc=Math.round(sc/qs.length*100),gain=pc>=80&&S.best<80?30:0;
    S.best=Math.max(S.best,pc);S.xp+=gain;save();
    $('#qz').innerHTML=`<h2>${pc}%</h2><p>${sc} de ${qs.length} correctas. ${pc>=80?'¡Excelente trabajo! 🏆'+(gain?' +30 XP':''):'Repasa los módulos e inténtalo otra vez.'}</p><button class="btn" id="re">Intentar de nuevo</button>`;
    $('#re').onclick=ev;
  });
}

function prog(){
  app.innerHTML=`<h2>📈 Mi progreso</h2><div class="card"><p><b>${esc(S.name||'Explorador')}</b> · Nivel ${lvl()} · ${S.xp} XP</p><p>Módulos completados: ${n()} de ${M.length}<br>Mejor evaluación: ${S.best}%</p><ul>${M.map(m=>`<li>${m.icon} ${m.name}: ${m.id in S.done?S.done[m.id]+' de '+m.q.length+' ✅':'pendiente'}</li>`).join('')}</ul></div><div class="card"><h3>Insignias</h3><div class="badges">${BADGES.map(([i,t,f])=>`<span class="badge ${f()?'on':''}">${i} ${t}</span>`).join('')}</div></div><div class="card"><h3>Guarda o lleva tu progreso</h3><p class="muted">Tu avance se guarda en este navegador. Descárgalo para entregárselo a tu docente o abrirlo en otro dispositivo.</p><button class="btn" id="ex">Descargar progreso</button> <label class="btn" style="margin:0">Cargar archivo<input type="file" id="im" accept=".json" hidden></label> <button class="btn" id="rs" style="background:#dc2626;border-color:#dc2626">Borrar todo</button></div>`;
  $('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));a.download='progreso-exploradores.json';a.click()};
  $('#im').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(typeof d.xp!=='number'||typeof d.done!=='object'||!d.done)throw 0;S={...blank(),...d};save();prog()}catch{alert('El archivo no es un progreso válido.')}};
  $('#rs').onclick=()=>{if(confirm('¿Borrar todo tu progreso?')){S=blank();save();location.hash='#/';route()}};
}

function route(){
  const [,r,a]=location.hash.slice(1).split('/');
  const key=r==='m'||!r?'':r;
  document.querySelectorAll('header a').forEach(x=>x.classList.toggle('on',x.dataset.r===key));
  scrollTo(0,0);
  if(!S.name)return home();
  r==='m'?mod(a):r==='evaluacion'?ev():r==='progreso'?prog():home();
}
addEventListener('hashchange',route);
route();

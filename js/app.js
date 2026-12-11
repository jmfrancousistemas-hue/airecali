{
const CATS=[
 {n:'Buena',c:'var(--g)',hex:'#2fa84f',lo:0,hi:50,clo:0,chi:12,txt:'Disfruta las actividades al aire libre.',sen:'Sin restricciones.'},
 {n:'Aceptable',c:'var(--y)',hex:'#e9c400',lo:51,hi:100,clo:12.1,chi:37,txt:'Calidad aceptable para la mayoría.',sen:'Si eres muy sensible, reduce el ejercicio intenso cerca de vías principales.'},
 {n:'Dañina para grupos sensibles',c:'var(--o)',hex:'#ff7a1a',lo:101,hi:150,clo:37.1,chi:55,txt:'Reduce el ejercicio intenso al aire libre.',sen:'Evita el ejercicio al aire libre y ten a mano tu medicamento. Cierra ventanas en horas pico.'},
 {n:'Dañina para la salud',c:'var(--r)',hex:'#e0312b',lo:151,hi:200,clo:55.1,chi:150,txt:'Evita el ejercicio al aire libre.',sen:'Permanece en interiores con ventanas cerradas. Consulta si tienes síntomas.'},
 {n:'Muy dañina para la salud',c:'var(--p)',hex:'#8a3fb5',lo:201,hi:300,clo:150.1,chi:250,txt:'Permanece en interiores.',sen:'Permanece en interiores y sigue las indicaciones de las autoridades.'},
 {n:'Peligrosa',c:'var(--m)',hex:'#7a2a1d',lo:301,hi:500,clo:250.1,chi:500,txt:'Emergencia: sigue las indicaciones oficiales.',sen:'Emergencia: sigue las indicaciones oficiales.'}];
const ica=c=>{const k=CATS.find(x=>c<=x.chi)||CATS.at(-1);const lo=k===CATS[0]?0:k.clo;return Math.round((k.hi-k.lo)/(k.chi-lo)*(c-lo)+k.lo)};
const cat=v=>CATS.find(x=>v<=x.hi)||CATS.at(-1);
// comunas: n, col,row (hex), base, traf, west
const C=[
[2,2,0,9,1.0,0.5],[4,3,0,10,0.8,0],[6,4,0,10,0.7,0],
[1,1,1,8,0.4,1.0],[3,2,1,11,1.2,0.5],[8,3,1,11,1.0,0],[5,4,1,10,0.7,0],[7,5,1,11,0.8,0],
[20,1,2,8,0.5,1.0],[9,2,2,11,1.1,0.4],[11,3,2,11,0.8,0],[12,4,2,12,0.8,0],[13,5,2,12,0.7,0],
[19,1,3,9,1.1,0.6],[10,2,3,10,1.0,0.4],[16,3,3,12,0.7,0],[15,4,3,12,0.8,0],[14,5,3,12,0.7,0],[21,6,3,12,0.8,0],
[18,1,4,8,0.6,0.9],[17,2,4,9,0.9,0.3],[22,2,5,7,0.4,0.5]];
const com=C.map(a=>({n:a[0],col:a[1],row:a[2],base:a[3],traf:a[4],west:a[5]}));
const byN=n=>com.find(c=>c.n===n);
const prof=h=>22*Math.exp(-((h-7.5)**2)/(2*1.3**2))+8*Math.exp(-((h-18.5)**2)/(2*1.8**2))+(h<5?2:0);
const fire=h=>h<9?0:45*Math.min(1,(h-9)/3);
const noise=(n,h)=>((Math.sin(n*12.9898+h*78.233)*43758.5453)%1+1)%1*2-1;
const S={hora:7,fuego:false,mi:19,view:'inicio',det:null,perfil:'sensible',seg:[19,1,20],can:{push:true,sms:false},reps:[
 {id:'R-014',tipo:'Quema de residuos',comuna:13,desc:'Quema de llantas en lote baldío.',hora:'06:40',est:'pendiente'},
 {id:'R-015',tipo:'Obra sin control de polvo',comuna:17,desc:'Movimiento de tierra sin humectar.',hora:'07:05',est:'pendiente'}],valid:{},log:[
 {f:'2026-12-09',t:'Excedencia ICA naranja 3 h en Comuna 3',c:'Tráfico de hora pico',e:'Cerrado'},
 {f:'2026-12-02',t:'Falla de transmisión nodo AC-41',c:'Batería',e:'Resuelto'}]};
// ---- Persistencia local (solo en este navegador) ----
const KEY='airecali:v1';
const KEEP=['mi','perfil','seg','can','reps','valid','log'];
try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved)for(const k of KEEP)if(k in saved)S[k]=saved[k]}catch(e){}
function save(){try{const o={};for(const k of KEEP)o[k]=S[k];localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
// Hora inicial = hora real de Cali
S.hora=new Date().getHours();
const pm=(c,h)=>{h=((h%24)+24)%24;return Math.max(2,c.base+c.traf*prof(h)+(S.fuego?c.west*fire(h):0)+noise(c.n,h))};
const pm3=(c,h)=>(pm(c,h)+pm(c,h-1)+pm(c,h-2))/3;
const f1=v=>v.toLocaleString('es-CO',{minimumFractionDigits:1,maximumFractionDigits:1});
const hh=h=>String(h).padStart(2,'0')+':00';
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const scr=document.getElementById('scr');

function hexMap(sel){
 const R=26,W=Math.sqrt(3)*R;let s='';
 for(const c of com){
  const x=40+c.col*W+(c.row%2?W/2:0),y=34+c.row*R*1.5;
  const v=ica(pm3(c,S.hora)),k=cat(v);
  const pts=[0,1,2,3,4,5].map(i=>{const a=Math.PI/180*(60*i-30);return (x+(R-1.5)*Math.cos(a)).toFixed(1)+','+(y+(R-1.5)*Math.sin(a)).toFixed(1)}).join(' ');
  s+=`<g class="t" tabindex="0" role="button" aria-label="Comuna ${c.n}, ICA ${v}, ${k.n}" data-c="${c.n}"><polygon points="${pts}" fill="${k.hex}" stroke="${c.n===sel?'#0b0b10':'var(--bg)'}" stroke-width="${c.n===sel?3:2}"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" font-weight="600" fill="#0b0b10">${c.n}</text></g>`;
 }
 return `<svg class="map" viewBox="0 0 ${80+7*W} 262" role="img" aria-label="Mapa esquemático del ICA por comuna"><text x="4" y="14" font-size="11" fill="var(--mute)">N ↑ · Oeste: cerros</text>${s}</svg>`;
}
function legend(){return '<div class="leg">'+CATS.slice(0,4).map(k=>`<span><i style="background:${k.hex}"></i>${k.n}</span>`).join('')+'</div>'}
function controls(){return `<div class="ctl"><label for="hr">Hora simulada: <strong id="hrv">${hh(S.hora)}</strong></label><input id="hr" type="range" min="0" max="23" value="${S.hora}"><div class="sw"><label for="fz">Simular incendio en ladera oeste</label><input id="fz" type="checkbox" ${S.fuego?'checked':''}></div></div>`}

function vInicio(){
 const c=byN(S.mi),p=pm3(c,S.hora),v=ica(p),k=cat(v);
 const sens=S.perfil==='sensible';
 return `<p class="sim" style="margin:4px 0 0">Datos simulados</p>
 <div class="hero" style="background:${k.hex}"><div class="row"><div><span class="chip">Tu comuna · ${c.n}</span><div class="ica">${v}</div><div class="cat">${k.n}</div></div><div style="text-align:right"><span class="chip">ICA preliminar 3 h</span><div style="margin-top:8px;font-weight:600">${f1(p)} µg/m³</div><div style="font-size:13px">PM2.5</div></div></div>
 <p style="margin:10px 0 0;font-size:15px">${sens?k.sen:k.txt}</p></div>
 ${controls()}
 <div class="sec">ICA por comuna</div>${hexMap(S.mi)}${legend()}
 <p class="sim">Toca una comuna para ver el detalle.</p>`;
}
function chart(c){
 const W=340,H=190,x0=30,y0=10,yb=160,max=Math.max(60,...Array.from({length:24},(_,h)=>pm(c,h)))*1.05;
 const X=h=>x0+h*(W-x0-8)/23,Y=v=>yb-v/max*(yb-y0);
 let bars='';for(let h=0;h<24;h++){const v=pm(c,h),k=cat(ica(v));bars+=`<rect x="${X(h)-5}" y="${Y(v)}" width="10" height="${yb-Y(v)}" rx="2" fill="${k.hex}" opacity="${h===S.hora?1:.55}"><title>${hh(h)}: ${f1(v)} µg/m³</title></rect>`}
 const t=[0,6,12,18,23].map(h=>`<text x="${X(h)}" y="${yb+16}" font-size="11" text-anchor="middle" fill="var(--mute)">${h}h</text>`).join('');
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="PM2.5 horario de la comuna ${c.n}"><line x1="${x0}" x2="${W-4}" y1="${Y(37)}" y2="${Y(37)}" stroke="var(--mute)" stroke-dasharray="4 3"/><text x="${W-4}" y="${Y(37)-4}" font-size="11" text-anchor="end" fill="var(--mute)">37 µg/m³ (norma 24 h)</text>${bars}${t}<line x1="${x0}" x2="${W-4}" y1="${yb}" y2="${yb}" stroke="var(--mute)"/></svg>`;
}
function vDetalle(){
 const c=byN(S.det),p=pm3(c,S.hora),v=ica(p),k=cat(v);
 const prom=Array.from({length:24},(_,h)=>pm(c,h)).reduce((a,b)=>a+b,0)/24;
 const q=80+Math.round(((c.n*37)%19));
 return `<button class="back" data-back>← Volver</button>
 <div class="hero" style="background:${k.hex}"><span class="chip">Comuna ${c.n}</span><div class="row"><div><div class="ica">${v}</div><div class="cat">${k.n}</div></div><div style="text-align:right;font-weight:600">${f1(p)} µg/m³<div style="font-size:13px;font-weight:400">promedio 3 h · ${hh(S.hora)}</div></div></div></div>
 <span class="badge">● Indicativo · sensor calibrado · ${q} % datos válidos</span>
 <div class="sec">Hoy, hora por hora</div>${chart(c)}
 <p style="font-size:14px;margin:4px 0">Promedio simulado de 24 h: <strong>${f1(prom)} µg/m³</strong> ${prom>15?'(sobre la guía OMS de 15)':'(bajo la guía OMS de 15)'}.</p>
 <div class="sec">Recomendaciones</div>
 <div class="rec"><strong>Población general:</strong> ${k.txt}</div>
 <div class="rec"><strong>Grupos sensibles:</strong> ${k.sen}</div>`;
}
function alertasActivas(){
 const out=[];for(const c of com){const v=ica(pm3(c,S.hora));if(v>=101)out.push({c,v})}return out.sort((a,b)=>b.v-a.v);
}
function vAlertas(){
 const act=alertasActivas().filter(a=>S.seg.includes(a.c.n));
 const all=alertasActivas();
 const list=act.length?act.map(a=>`<div class="al" style="border-left:6px solid ${cat(a.v).hex}"><b>Comuna ${a.c.n}: ICA ${a.v}, ${cat(a.v).n}</b>${S.perfil==='sensible'?cat(a.v).sen:cat(a.v).txt}<div class="sim">Preventiva · pendiente de validación del DAGMA</div></div>`).join(''):`<div class="al"><b>Sin alertas en tus comunas</b>${all.length?`Hay ${all.length} comuna(s) en naranja o peor en la ciudad.`:'Ninguna comuna supera ICA 100 a las '+hh(S.hora)+'.'}</div>`;
 const chips=com.slice().sort((a,b)=>a.n-b.n).map(c=>`<label><input type="checkbox" data-seg="${c.n}" ${S.seg.includes(c.n)?'checked':''}>${c.n}</label>`).join('');
 return `<div class="sec">Alertas activas · ${hh(S.hora)}</div>${list}
 <div class="sec">Perfil</div><div class="opt"><label><input type="radio" name="pf" value="general" ${S.perfil==='general'?'checked':''}>General</label><label><input type="radio" name="pf" value="sensible" ${S.perfil==='sensible'?'checked':''}>Sensible (asma, EPOC, niños, mayores, gestantes)</label></div>
 <div class="sec">Comunas que sigo</div><div class="opt">${chips}</div>
 <div class="sec">Canales</div><div class="sw"><label for="cpush">Notificación push</label><input id="cpush" type="checkbox" ${S.can.push?'checked':''}></div><div class="sw"><label for="csms">SMS (sin datos móviles)</label><input id="csms" type="checkbox" ${S.can.sms?'checked':''}></div>
 <p class="sim">Regla: ICA ≥ 101 durante 3 horas en una comuna seguida. El DAGMA valida antes de cualquier declaratoria oficial.</p>`;
}
let lastRep=null;
function vReportar(){
 const opts=com.slice().sort((a,b)=>a.n-b.n).map(c=>`<option value="${c.n}" ${c.n===S.mi?'selected':''}>Comuna ${c.n}</option>`).join('');
 return `<div class="sec">Reportar un evento</div><p class="sim" style="margin:0">Tu reporte ayuda a explicar los picos. Va al DAGMA para su verificación.</p>
 <form id="frm"><div class="f"><label for="rt">Tipo</label><select id="rt"><option>Quema de residuos</option><option>Incendio en cerros</option><option>Obra sin control de polvo</option><option>Vehículo con humo negro</option><option>Otro</option></select></div>
 <div class="f"><label for="rc">Comuna</label><select id="rc">${opts}</select></div>
 <div class="f"><label for="rd">Descripción</label><textarea id="rd" rows="3" placeholder="Qué ves y dónde, por ejemplo una dirección o un punto de referencia"></textarea></div>
 <div class="f"><label for="rf">Foto (opcional)</label><input id="rf" type="file" accept="image/*"></div>
 <button class="btn" type="submit">Enviar reporte</button></form>
 ${lastRep?`<div class="ok" role="status"><strong>Reporte ${esc(lastRep)} enviado.</strong> Puedes verlo en el Panel DAGMA como pendiente.</div>`:''}
 <p class="sim">Tu ubicación solo se publica agregada por comuna (Ley 1581 de 2012).</p>`;
}
function vPerfil(){
 const opts=com.slice().sort((a,b)=>a.n-b.n).map(c=>`<option value="${c.n}" ${c.n===S.mi?'selected':''}>Comuna ${c.n}</option>`).join('');
 return `<div class="sec">Mi comuna</div><select id="pmi">${opts}</select>
 <div class="sec">Accesibilidad</div><p style="font-size:14px">Los colores siempre van con número y texto de categoría. La app funciona en celulares de gama baja y las alertas pueden llegar por SMS.</p>
 <div class="sec">Otras vistas</div><p style="font-size:14px"><a href="#panel">Panel DAGMA</a> · <a href="#datos">Datos y método</a></p>
 <div class="sec">Sobre los datos</div><p style="font-size:14px">Los datos de sensores AireCali son <strong>indicativos</strong>. El cumplimiento de la norma lo verifican las estaciones oficiales del DAGMA y la CVC.</p>`;
}
function renderApp(){
 save();
 const m={inicio:vInicio,alertas:vAlertas,reportar:vReportar,perfil:vPerfil};
 scr.innerHTML=S.det?vDetalle():m[S.view]();
 document.getElementById('clock').textContent=hh(S.hora);
 document.querySelectorAll('.bnav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.go===S.view&&!S.det)));
}
document.querySelector('.bnav').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.view=b.dataset.go;S.det=null;lastRep=null;renderApp();scr.scrollTop=0});
scr.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='hr'){S.hora=+t.value;document.getElementById('hrv').textContent=hh(S.hora);const m=scr.querySelector('.map');m.outerHTML=hexMap(S.mi);const c=byN(S.mi),p=pm3(c,S.hora),v=ica(p),k=cat(v);const h=scr.querySelector('.hero');h.outerHTML=vInicio().match(/<div class="hero"[\s\S]*?<\/p><\/div>/)[0];document.getElementById('clock').textContent=hh(S.hora);renderPanel()}
});
scr.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='fz'){S.fuego=t.checked;if(S.fuego&&S.hora<11)S.hora=13;renderApp();renderPanel()}
 if(t.name==='pf'){S.perfil=t.value;renderApp()}
 if(t.dataset.seg){const n=+t.dataset.seg;S.seg=t.checked?[...S.seg,n]:S.seg.filter(x=>x!==n);renderApp()}
 if(t.id==='cpush')S.can.push=t.checked;
 if(t.id==='csms')S.can.sms=t.checked;
 if(t.id==='pmi'){S.mi=+t.value;renderApp()}
 if(t.id==='cpush'||t.id==='csms')save();
});
scr.addEventListener('click',e=>{
 const g=e.target.closest('.t');if(g){S.det=+g.dataset.c;renderApp();scr.scrollTop=0;return}
 if(e.target.closest('[data-back]')){S.det=null;renderApp()}
});
scr.addEventListener('keydown',e=>{const g=e.target.closest('.t');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();S.det=+g.dataset.c;renderApp()}});
scr.addEventListener('submit',e=>{
 e.preventDefault();
 const id='R-0'+(16+S.reps.length-2);
 S.reps.unshift({id,tipo:document.getElementById('rt').value,comuna:+document.getElementById('rc').value,desc:document.getElementById('rd').value||'Sin descripción',hora:hh(S.hora),est:'pendiente'});
 lastRep=id;renderApp();renderPanel();
});

// Panel
const OFI=[{id:'Transitoria EDB-Navarro',z:'Oriente',n:13},{id:'Base Aérea',z:'Nororiente',n:8},{id:'Univalle',z:'Sur',n:18},{id:'Compartir',z:'Oriente',n:21}];
const nodes=[];
OFI.forEach((o,i)=>nodes.push({id:o.id,tipo:'Referencia',n:o.n,q:[62,58,71,49].at(i),est:'baja'}));
for(let i=1;i<=66;i++){const c=com.at((i*7)%22);const r=(i*53)%100;nodes.push({id:'AC-'+String(i).padStart(2,'0'),tipo:'Sensor',n:c.n,q:r<6?0:r<12?68:85+(r%14),est:r<6?'falla':r<12?'deriva':'ok'})}
function renderPanel(){
 save();
 document.getElementById('p-hora').textContent=hh(S.hora);
 const sens=nodes.filter(x=>x.tipo==='Sensor'),okq=nodes.filter(x=>x.q>=75).length;
 const act=alertasActivas(),pend=S.reps.filter(r=>r.est==='pendiente').length;
 const kp=[
  {b:okq+' / '+nodes.length,s:'puntos con ≥ 75 % de datos válidos'},
  {b:sens.filter(x=>x.est==='ok').length,s:'sensores operando de 66'},
  {b:act.length,s:'comunas con ICA ≥ 101 a las '+hh(S.hora),hot:act.length>0},
  {b:pend,s:'reportes ciudadanos pendientes'}];
 document.getElementById('kpis').innerHTML=kp.map(k=>`<div class="kpi${k.hot?' hot':''}"><b>${k.b}</b><span>${k.s}</span></div>`).join('');
 const f=document.getElementById('fil').value;
 const rows=nodes.filter(x=>f==='todos'||x.est===f||(f==='baja'&&x.q<75)).slice(0,24);
 const lab={ok:'Operando',deriva:'Deriva de calibración',falla:'Sin transmisión',baja:'Sin dato representativo'};
 const col={ok:'var(--g)',deriva:'var(--o)',falla:'var(--r)',baja:'var(--o)'};
 document.querySelector('#tab tbody').innerHTML=rows.map(x=>{const c=byN(x.n),v=x.est==='falla'?null:pm3(c,S.hora)*(x.est==='deriva'?1.25:1);return `<tr><td><strong>${esc(x.id)}</strong></td><td>${x.tipo}</td><td>${x.n}</td><td>${v===null?'—':f1(v)}</td><td>${x.q} %<div class="qbar"><i style="width:${x.q}%;background:${x.q>=75?'var(--g)':'var(--o)'}"></i></div></td><td><span class="dot" style="background:${col[x.est]}"></span>${lab[x.est]}</td></tr>`}).join('')+(rows.length===24?`<tr><td colspan="6" class="sim">Se muestran 24 puntos. Usa el filtro para ver el resto.</td></tr>`:'');
 document.getElementById('pal').innerHTML=act.length?act.slice(0,5).map(a=>{const key=a.c.n+'-'+S.hora;const ok=S.valid[key];return `<div class="rep" style="border-left:6px solid ${cat(a.v).hex}"><strong>Comuna ${a.c.n} · ICA ${a.v}</strong> · ${cat(a.v).n}<div class="sim">Causa probable: ${a.c.west>0.3&&S.fuego?'incendio en ladera oeste':'tráfico de hora pico'}</div><div class="a">${ok?'<span class="badge">✓ Validada y difundida</span>':`<button class="btn2" data-val="${key}">Validar y difundir</button>`}</div></div>`}).join(''):'<p class="sim">Sin alertas por validar a esta hora.</p>';
 document.getElementById('prep').innerHTML=S.reps.map((r,i)=>`<div class="rep"><strong>${esc(r.id)} · ${esc(r.tipo)}</strong> · Comuna ${r.comuna} · ${esc(r.hora)}<div>${esc(r.desc)}</div><div class="a">${r.est==='pendiente'?`<button class="btn2" data-rv="${i}" data-e="verificado">Verificar</button><button class="btn2" data-rv="${i}" data-e="descartado">Descartar</button>`:`<span class="badge">${r.est==='verificado'?'✓ Verificado':'Descartado'}</span>`}</div></div>`).join('');
 document.getElementById('plog').innerHTML='<table><thead><tr><th>Fecha</th><th>Evento</th><th>Estado</th></tr></thead><tbody>'+S.log.map(l=>`<tr><td>${l.f}</td><td>${esc(l.t)}<div class="sim">${esc(l.c)}</div></td><td>${l.e}</td></tr>`).join('')+'</tbody></table>';
}
document.getElementById('fil').addEventListener('change',renderPanel);
document.getElementById('v-panel').addEventListener('click',e=>{
 const v=e.target.closest('[data-val]');if(v){S.valid[v.dataset.val]=true;const [n]=v.dataset.val.split('-');S.log.unshift({f:'2026-12-11',t:`Alerta ICA naranja validada en Comuna ${n} (${hh(S.hora)})`,c:S.fuego?'Incendio en ladera oeste':'Tráfico de hora pico',e:'Activo'});renderPanel();return}
 const r=e.target.closest('[data-rv]');if(r){S.reps[+r.dataset.rv].est=r.dataset.e;renderPanel()}
});
const modal=document.getElementById('modal');
document.getElementById('exp').addEventListener('click',()=>{
 const lines=['estacion;tipo;comuna;fecha_hora;pm25_ugm3;estado_dato'];
 nodes.slice(0,12).forEach(x=>{const c=byN(x.n);lines.push([x.id,x.tipo,x.n,'2026-12-11 '+hh(S.hora),x.est==='falla'?'':f1(pm3(c,S.hora)),x.tipo==='Referencia'?'preliminar':'indicativo'].join(';'))});
 document.getElementById('csv').textContent=lines.join('\n');modal.classList.add('on');document.getElementById('cp').focus();
});
document.getElementById('cl').addEventListener('click',()=>modal.classList.remove('on'));
modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('on')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')modal.classList.remove('on')});
document.getElementById('cp').addEventListener('click',async e=>{try{await navigator.clipboard.writeText(document.getElementById('csv').textContent);e.target.textContent='Copiado'}catch(err){e.target.textContent='No se pudo copiar'}});

document.getElementById('cuts').innerHTML=CATS.map(k=>`<tr><td><span class="dot" style="background:${k.hex}"></span>${k.n}</td><td>${k.lo}–${k.hi} · ${k===CATS[0]?0:Math.ceil(k.clo)}–${k.chi}</td></tr>`).join('');

function route(){
 const h=(location.hash||'#app').slice(1);const v=['app','panel','datos'].includes(h)?h:'app';
 for(const x of ['app','panel','datos']){document.getElementById('v-'+x).classList.toggle('on',x===v);const t=document.getElementById('t-'+x);if(x===v)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current')}
}
window.addEventListener('hashchange',route);
route();renderApp();renderPanel();

// ---- Aviso breve ----
const toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');document.body.appendChild(toast);
let tt;function notify(m){toast.textContent=m;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),2600)}

// ---- Instalación como app (PWA) ----
let deferred=null;const ib=document.getElementById('install');
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;ib.hidden=false});
ib.addEventListener('click',async()=>{if(!deferred)return;deferred.prompt();const r=await deferred.userChoice;if(r.outcome==='accepted')notify('AireCali se instaló en tu dispositivo');deferred=null;ib.hidden=true});
window.addEventListener('appinstalled',()=>{ib.hidden=true});

// ---- Service worker: funcionamiento sin conexión ----
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
}
window.addEventListener('offline',()=>notify('Sin conexión: AireCali sigue funcionando con datos simulados'));
}

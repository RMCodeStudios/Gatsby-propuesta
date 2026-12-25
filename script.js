/* ============ Ajustes del negocio: cambia solo esto ============ */
/* ==========================================================
   Hamburguesería Gatsby · lógica de la página
   1 Ajustes del negocio · 2 Utilidades · 3 Estado abierto/cerrado
   4 Horario · 5 Carta y pedido · 6 Reservas
   ========================================================== */

const NEGOCIO = 'Hamburguesería Gatsby';
const TELEFONO = '34000000000';          // WhatsApp con código de país, sin + ni espacios
const DIRECCION = 'Av. Ramón Pradera 12, 47009 Valladolid';
// Horario por día (0 = domingo). Minutos desde medianoche: [apertura, cierre]
const HORARIO = {
  1: [],
  2: [[780,960],[1200,1380]], 3: [[780,960],[1200,1380]], 4: [[780,960],[1200,1380]],
  5: [[780,990],[1200,1440]], 6: [[780,990],[1200,1440]],
  0: [[780,1020]]
};
const DIAS = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const PLATOS = [
  {id:1,c:'Hamburguesas',n:'La Gatsby',d:'Ternera 180 g, queso cheddar, bacon crujiente, cebolla caramelizada y salsa de la casa.',p:10.5,t:['rec']},
  {id:2,c:'Hamburguesas',n:'Clásica',d:'Ternera 180 g, lechuga, tomate, cebolla y queso. Sin sorpresas, siempre buena.',p:8.5},
  {id:3,c:'Hamburguesas',n:'Doble queso',d:'Doble carne, doble cheddar, pepinillos y mostaza suave.',p:11.5,t:['rec']},
  {id:4,c:'Hamburguesas',n:'Pollo crujiente',d:'Pechuga empanada, lechuga, mayonesa de lima y pepinillo.',p:9},
  {id:5,c:'Hamburguesas',n:'Veggie de garbanzos',d:'Hamburguesa de garbanzos y especias, rúcula, tomate y salsa de yogur.',p:9,t:['veg']},
  {id:6,c:'Para picar',n:'Patatas gajo',d:'Con piel, especiadas, con salsa a elegir.',p:4.5,t:['veg']},
  {id:7,c:'Para picar',n:'Aros de cebolla',d:'Rebozado crujiente, ocho unidades.',p:5,t:['veg']},
  {id:8,c:'Para picar',n:'Nuggets caseros',d:'Seis piezas de pollo con salsa barbacoa.',p:5.5},
  {id:9,c:'Para picar',n:'Patatas Gatsby',d:'Patatas con cheddar fundido, bacon y cebolleta.',p:6.5,t:['rec']},
  {id:10,c:'Menús',n:'Menú clásica',d:'Hamburguesa clásica, patatas y bebida.',p:11.5},
  {id:11,c:'Menús',n:'Menú La Gatsby',d:'La Gatsby, patatas gajo y bebida.',p:13.5,t:['rec']},
  {id:12,c:'Postres',n:'Brownie con helado',d:'Brownie templado de chocolate con bola de vainilla.',p:5.5,t:['veg']},
  {id:13,c:'Postres',n:'Tarta de queso',d:'Cremosa, al horno, con mermelada de frutos rojos.',p:5,t:['veg']},
  {id:14,c:'Bebidas',n:'Refresco',d:'Lata de 33 cl a elegir.',p:2.5,t:['veg']},
  {id:15,c:'Bebidas',n:'Cerveza de barril',d:'Caña bien tirada.',p:2.5,t:['veg']},
  {id:16,c:'Bebidas',n:'Batido de chocolate',d:'Con leche entera y nata.',p:4,t:['veg']}
];
const CATS = ['Hamburguesas','Para picar','Menús','Postres','Bebidas'];
/* ================================================================ */

/* ---------- 2. Utilidades ---------- */
/** Atajo para document.querySelector. */
const $ = (s,r=document)=>r.querySelector(s);
/** Formatea un número como euros: 9.5 -> "9,50 €". */
const money = n => n.toLocaleString('es-ES',{style:'currency',currency:'EUR'});
/** Construye el enlace de WhatsApp con el mensaje ya escrito. */
const wa = txt => 'https://wa.me/'+TELEFONO+'?text='+encodeURIComponent(txt);
/** Convierte minutos desde medianoche a "HH:MM": 780 -> "13:00". */
const hhmm = m => { m%=1440; return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'); };
/** Igual que hhmm, pero muestra 1440 (medianoche) como "00:00". */
const abre = (m) => (m===1440?'00:00':hhmm(m));
/** Abre WhatsApp en otra pestaña; si el navegador bloquea la ventana, navega en la misma. */
function enviar(url){
  // Mientras el teléfono sea el de prueba, en vez de abrir WhatsApp se explica cómo funcionará
  if(TELEFONO==='34000000000'){ alert('Así funciona en la versión real: este pedido llegaría directamente al WhatsApp del local, con todo el detalle ya escrito.\n\nPor ahora es una propuesta de diseño.'); return; }
  const w = window.open(url,'_blank','noopener'); if(!w) location.href = url; }

/* ---------- 3. Estado abierto / cerrado ---------- */
/** Mira la hora actual y escribe en la portada si el local está abierto
 *  o cuándo abre la próxima vez. Se repite cada minuto. */
function estado(){
  const now = new Date(), dow = now.getDay(), min = now.getHours()*60+now.getMinutes();
  const el = $('#status');
  const turno = (HORARIO[dow]||[]).find(([a,c])=>min>=a && min<c);
  if(turno){
    el.className='chip open'; el.textContent='Abierto ahora · cocina hasta las '+abre(turno[1]-30);
    return;
  }
  el.className='chip closed';
  const hoy = (HORARIO[dow]||[]).find(([a])=>a>min);
  if(hoy){ el.textContent='Cerrado ahora · abrimos hoy a las '+hhmm(hoy[0]); return; }
  for(let i=1;i<=7;i++){
    const d=(dow+i)%7, t=(HORARIO[d]||[])[0];
    if(t){ el.textContent='Cerrado ahora · abrimos '+(i===1?'mañana':'el '+DIAS[d].toLowerCase())+' a las '+hhmm(t[0]); return; }
  }
}
estado(); setInterval(estado,60000);

/* ---------- 4. Tabla de horario ---------- */
/** Rellena la tabla de horario (resalta el día de hoy) y el enlace de Google Maps. */
(function(){
  const hoy = new Date().getDay();
  const orden = [1,2,3,4,5,6,0];
  $('#hours').innerHTML = orden.map(d=>{
    const t=(HORARIO[d]||[]).map(([a,c])=>hhmm(a)+' – '+abre(c)).join(' y ') || 'Cerrado';
    return `<tr class="${d===hoy?'today':''}"><th scope="row">${DIAS[d]}</th><td>${t}</td></tr>`;
  }).join('');
  $('#mapLink').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(DIRECCION);
})();

/* ---------- 5. Carta y pedido ---------- */
/** cart guarda el pedido: clave = id del plato, valor = cantidad. */
const cart = new Map();
let cat = 'Hamburguesas';
$('#tabs').innerHTML = CATS.map(c=>`<button class="tab" role="tab" data-c="${c}">${c}</button>`).join('');
/** Dibuja la lista de platos según la categoría, el buscador y el filtro vegetariano. */
function pintarMenu(){
  const q = $('#q').value.trim().toLowerCase(), veg = $('#veg').checked;
  document.querySelectorAll('.tab').forEach(b=>b.setAttribute('aria-selected', String(!q && b.dataset.c===cat)));
  const lista = PLATOS.filter(p=>(q? (p.n+' '+p.d).toLowerCase().includes(q) : p.c===cat) && (!veg || (p.t||[]).includes('veg')));
  $('#menu').innerHTML = lista.length ? lista.map(p=>{
    const n = cart.get(p.id)||0;
    const tags = (p.t||[]).map(t=>t==='rec'?'<span class="tag rec">Favorito</span>':'<span class="tag">Vegetariano</span>').join('');
    return `<li class="dish"><span class="plate p-${p.c}" aria-hidden="true"></span><div class="d-main"><div class="d-name">${p.n}</div><p class="d-desc">${p.d}</p><div class="d-foot"><span class="d-price">${money(p.p)}</span>${tags}${n?`<div class="step"><button data-m="${p.id}" aria-label="Quitar ${p.n}">−</button><output>${n}</output><button data-a="${p.id}" aria-label="Añadir ${p.n}">+</button></div>`:`<button class="add" data-a="${p.id}">Añadir</button>`}</div></div></li>`;
  }).join('') : '<li class="empty">No hay platos con ese filtro. Prueba con otra búsqueda.</li>';
}
/** Devuelve {n: número de platos, t: total en euros} del pedido actual. */
function totales(){ let n=0,t=0; cart.forEach((q,id)=>{n+=q;t+=q*PLATOS.find(p=>p.id===id).p}); return {n,t}; }
/** Muestra u oculta la barra flotante del pedido y actualiza su texto. */
function pintarBarra(){
  const {n,t}=totales();
  $('#bar').classList.toggle('on', n>0);
  $('#barTxt').textContent = n+(n===1?' plato · ':' platos · ')+money(t);
}
/* Un solo escuchador de clics para: añadir (+), quitar (−) y cambiar de categoría. */
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-a]'), m=e.target.closest('[data-m]'), t=e.target.closest('.tab');
  if(a){ const id=+a.dataset.a; cart.set(id,(cart.get(id)||0)+1); pintarMenu(); pintarBarra(); const f=document.querySelector(`[data-a="${id}"]`); f&&f.focus(); }
  if(m){ const id=+m.dataset.m, q=(cart.get(id)||0)-1; q>0?cart.set(id,q):cart.delete(id); pintarMenu(); pintarBarra(); const f=document.querySelector(`[data-a="${id}"]`)||document.querySelector('.add'); f&&f.focus(); }
  if(t){ cat=t.dataset.c; $('#q').value=''; pintarMenu(); }
});
$('#q').addEventListener('input',pintarMenu);
$('#veg').addEventListener('change',pintarMenu);
pintarMenu(); pintarBarra();

/* Ventana con el resumen del pedido */
const dlg = $('#orderDlg');
/** Rellena la ventana del pedido con las líneas y el total. */
function pintarPedido(){
  $('#oLines').innerHTML = [...cart].map(([id,q])=>{const p=PLATOS.find(x=>x.id===id);return `<li><span>${q} × ${p.n}</span><span>${money(q*p.p)}</span></li>`}).join('');
  $('#oTotal').textContent = money(totales().t);
}
$('#openOrder').addEventListener('click',()=>{ pintarPedido(); $('#oErr').textContent=''; dlg.showModal(); });
$('#oClose').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{ if(e.target===dlg) dlg.close(); });
/* Al enviar: valida el nombre, arma el mensaje y abre WhatsApp. */
$('#orderForm').addEventListener('submit',e=>{
  e.preventDefault();
  const nombre=$('#oName').value.trim();
  if(!nombre){ $('#oErr').textContent='Escribe tu nombre para que sepamos de quién es el pedido.'; $('#oName').focus(); return; }
  const modo=document.querySelector('input[name=mode]:checked').value;
  const lineas=[...cart].map(([id,q])=>{const p=PLATOS.find(x=>x.id===id);return `- ${q} × ${p.n} (${money(q*p.p)})`}).join('\n');
  enviar(wa(`Hola, quiero hacer un pedido en ${NEGOCIO} ${modo}:\n${lineas}\nTotal: ${money(totales().t)}\nNombre: ${nombre}`));
  dlg.close();
});

/* ---------- 6. Reservas ---------- */
const fecha=$('#rDate'), slotsEl=$('#slots');
/** Fecha a formato "AAAA-MM-DD" (el que usa el input de fecha). */
const iso = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
fecha.min = fecha.value = iso(new Date());
let hora = '';
/** Simula horas ya completas (siempre las mismas para un mismo día).
 *  En una web real esto se cambiaría por las reservas reales. */
function completo(dia,min){ let h=0; for(const ch of dia) h=(h*31+ch.charCodeAt(0))%9973; return (h+min*7)%6===0; }
/** Genera los botones de hora de la fecha elegida: solo dentro del horario,
 *  sin horas pasadas (si es hoy) ni horas completas. */
function pintarHoras(){
  hora=''; slotsEl.innerHTML='';
  if(!fecha.value){ slotsEl.innerHTML='<p class="note">Elige una fecha para ver las horas.</p>'; return; }
  const [y,m,d]=fecha.value.split('-').map(Number), f=new Date(y,m-1,d), dow=f.getDay();
  const turnos=HORARIO[dow]||[];
  if(!turnos.length){ slotsEl.innerHTML='<p class="note">Ese día cerramos. Prueba con otro.</p>'; return; }
  const ahora=new Date(), esHoy=iso(ahora)===fecha.value, minAhora=ahora.getHours()*60+ahora.getMinutes();
  let html='';
  turnos.forEach(([a,c])=>{ for(let t=a;t<=c-60;t+=30){
    const off = (esHoy && t<minAhora+30) || completo(fecha.value,t);
    html+=`<button type="button" class="slot" data-h="${t}" aria-pressed="false" ${off?'disabled':''}>${hhmm(t)}</button>`;
  }});
  slotsEl.innerHTML=html;
  if(!slotsEl.querySelector('.slot:not(:disabled)')) slotsEl.insertAdjacentHTML('beforeend','<p class="note">No quedan horas libres ese día.</p>');
}
/* Elegir una hora: marca el botón pulsado y guarda la hora. */
slotsEl.addEventListener('click',e=>{
  const b=e.target.closest('.slot'); if(!b||b.disabled) return;
  slotsEl.querySelectorAll('.slot').forEach(s=>s.setAttribute('aria-pressed','false'));
  b.setAttribute('aria-pressed','true'); hora=hhmm(+b.dataset.h); $('#rErr').textContent='';
});
fecha.addEventListener('change',pintarHoras); pintarHoras();
/* Botones − y + del número de personas (mínimo 1, máximo 12). */
$('#pm').onclick=()=>{ const i=$('#rPers'); i.value=Math.max(1,(+i.value||1)-1); };
$('#pp').onclick=()=>{ const i=$('#rPers'); i.value=Math.min(12,(+i.value||1)+1); };
/* Al enviar la reserva: valida nombre, fecha y hora, y abre WhatsApp con los datos. */
$('#resForm').addEventListener('submit',e=>{
  e.preventDefault();
  const nombre=$('#rName').value.trim(), err=$('#rErr');
  if(!nombre){ err.textContent='Escribe tu nombre.'; $('#rName').focus(); return; }
  if(!fecha.value){ err.textContent='Elige una fecha.'; fecha.focus(); return; }
  if(!hora){ err.textContent='Elige una hora disponible.'; return; }
  const p=Math.min(12,Math.max(1,+$('#rPers').value||1)), nota=$('#rNote').value.trim();
  const [y,m,d]=fecha.value.split('-');
  enviar(wa(`Hola, quiero reservar una mesa en ${NEGOCIO}.\nNombre: ${nombre}\nPersonas: ${p}\nFecha: ${d}/${m}/${y}\nHora: ${hora}`+(nota?`\nComentarios: ${nota}`:'')));
});

/* ---------- 8. Hamburguesa que se separa por capas ---------- */
/** Al tocarla (o con Enter/Espacio) alterna entre capas juntas y separadas.
 *  Se separa sola una vez al cargar para que se vea la idea. */
const burger = $('#burger');
function capas(abierta){ burger.classList.toggle('open',abierta); burger.setAttribute('aria-pressed',abierta); }
if(burger){
  burger.addEventListener('click',()=>capas(!burger.classList.contains('open')));
  burger.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); burger.click(); }});
  setTimeout(()=>capas(true),900);
}

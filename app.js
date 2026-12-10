import { icon, hydrateIcons, materials } from '/shared.js';
hydrateIcons();
document.getElementById('year').textContent = new Date().getFullYear();
const iris = document.getElementById('iris-lines');
iris.innerHTML = Array.from({length:100}, (_,i) => {const a=i*Math.PI/50;const inner=55+(i%4)*4;return `<line x1="${280+Math.cos(a)*inner}" y1="${211+Math.sin(a)*inner}" x2="${280+Math.cos(a)*89}" y2="${211+Math.sin(a)*89}" stroke="${i%2?'#d1d9ad':'#3f7259'}" stroke-width="${i%3?'.7':'1.8'}" opacity=".46"/>`;}).join('');

let activeFilter='all', expanded=false;
const search=document.getElementById('search');
function renderMaterials(){
  const query=search.value.trim().toLocaleLowerCase('id');
  const filtered=materials.filter(m=>(activeFilter==='all'||m.category===activeFilter)&&`${m.title} ${m.desc} ${m.label} ${m.type}`.toLocaleLowerCase('id').includes(query));
  const showAll=expanded||query||activeFilter!=='all';
  document.getElementById('materials').innerHTML=(showAll?filtered:filtered.slice(0,3)).map(m=>`<article class="material"><a class="material-open" href="/lesson.html?id=${m.id}" aria-label="Buka ${m.type.toLowerCase()}: ${m.title}"><div class="material-visual" style="background:${m.bg}">${m.art}<span class="material-type">${icon(m.type==='Interaktif'?'mouse-pointer':'layers')}${m.type}</span><span class="visual-open">${icon('arrow-up-right')}</span></div><div class="material-body"><span class="material-category">${m.label}</span><h3>${m.title}</h3><p>${m.desc}</p><div class="material-meta">${icon('clock')}<span>${m.time}</span><span class="meta-right">${m.src?'Materi edukasi':'Materi contoh'}</span></div></div></a></article>`).join('');
  document.getElementById('empty-state').hidden=filtered.length>0;
  const more=document.getElementById('show-more');
  more.hidden=!!query||activeFilter!=='all';
  more.innerHTML=`${expanded?'Tampilkan lebih sedikit':'Lihat semua materi'} ${icon('arrow-down')}`;
  more.setAttribute('aria-expanded',String(expanded));
  document.getElementById('results-status').textContent=`${showAll?filtered.length:Math.min(3,filtered.length)} materi ditampilkan.`;
}
renderMaterials();
document.querySelector('.filters').addEventListener('click',e=>{
  const button=e.target.closest('[data-filter]'); if(!button)return;
  activeFilter=button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});
  renderMaterials();
});
search.addEventListener('input',renderMaterials);
document.getElementById('show-more').addEventListener('click',()=>{expanded=!expanded;renderMaterials();});
document.getElementById('reset-search').addEventListener('click',()=>{search.value='';document.querySelector('[data-filter="all"]').click();search.focus();});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();search.focus();search.scrollIntoView({block:'center'});}});
const menu=document.querySelector('.menu-toggle'),nav=document.getElementById('navigation');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Buka menu');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Tutup menu':'Buka menu');});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});

document.getElementById('hero-demo').addEventListener('click',()=>{location.href='/lesson.html?id=floaters-pvd';});

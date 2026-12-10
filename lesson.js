import { icon, hydrateIcons, materials } from '/shared.js';
hydrateIcons();
const content=document.getElementById('lesson-content');
const id=new URLSearchParams(location.search).get('id');
const current=materials.find(m=>m.id===id);
let slide=0;
function renderSlide(){
  const focusedControl=document.activeElement?.id;
  const [title,text,glyph]=current.slides[slide];
  content.innerHTML=`<h2 id="lesson-title" class="lesson-heading">${current.title}</h2><p class="lesson-desc">${current.desc}</p><div class="lesson-slide">${icon(glyph)}<h3>${title}</h3><p>${text}</p></div><div class="slide-navigation"><button class="icon-button" id="prev-slide" aria-label="Slide sebelumnya" ${slide===0?'disabled':''}>${icon('arrow-left')}</button><div class="slide-dots" aria-hidden="true">${current.slides.map((_,i)=>`<span class="${i===slide?'active':''}"></span>`).join('')}</div><span class="slide-count" role="status" aria-live="polite">${slide+1} / ${current.slides.length}</span><button class="icon-button" id="next-slide" aria-label="Slide berikutnya" ${slide===current.slides.length-1?'disabled':''}>${icon('arrow-right')}</button></div><p class="lesson-disclaimer">Contoh materi untuk preview desain. Informasi umum ini tidak menggantikan pemeriksaan dan saran dokter.</p>`;
  const prev=document.getElementById('prev-slide'),next=document.getElementById('next-slide');
  if(focusedControl==='prev-slide'||focusedControl==='next-slide'){
    const preferred=focusedControl==='prev-slide'?prev:next;
    (preferred.disabled?(preferred===prev?next:prev):preferred).focus();
  }
  prev.addEventListener('click',()=>{slide--;renderSlide();document.getElementById(slide===0?'next-slide':'prev-slide').focus();});
  next.addEventListener('click',()=>{slide++;renderSlide();document.getElementById(slide===current.slides.length-1?'prev-slide':'next-slide').focus();});
}
function renderInteractive(){
  content.innerHTML=`<h2 id="lesson-title" class="lesson-heading">Cahaya berubah, pupil merespons.</h2><p class="lesson-desc">Pupil adalah bukaan di tengah iris. Geser cahaya untuk melihat ilustrasi respons pupil.</p><div class="pupil-demo" id="pupil-demo"><div class="pupil-eye" aria-hidden="true"><div class="pupil-iris"><div class="pupil" id="pupil"></div></div></div><div class="light-control"><label for="light">Intensitas cahaya</label><input id="light" type="range" min="0" max="100" value="50" aria-describedby="light-output" /><div class="range-labels"><span>Redup</span><span>Terang</span></div><output id="light-output" for="light">Cahaya sedang · pupil berukuran sedang</output></div></div><p class="lesson-desc">Saat cahaya terang, pupil umumnya mengecil untuk membatasi cahaya yang masuk. Saat redup, pupil membesar. Iris mengatur perubahan ukuran ini.</p><p class="preview-note">Simulasi sederhana untuk ilustrasi, bukan alat pemeriksaan mata.</p><p class="lesson-disclaimer">Materi contoh untuk preview. Animasi HTML milik dokter dapat ditambahkan pada tahap pengembangan berikutnya.</p>`;
  document.getElementById('light').addEventListener('input',e=>{
    const value=Number(e.target.value),size=74-value*.52;
    const pupil=document.getElementById('pupil');pupil.style.width=`${size}px`;pupil.style.height=`${size}px`;
    document.getElementById('pupil-demo').style.background=`hsl(82 25% ${75+value*.16}%)`;
    document.getElementById('light-output').textContent=value<35?'Cahaya redup · pupil membesar':value>65?'Cahaya terang · pupil mengecil':'Cahaya sedang · pupil berukuran sedang';
  });
}

if(!current){
  document.title='Materi tidak ditemukan — Ophtal Education';
  content.innerHTML='<h2 class="lesson-heading">Materi tidak ditemukan.</h2><p class="lesson-desc">Kembali ke daftar untuk memilih materi lain.</p>';
}else{
  document.title=`${current.title} — Ophtal Education`;
  document.getElementById('bar-title').textContent=current.title;
  if(current.src){
    document.body.classList.add('is-embed');
    content.remove();
    const frame=document.createElement('iframe');
    frame.className='lesson-frame';
    frame.src=current.src;
    frame.title=`${current.title} — edukasi pasien interaktif`;
    frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
    frame.referrerPolicy='no-referrer';
    document.body.append(frame);
  }else if(current.type==='Interaktif')renderInteractive();
  else renderSlide();
}
document.addEventListener('keydown',e=>{if(current?.type!=='Carousel'||current.src)return;if(e.key==='ArrowRight'&&slide<current.slides.length-1){slide++;renderSlide();}if(e.key==='ArrowLeft'&&slide>0){slide--;renderSlide();}});
let touchX=0;
document.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].screenX;},{passive:true});
document.addEventListener('touchend',e=>{if(current?.type!=='Carousel'||current.src)return;const d=e.changedTouches[0].screenX-touchX;if(Math.abs(d)>55){const t=slide+(d<0?1:-1);if(t>=0&&t<current.slides.length){slide=t;renderSlide();}}},{passive:true});

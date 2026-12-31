import './style.css';

const KEY = 'cinetrack-library-v1';
const sample = [
  {id:crypto.randomUUID(),title:'Interstellar',year:2014,type:'movie',status:'watched',rating:9.5,genre:'خيال علمي',poster:'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',notes:'تجربة سينمائية عظيمة.',date:'2026-01-10'},
  {id:crypto.randomUUID(),title:'Breaking Bad',year:2008,type:'series',status:'watched',rating:10,genre:'جريمة · دراما',poster:'https://image.tmdb.org/t/p/w500/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg',notes:'من أفضل المسلسلات.',date:'2026-02-03'},
  {id:crypto.randomUUID(),title:'Dune: Part Two',year:2024,type:'movie',status:'planned',rating:0,genre:'خيال علمي · مغامرة',poster:'https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',notes:'',date:''}
];
let items = JSON.parse(localStorage.getItem(KEY) || 'null') || sample;
let filter = 'all', query = '', editing = null;
const $ = s => document.querySelector(s);
const save = () => localStorage.setItem(KEY, JSON.stringify(items));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const avg = items.filter(x=>x.status==='watched' && x.rating>0);
const stats = () => ({all:items.length,watched:items.filter(x=>x.status==='watched').length,planned:items.filter(x=>x.status==='planned').length,avg:avg.length?(avg.reduce((a,x)=>a+x.rating,0)/avg.length).toFixed(1):'—'});
function render(){
 const s=stats();
 const shown=items.filter(x=>(filter==='all'||x.status===filter||x.type===filter)&&(`${x.title} ${x.genre}`.toLowerCase().includes(query.toLowerCase())));
 $('#app').innerHTML=`
 <header class="top"><div class="brand"><div class="logo">✦</div><div><b>CineTrack</b><small>مكتبتي السينمائية</small></div></div><button class="icon-btn" id="export" title="تصدير نسخة احتياطية">⇩</button></header>
 <main>
 <section class="hero"><div class="hero-copy"><span class="eyebrow">مساحتك الخاصة للأفلام والمسلسلات</span><h1>كل ما شاهدته،<br><em>وكل ما ينتظرك.</em></h1><p>رتّب مشاهداتك، سجّل تقييماتك، وخلّي اختياراتك القادمة بمكان واحد.</p><button class="primary" id="add">＋ إضافة عمل جديد</button></div><div class="hero-art"><div class="orb"></div><div class="ticket">CINE<br><strong>TRACK</strong><small>YOUR STORY</small></div></div></section>
 <section class="stats"><div class="stat"><span>كل المكتبة</span><b>${s.all}</b><small>عمل</small></div><div class="stat"><span>تمت مشاهدته</span><b>${s.watched}</b><small>عمل</small></div><div class="stat"><span>قائمتي لاحقاً</span><b>${s.planned}</b><small>عمل</small></div><div class="stat"><span>متوسط التقييم</span><b>${s.avg}<i>★</i></b><small>من 10</small></div></section>
 <section class="library"><div class="section-head"><div><span class="eyebrow">مجموعتك</span><h2>مكتبتي</h2></div><label class="search">⌕ <input id="search" placeholder="ابحث عن فيلم أو مسلسل..." value="${esc(query)}"></label></div>
 <nav class="filters">${[['all','الكل'],['watched','شاهدته'],['planned','سأشاهده'],['movie','أفلام'],['series','مسلسلات']].map(([v,t])=>`<button data-filter="${v}" class="${filter===v?'active':''}">${t}</button>`).join('')}</nav>
 <div class="grid">${shown.length?shown.map(card).join(''):`<div class="empty"><span>✧</span><b>ماكو نتائج هنا</b><small>جرّب تغيّر البحث أو أضف عملاً جديداً.</small></div>`}</div></section>
 <footer>صُنعت لتكون مكتبتك السينمائية الخاصة <span>✦</span> بياناتك محفوظة على جهازك</footer>
 </main>
 <div class="modal-wrap ${editing!==null?'open':''}" id="modal"><form class="modal" id="form"><div class="modal-head"><div><span class="eyebrow">أضف إلى مجموعتك</span><h2>${editing?'تعديل العمل':'عمل جديد'}</h2></div><button type="button" class="close" id="close">×</button></div>
 <label>اسم الفيلم أو المسلسل<input name="title" required maxlength="100" placeholder="مثلاً: The Dark Knight"></label>
 <div class="form-row"><label>النوع<select name="type"><option value="movie">فيلم</option><option value="series">مسلسل</option></select></label><label>سنة الإصدار<input name="year" type="number" min="1888" max="2100" placeholder="2024"></label></div>
 <div class="form-row"><label>الحالة<select name="status"><option value="watched">شاهدته</option><option value="planned">سأشاهده</option></select></label><label>التقييم (من 10)<input name="rating" type="number" min="0" max="10" step=".1" placeholder="0 - 10"></label></div>
 <label>التصنيف<input name="genre" placeholder="دراما، أكشن، خيال علمي..."></label>
 <label>رابط صورة البوستر<input name="poster" type="url" placeholder="https://..."></label>
 <label>ملاحظاتك<textarea name="notes" rows="3" placeholder="رأيك أو ملاحظاتك..."></textarea></label>
 <div class="modal-actions"><button class="primary" type="submit">حفظ العمل</button><button class="secondary" type="button" id="cancel">إلغاء</button></div></form></div>`;
 bind();
}
function card(x){return `<article class="card"><div class="poster">${x.poster?`<img src="${esc(x.poster)}" alt="${esc(x.title)}" loading="lazy" onerror="this.remove()">`:`<div class="no-poster">✦<small>CINETRACK</small></div>`}<span class="badge">${x.status==='watched'?'تمت المشاهدة':'للمشاهدة'}</span><button class="more" data-edit="${x.id}" aria-label="تعديل">···</button></div><div class="card-info"><div class="card-title"><h3>${esc(x.title)}</h3>${x.rating?`<b class="rating">★ ${Number(x.rating).toFixed(1)}</b>`:''}</div><p>${esc(x.year||'—')} <i>•</i> ${x.type==='movie'?'فيلم':'مسلسل'} <i>•</i> ${esc(x.genre||'بدون تصنيف')}</p><div class="card-actions"><button data-edit="${x.id}">تعديل</button><button data-toggle="${x.id}">${x.status==='watched'?'إعادته للقائمة':'تحديد كمشاهد'}</button><button class="danger" data-delete="${x.id}">حذف</button></div></div></article>`}
function bind(){
 $('#add').onclick=()=>openForm(); $('#close').onclick=$('#cancel').onclick=closeForm;
 $('#search').oninput=e=>{query=e.target.value;const pos=e.target.selectionStart;render();$('#search').focus();$('#search').setSelectionRange(pos,pos)};
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render()});
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openForm(b.dataset.edit));
 document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{if(confirm('تحذف هذا العمل من مكتبتك؟')){items=items.filter(x=>x.id!==b.dataset.delete);save();render()}});
 document.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>{const x=items.find(x=>x.id===b.dataset.toggle);x.status=x.status==='watched'?'planned':'watched';if(x.status==='planned')x.rating=0;save();render()});
 $('#form').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));d.year=Number(d.year)||'';d.rating=d.status==='watched'?Math.min(10,Math.max(0,Number(d.rating)||0)):0; if(editing){Object.assign(items.find(x=>x.id===editing),d)}else items.unshift({id:crypto.randomUUID(),...d,date:new Date().toISOString().slice(0,10)});save();editing=null;render()};
 $('#export').onclick=()=>{const blob=new Blob([JSON.stringify(items,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='cinetrack-backup.json';a.click();URL.revokeObjectURL(a.href)};
}
function openForm(id){editing=id||null;render();const f=$('#form');if(id){const x=items.find(x=>x.id===id);for(const [k,v] of Object.entries(x))if(f.elements[k])f.elements[k].value=v}$('#modal').classList.add('open')}
function closeForm(){editing=null;render()}
render();
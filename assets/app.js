
const toggle=document.querySelector('.nav-toggle');
const nav=document.querySelector('.nav');
if(toggle&&nav){toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'×':'☰'});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.textContent='☰'}))}
document.querySelectorAll('.filter-btn').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');const cat=btn.dataset.filter;document.querySelectorAll('[data-category]').forEach(card=>{card.hidden=cat!=='all'&&card.dataset.category!==cat})}));
const form=document.querySelector('#booking-form');
if(form){
const date=form.querySelector('[type=date]'),now=new Date();
date.min=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
form.querySelector('[type=tel]').pattern='[+0-9 ()\\-]{10,20}';
form.querySelectorAll('label').forEach((l,i)=>l.htmlFor=l.nextElementSibling.id='field'+i);
form.onsubmit=e=>{
 e.preventDefault();
 const body=Array.from(form.querySelectorAll('input,select'),el=>el.previousElementSibling.textContent+' — '+el.value).join('\n');
 const n=form.querySelector('.notice'),a=document.createElement('a');
 a.href='mailto:hello@lumi-studio.ru?subject=LUMI&body='+encodeURIComponent(body);
 a.textContent='Открыть в почте ↗';n.style.whiteSpace='pre-line';n.replaceChildren(body+'\n',a);n.classList.add('show');
};
form.oninput=()=>form.querySelector('.notice').replaceChildren();
}
const modal=document.createElement('dialog');
modal.innerHTML='<button aria-label="Закрыть">×</button><img alt="">';
document.body.append(modal);
modal.onclick=()=>modal.close();
document.querySelectorAll('.zoom').forEach(a=>a.onclick=e=>{
 e.preventDefault();const pic=a.querySelector('img');modal.lastChild.src=pic.src;modal.lastChild.alt=pic.alt;modal.showModal();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))toggle.click()});

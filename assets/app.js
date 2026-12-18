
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
const local=location.origin==='http://127.0.0.1:3197',key='lumi-plan-v1',n=form.querySelector('.notice'),btn=form.querySelector('[type=submit]');
const [eventType,person,phone,email]=form.querySelectorAll('select,input');
phone.removeAttribute('pattern');
document.getElementById('storageInfo').textContent='Учебная запись. Используйте вымышленные контакты. '+(local?'Сохранение на этом компьютере.':'Сохранение только в этом браузере.');
const value=()=>{
 const a={day:date.value,details:{event:eventType.value,name:person.value.trim(),phone:phone.value.trim(),email:email.value.trim()}};
 for(const k of ['room','hour','hours','gear'])a[k]=Number(form.elements[k].value);
 a.total=([0,1800,2000,2200][a.room]+[0,500,200,400][a.gear])*a.hours;return a;
};
function update(){
 const a=value();document.getElementById('estimate').textContent='Аренда: '+a.total.toLocaleString('ru-RU')+' ₽';
 n.replaceChildren();n.classList.remove('show');btn.disabled=false;
}
form.oninput=update;update();
form.onsubmit=async e=>{
 e.preventDefault();const a=value();btn.disabled=true;n.classList.add('show');n.style.fontSize='16px';
 try{
 if(!a.details.name||![10,11].includes(phone.value.replace(/\D/g,'').length)||!/^[+0-9 ()-]+$/.test(phone.value))throw Error('Проверьте имя и телефон. Нужно 10 или 11 цифр.');
 if(new Date(a.day+'T'+a.hour+':00')<=new Date())throw Error('Выберите будущее время.');
 if(a.hour+a.hours>21)throw Error('Съёмка должна закончиться не позднее 21:00.');
 if(local){
 const res=await fetch('/api/rentals',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)});
 const saved=await res.json();if(!res.ok)throw Error(saved.error);
 if(!saved.details){try{localStorage.setItem('lumi-contact-'+saved.id,JSON.stringify(a.details))}catch{}}
 }else{
 const rows=JSON.parse(localStorage.getItem(key)||'[]');
 if(rows.some(b=>a.day===b.day&&(a.room===b.room||(a.gear&&a.gear===b.gear))&&a.hour<b.hour+b.hours&&b.hour<a.hour+a.hours))throw Error('Зал или оборудование уже заняты. Измените время или зал.');
 rows.push({...a,id:Date.now()});localStorage.setItem(key,JSON.stringify(rows));
 }
 const link=document.createElement('a');link.href='admin.html?v=3';link.textContent='Открыть расписание →';link.style.textDecoration='underline';
 n.replaceChildren('Сохранено на '+a.day.split('-').reverse().join('.')+' с '+a.hour+':00 до '+(a.hour+a.hours)+':00. ',link);
 }catch(err){btn.disabled=false;n.textContent=err.message}
 n.scrollIntoView({block:'nearest'});
};
}
const modal=document.createElement('dialog');
modal.innerHTML='<button aria-label="Закрыть">×</button><img alt="">';
document.body.append(modal);
modal.onclick=()=>modal.close();
document.querySelectorAll('.zoom').forEach(a=>a.onclick=e=>{
 e.preventDefault();const pic=a.querySelector('img');modal.lastChild.src=pic.src;modal.lastChild.alt=pic.alt;modal.showModal();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))toggle.click()});

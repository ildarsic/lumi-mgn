(()=>{
const el=id=>document.getElementById(id),form=el('plan'),f=form.elements;
const server=location.origin==='http://127.0.0.1:3197',key='lumi-plan-v1';
const read=()=>JSON.parse(localStorage.getItem(key)||'[]');
const room=[0,1800,2000,2200],gear=[0,500,200,400];
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const now=new Date();f.day.min=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
f.day.value=new Date(+now-now.getTimezoneOffset()*60000+86400000).toISOString().slice(0,10);
for(let i=10;i<21;i++)f.hour.add(new Option(i+':00',i));
el('mode').textContent=server?'Локальная база SQLite. Изменения сохраняются на компьютере.':'Учебный план хранится в этом браузере. Студия не получает бронирование.';
const data=()=>({room:+f.room.value,gear:+f.gear.value,day:f.day.value,hour:+f.hour.value,hours:+f.hours.value});
async function api(method,path='',body){
 const res=await fetch('/api/rentals'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const result=await res.json();if(!res.ok)throw Error(result.error);return result;
}
async function show(){
 const a=data(),total=(room[a.room]+gear[a.gear])*a.hours;
 el('sum').textContent=money(total);
 el('rate').textContent=a.hour+':00 — '+(a.hour+a.hours)+':00 · '+money(room[a.room])+' за зал + '+money(gear[a.gear])+' за оборудование в час';
 const list=el('schedule');
 try{
 const rows=server?await api('GET','?day='+a.day):read().filter(b=>b.day===a.day);
 if(f.day.value!==a.day)return;
 list.textContent=rows.length?'':'На эту дату записей пока нет.';
 for(const b of rows.sort((a,b)=>a.hour-b.hour)){
 const div=document.createElement('div');div.className='entry';
 div.textContent=b.hour+':00 — '+(b.hour+b.hours)+':00  ·  '+f.room.options[b.room-1].text+'  ·  '+f.gear.options[b.gear].text.split(' ·')[0]+'  ·  '+money(b.total);
 const btn=document.createElement('button');btn.textContent='Убрать';
 btn.onclick=async()=>{try{if(server)await api('DELETE','/'+b.id);else localStorage.setItem(key,JSON.stringify(read().filter(x=>x.id!==b.id)));el('feedback').textContent='Запись удалена';show()}catch(e){el('feedback').textContent=e.message}};
 div.append(btn);list.append(div);
 }
 }catch(e){list.textContent=e.message}
}
form.onchange=()=>{el('feedback').textContent='';show()};
form.onsubmit=async e=>{
 e.preventDefault();const a=data();
 try{
 if(a.hour+a.hours>21)throw Error('Выберите время окончания до 21:00 включительно.');
 if(new Date(a.day+'T'+a.hour+':00')<=new Date())throw Error('Выберите будущее время.');
 if(server)await api('POST','',a);
 else{
 const rows=read();
 if(rows.some(b=>a.day===b.day&&(a.room===b.room||(a.gear&&a.gear===b.gear))&&a.hour<b.hour+b.hours&&b.hour<a.hour+a.hours))throw Error('Зал или оборудование уже заняты.');
 rows.push({...a,id:Date.now(),total:(room[a.room]+gear[a.gear])*a.hours});
 localStorage.setItem(key,JSON.stringify(rows));
 }
 el('feedback').textContent='Добавлено в расписание';show();
 }catch(e){el('feedback').textContent=e.message}
};
show();
})();

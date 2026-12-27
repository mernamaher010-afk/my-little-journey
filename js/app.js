const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const today=()=>{let d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>Number(x)||0;
const defaults={meals:[],water:0,sleep:'',exercise:'',notes:''};

window.App={
user:null,days:{},measurements:[],settings:{},date:today(),page:'home',

notify(t){
$('#toast').textContent=t;
setTimeout(()=>$('#toast').textContent='',3500)
},

showAuth(){
$('#auth').hidden=false;
$('#app').hidden=true;
$('#loader').hidden=true;
$('#loader').style.display='none';
},

showApp(){
$('#auth').hidden=true;
$('#app').hidden=false;
$('#loader').hidden=true;
$('#loader').style.display='none';
this.navigate('home')
},

async load(){
const [days,settings,m]=await Promise.all([
Storage.getDays(),
Storage.getSettings(),
Storage.getMeasurements()
]);
this.days=Object.fromEntries(days.map(x=>[x.date,x]));
this.settings=settings?.data||{};
this.measurements=m.sort((a,b)=>b.date.localeCompare(a.date));
},

async start(){
this.bind();
if(!window.sb){
this.showAuth();
this.notify('الاتصال غير متاح');
return
}
try{
let s=await auth.getSession();
if(s){
this.user=s.user;
await this.load();
this.showApp()
}else this.showAuth();

auth.onChange((e,s)=>{
if(e==='SIGNED_OUT'){
this.user=null;
this.showAuth()
}else if(e==='SIGNED_IN'&&s&&this.user?.id!==s.user.id){
setTimeout(async()=>{
try{
this.user=s.user;
await this.load();
this.showApp()
}catch(err){this.notify(err.message)}
},0)
}else if(e==='PASSWORD_RECOVERY'){
$('#auth').hidden=false;
$$('.auth-form').forEach(f=>f.hidden=f.id!=='new-password-form')
}
})
}catch(e){
this.showAuth();
this.notify(e.message)
}
},

navigate(p){
this.page=p;
$$('[data-page]').forEach(x=>x.hidden=x.dataset.page!==p);
$('#back-btn').hidden=p==='home';
this.render()
},

day(d=this.date){
return {...defaults,...(this.days[d]?.data||{})}
},

async saveDay(data,completed=this.days[this.date]?.completed||false){
try{
this.days[this.date]=await Storage.saveDay(this.date,data,completed);
this.notify('اتحفظ 🤍');
this.render()
}catch(e){
this.notify('الحفظ فشل: '+e.message)
}
},

totals(d){
return (d.meals||[]).reduce((a,m)=>({
c:a.c+num(m.calories),
p:a.p+num(m.protein)
}),{c:0,p:0})
},

render(){
let d=this.day(),t=this.totals(d);
$('#today-line').textContent=`${this.date} · ${t.c} سعر · ${t.p} جم بروتين · ${d.water} أكواب`;
$('#account-email').textContent=this.user?.email||'';
$('#journey-name').textContent=this.settings.journey_name||'My Little Journey';

if(this.page==='today')this.openDay(this.date);

if(this.page==='challenge'){
let start=new Date(this.settings.start_date||today());
let n=num(this.settings.duration)||180;
$('#duration-label').textContent=n;
$('#days-grid').innerHTML='';
let done=0;

for(let i=0;i<n;i++){
let dt=new Date(start);
dt.setDate(dt.getDate()+i);
let key=dt.toISOString().slice(0,10);
let row=this.days[key];
if(row?.completed)done++;
let b=document.createElement('button');
b.className=row?.completed?'s-done':row?'s-logged':key===today()?'s-today':'s-empty';
b.textContent=i+1;
b.title=key;
b.onclick=()=>{
this.date=key;
this.navigate('today')
};
$('#days-grid').append(b)
}
$('#challenge-summary').textContent=`${done} من ${n} يوم مكتمل`;
$('#challenge-bar').style.width=100*done/n+'%'
}

if(this.page==='measurements'){
let f=$('#measure-form');
if(!f.date.value)f.date.value=today();

$('#measure-history').innerHTML=this.measurements.map(x=>`
<p>${esc(x.date)} — ${num(x.data.weight)} كجم
<button type="button" data-edit="${esc(x.date)}">تعديل</button></p>
`).join('')||'مفيش قياسات لسه';

$('#weight-summary').textContent=this.measurements.length?
'آخر وزن: '+this.measurements[0].data.weight+' كجم':'سجلي أول قياس';

for(let id of ['compare-a','compare-b']){
$('#'+id).innerHTML=this.measurements.map(x=>`
<option value="${esc(x.date)}">${esc(x.date)}</option>
`).join('')
}
}

if(this.page==='settings'){
let f=$('#settings-form');
Object.entries(this.settings).forEach(([k,v])=>{
let el=f.elements[k];
if(el)el.type==='checkbox'?el.checked=!!v:el.value=v
})
}

if(this.page==='journey'){
let m=[...this.measurements].reverse();
let lost=m.length?num(m[0].data.weight)-num(m[m.length-1].data.weight):0;
$('#journey-message').textContent=`نزلتي ${Math.max(0,lost).toFixed(1)} كجم من أول قياس`;
$('#game').textContent='🌳 ☁️ 🚶‍♀️ 🌸 🏡';
$('#station-log').textContent='كل 5 كجم محطة جديدة'
}

if(this.page==='statistics'){
$('#stats-cards').textContent=`عدد القياسات: ${this.measurements.length} · الأيام المكتملة: ${Object.values(this.days).filter(x=>x.completed).length}`
}

if(this.page==='rewards'){
$('#rewards-list').textContent='هديتك تستناكي عند كل محطة 5 كجم 🎁'
}
},

openDay(date){
this.date=date;
let d=this.day();
$('#day-title').textContent=date;

$('#day-body').innerHTML=`
<h3>الوجبات</h3>
<div id="meals"></div>
<button type="button" id="add-meal">+ وجبة</button>
<label>المياه<input name="water" type="number" min="0" value="${num(d.water)}"></label>
<label>النوم (ساعات)<input name="sleep" type="number" min="0" max="24" step=".5" value="${esc(d.sleep)}"></label>
<label>الرياضة<input name="exercise" value="${esc(d.exercise)}"></label>
<label>ملاحظات<textarea name="notes">${esc(d.notes)}</textarea></label>`;

$('#day-form').elements.completed.checked=!!this.days[date]?.completed;
(d.meals||[]).forEach(m=>this.meal(m));
$('#add-meal').onclick=()=>this.meal();

if(!$('#day-dialog').open)$('#day-dialog').showModal()
},

meal(m={}){
let r=document.createElement('div');
r.className='meal-row';

r.innerHTML=`
<select name="type">
<option value="breakfast">فطار</option>
<option value="lunch">غدا</option>
<option value="dinner">عشا</option>
<option value="snack">سناك</option>
</select>
<input name="food" placeholder="اسم الأكل" value="${esc(m.name)}" required>
<input name="calories" type="number" min="0" placeholder="سعرات" value="${esc(m.calories??'')}">
<input name="protein" type="number" min="0" placeholder="بروتين" value="${esc(m.protein??'')}">
<button type="button">حذف</button>`;

r.querySelector('select').value=m.type||'snack';
r.querySelector('button').onclick=()=>r.remove();
$('#meals').append(r)
},

bind(){
document.addEventListener('click',e=>{
let b=e.target.closest('[data-go]');
if(b)this.navigate(b.dataset.go);

if(e.target.closest('#back-btn'))this.navigate('home');

if(e.target.closest('[data-close]'))$('#day-dialog').close();

let a=e.target.closest('[data-auth]');
if(a)$$('.auth-form').forEach(f=>f.hidden=f.id!==a.dataset.auth);

let ed=e.target.closest('[data-edit]');
if(ed){
let x=this.measurements.find(m=>m.date===ed.dataset.edit);
if(x){
let f=$('#measure-form');
f.date.value=x.date;
Object.entries(x.data).forEach(([k,v])=>{
if(f.elements[k]&&f.elements[k].type!=='file')f.elements[k].value=v
});
f.scrollIntoView()
}
}
});

$$('.auth-form').forEach(f=>f.onsubmit=async e=>{
e.preventDefault();
let v=Object.fromEntries(new FormData(f));
try{
if(f.id==='login-form')await auth.signIn(v.email,v.password);

if(f.id==='signup-form'){
let r=await auth.signUp(v.email,v.password);
this.notify(r.session?'تم إنشاء الحساب':'راجعي الإيميل للتأكيد')
}

if(f.id==='reset-form'){
await auth.resetPassword(v.email);
this.notify('راجعي إيميلك')
}

if(f.id==='new-password-form'){
let {error}=await sb.auth.updateUser({password:v.password});
if(error)throw error;
this.notify('اتحفظ الباسورد')
}
}catch(err){this.notify(err.message)}
});

$('#logout-btn').onclick=()=>auth.signOut().catch(e=>this.notify(e.message));

$('#day-form').onsubmit=async e=>{
e.preventDefault();
let f=e.target;

let meals=$$('.meal-row').map(r=>({
type:r.querySelector('[name=type]').value,
name:r.querySelector('[name=food]').value,
calories:num(r.querySelector('[name=calories]').value),
protein:num(r.querySelector('[name=protein]').value)
}));

let v=Object.fromEntries(new FormData(f));

await this.saveDay({
meals,
water:num(v.water),
sleep:v.sleep,
exercise:v.exercise,
notes:v.notes
},f.elements.completed.checked)
};

$('#measure-form').onsubmit=async e=>{
e.preventDefault();
let f=e.target;
let v=Object.fromEntries(new FormData(f));
delete v.id;
let date=v.date;
delete v.date;

for(let k of ['photo_front','photo_side','photo_back'])delete v[k];

try{
await Storage.saveMeasurement(date,v);
await this.load();
this.notify('القياسات اتحفظت');
this.render()
}catch(err){this.notify(err.message)}
};

$('#settings-form').onsubmit=async e=>{
e.preventDefault();
let v=Object.fromEntries(new FormData(e.target));
v.motion=e.target.elements.motion.checked;

try{
await Storage.saveSettings(v);
await this.load();
this.notify('الإعدادات اتحفظت');
this.render()
}catch(err){this.notify(err.message)}
};

$('#export-btn').onclick=()=>{
let u=URL.createObjectURL(new Blob([
JSON.stringify({
days:this.days,
measurements:this.measurements,
settings:this.settings
},null,2)
],{type:'application/json'}));

let a=document.createElement('a');
a.href=u;
a.download='journey-backup.json';
a.click();
URL.revokeObjectURL(u)
};

}
};

document.addEventListener('DOMContentLoaded',()=>App.start());

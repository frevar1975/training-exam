'use strict';
const $=id=>document.getElementById(id);
const rule='(device.deviceTrustType -eq "Workplace") -and (device.deviceOSType -in ["Windows","Android"])';
for(const id of ['rule','practiceRule','examRule'])$(id).textContent=rule;
const devices=[
 ['PC-LAB-A','Windows','AzureAD'],
 ['PC-LAB-B','Windows','Workplace'],
 ['MOBILE-LAB-A','iOS','Workplace'],
 ['MOBILE-LAB-B','Android','Workplace'],
 ['PC-LAB-C','Windows','ServerAD'],
 ['MOBILE-LAB-C','AndroidEnterprise','Workplace']
];
const questions=[
 {statement:'Admin1 is able to add Device1 directly to AU1.',answer:false,reason:'No se pueden agregar o quitar miembros manualmente de una unidad administrativa con pertenencia dinámica. El motor de reglas determina los miembros. Además, Device1 tiene tipo de unión AzureAD, no Workplace.'},
 {statement:'Device2 belongs to AU1.',answer:true,reason:'Device2 está registrado (Workplace) y Windows 11 se representa con el atributo Windows. Cumple las dos condiciones de la regla dinámica.'},
 {statement:'Every device issued to Group1 users is automatically included in AU1.',answer:false,reason:'La regla no evalúa Group1 ni la entrega del dispositivo. La entrega por sí sola no demuestra que se haya completado el registro en Entra ni que el valor de sistema operativo coincida. Un equipo que cumpla Workplace y Android sí entrará después del procesamiento dinámico.'}
];
const checkDevice=(os,trust)=>[trust==='Workplace',['Windows','Android'].includes(os)];
let stage=1,architectureDone=false,exerciseDone=false,examDone=false;
function changeStage(n) {
 if(n===2&&!architectureDone||n===3&&!exerciseDone)return;
 const changed=stage!==n;stage=n;
 for(const i of [1,2,3]){
  $('stage'+i).hidden=i!==n;
  const b=$('step'+i);
  b.classList.toggle('current',i===n);
  b.classList.toggle('done',i===1&&architectureDone||i===2&&exerciseDone||i===3&&examDone);
  if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 $('step2').disabled=!architectureDone;$('step3').disabled=!exerciseDone;
 $('startExam').disabled=!exerciseDone;
 $('gateHint').textContent=exerciseDone?'Ejercicio comprobado. Ya puedes responder el caso final.':'Responde los seis equipos y comprueba el ejercicio para desbloquear la evaluación.';
 if(changed)window.scrollTo({top:0,behavior:'auto'});
}
$('startExercise').addEventListener('click',()=>{architectureDone=true;changeStage(2)});
$('startExam').addEventListener('click',()=>changeStage(3));
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>changeStage(Number(b.dataset.step))));
function renderTable(tbody,rows,prefix,labels,cols){
 for(const [i,d] of rows.entries()){
  const tr=document.createElement('tr');
  for(const v of cols(d)){const td=document.createElement('td');td.textContent=v;tr.append(td);}
  const choice=document.createElement('td'),box=document.createElement('div');
  box.className='choice';box.setAttribute('role','radiogroup');box.setAttribute('aria-label',cols(d)[0]);
  for(const [value,label] of [['yes',labels[0]],['no',labels[1]]]){
   const wrap=document.createElement('label'),ipt=document.createElement('input'),span=document.createElement('span');
   ipt.type='radio';ipt.name=prefix+i;ipt.value=value;ipt.setAttribute('aria-label',cols(d)[0]+' '+label);span.textContent=label;wrap.append(ipt,span);box.append(wrap);
  }
  choice.append(box);tr.append(choice);
  const result=document.createElement('td');result.className='muted';result.textContent='Pendiente';tr.append(result);
  tbody.append(tr);
 }
}
renderTable($('exerciseRows'),devices,'exercise',['Sí','No'],d=>d.slice(0,3));
renderTable($('examRows'),questions,'exam',['Yes','No'],q=>[q.statement]);
function selected(prefix,items){return items.map((_,i)=>document.querySelector('input[name="'+prefix+i+'"]:checked')?.value);}
function refresh(prefix,items){
 const a=selected(prefix,items),n=a.filter(Boolean).length;
 $(prefix+'Score').textContent=n+'/'+items.length+' respondidas';
 $(prefix+'Meter').style.width=100*n/items.length+'%';
 $('grade'+prefix[0].toUpperCase()+prefix.slice(1)).disabled=n!==items.length;
 for(const [i,row] of [...$(prefix+'Rows').rows].entries()){const result=row.cells[row.cells.length-1];result.className='muted';result.textContent=a[i]?'Respondida':'Pendiente';}
}
function clear(prefix,items){$(prefix+'Rows').querySelectorAll('input').forEach(x=>x.checked=false);$(prefix+'Explanation').hidden=true;refresh(prefix,items);}
$('exerciseRows').addEventListener('change',()=>{$('exerciseExplanation').hidden=true;exerciseDone=false;examDone=false;clear('exam',questions);refresh('exercise',devices);changeStage(2)});
$('examRows').addEventListener('change',()=>{examDone=false;$('examExplanation').hidden=true;refresh('exam',questions);changeStage(3)});
$('gradeExercise').addEventListener('click',()=>{
 const a=selected('exercise',devices);if(a.some(v=>!v))return;let count=0;
 for(const [i,d] of devices.entries()){
  const [t,o]=checkDevice(d[1],d[2]),answer=t&&o,good=(a[i]==='yes')===answer;
  if(good)count++;
  const c=$('exerciseRows').rows[i].cells[4];c.className=good?'good':'bad';
  c.textContent=(good?'✓ ':'✕ ')+(answer?'Sí · ambas':!t?'No · unión':'No · SO');
 }
 $('exerciseScore').textContent=count+'/6 correctas';$('exerciseExplanation').hidden=false;exerciseDone=true;changeStage(2);
});
$('gradeExam').addEventListener('click',()=>{
 const a=selected('exam',questions);if(a.some(v=>!v))return;let count=0;$('answerDetails').replaceChildren();
 for(const [i,q] of questions.entries()){
  const ok=(a[i]==='yes')===q.answer;if(ok)count++;
  const c=$('examRows').rows[i].cells[2];c.className=ok?'good':'bad';c.textContent=(ok?'✓ ':'✕ ')+(q.answer?'Yes':'No');
  const card=document.createElement('div');card.className='result-card '+(ok?'good':'bad');
  const h=document.createElement('h3');h.textContent=(i+1)+'. '+(q.answer?'Yes':'No')+(ok?' · Correcta':' · Incorrecta');
  const p=document.createElement('p');p.textContent=q.reason;card.append(h,p);$('answerDetails').append(card);
 }
 $('examScore').textContent=count+'/3 correctas';$('examExplanation').hidden=false;examDone=true;changeStage(3);
});
$('resetExercise').addEventListener('click',()=>{exerciseDone=false;examDone=false;clear('exercise',devices);clear('exam',questions);changeStage(2)});
$('resetExam').addEventListener('click',()=>{examDone=false;clear('exam',questions);changeStage(3)});
$('restart').addEventListener('click',()=>{architectureDone=false;exerciseDone=false;examDone=false;clear('exercise',devices);clear('exam',questions);changeStage(1)});
function simulate(){
 const [t,o]=checkDevice($('os').value,$('trust').value);
 for(const [id,pass,label] of [['trustStatus',t,'Tipo de unión'],['osStatus',o,'Sistema operativo'],['deviceStatus',t&&o,t&&o?'Incluido en AU':'Fuera de AU']]){
  const e=$(id);e.className='criterion '+(pass?'good':'bad');e.textContent=(pass?'✓ ':'✕ ')+label;
 }
}
$('trust').addEventListener('change',simulate);$('os').addEventListener('change',simulate);simulate();
async function copy(text,button){
 try{await navigator.clipboard.writeText(text);button.textContent='Copiado ✓';setTimeout(()=>{button.textContent=button.dataset.label},1200)}
 catch{let area=button.parentElement.querySelector('textarea');if(!area){area=document.createElement('textarea');area.readOnly=true;area.rows=5;area.style.cssText='display:block;width:100%;background:#071525;color:#eef8ff;border:1px solid #45b8ff;padding:8px;';button.parentElement.append(area);}area.value=text;area.focus();area.select();button.textContent='Selecciona y copia (Ctrl+C)'}
}
for(const b of document.querySelectorAll('[data-copy]')){b.dataset.label=b.textContent;b.addEventListener('click',()=>copy($(b.dataset.copy).textContent,b))}
changeStage(1);

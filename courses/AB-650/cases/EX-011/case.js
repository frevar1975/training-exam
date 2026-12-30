'use strict';
const $=id=>document.getElementById(id);
const types=[
 {id:'dl',name:'Distribution list',caps:[true,false,false,false,false]},
 {id:'security',name:'Security group',caps:[false,true,false,false,false]},
 {id:'mailSecurity',name:'Mail-enabled security group',caps:[true,true,false,false,false]},
 {id:'m365',name:'Microsoft 365 group',caps:[true,false,true,true,true]}
];
const scenarios=[
 {title:'Avisos internos',text:'Enviar anuncios por correo a una lista; no se necesitan permisos ni recursos compartidos.',answer:'dl',reason:'Solo distribución de correo; añadir un espacio de trabajo sería innecesario.'},
 {title:'Acceso a recursos',text:'Agrupar identidades para autorizar acceso a recursos; no se necesita dirección de correo.',answer:'security',reason:'El grupo de seguridad está diseñado para asignar acceso y permisos.'},
 {title:'Correo y control de acceso',text:'Notificar a un mismo grupo mediante correo y usar el grupo para conceder acceso a recursos.',answer:'mailSecurity',reason:'Combina correo y función de grupo de seguridad, sin aprovisionar colaboración.'},
 {title:'Equipo de ventas',text:'Colaborar con calendario de grupo, documentos compartidos y posibilidad de integrar Teams.',answer:'m365',reason:'El grupo Microsoft 365 vincula pertenencia y espacios de colaboración.'}
];
const options=[
 {id:'A',text:'Create a Microsoft SharePoint team site',reason:'Un sitio puede aportar archivos y, si está conectado a un grupo Microsoft 365, otros recursos, pero crear un sitio aparte no actualiza Group1 ni reutiliza directamente la pertenencia existente.'},
 {id:'B',text:'Create a dynamic security group',reason:'Selecciona miembros por reglas para acceso; no aprovisiona calendario, archivos y Teams de colaboración. Además, su membresía dinámica no la gestionan libremente los propietarios.'},
 {id:'C',text:'Upgrade Group1 to a Microsoft 365 group',reason:'La actualización de una lista elegible conserva la dirección y los miembros, y habilita los recursos de grupo: calendario, SharePoint y opción de integración con Teams. Evita administrar un grupo nuevo separado.'},
 {id:'D',text:'Create a mail-enabled security group',reason:'Combina correo y asignación de permisos, pero no aporta automáticamente calendario, biblioteca compartida ni grupo de respaldo de Teams.'}
];
const correctAnswer='C';
let stage=1,architectureDone=false,exerciseDone=false,examDone=false;
function changeStage(n){
 if(n===2&&!architectureDone||n===3&&!exerciseDone)return;
 const changed=stage!==n;stage=n;
 for(const i of [1,2,3]){
  $('stage'+i).hidden=i!==n;
  const b=$('step'+i);b.classList.toggle('current',i===n);b.classList.toggle('done',i===1&&architectureDone||i===2&&exerciseDone||i===3&&examDone);
  if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 }
 $('step2').disabled=!architectureDone;$('step3').disabled=!exerciseDone;$('startExam').disabled=!exerciseDone;
 $('gateHint').textContent=exerciseDone?'Ejercicio comprobado. Question 11 desbloqueada.':'Completa y comprueba las cuatro decisiones primero.';
 if(changed)window.scrollTo({top:0,behavior:'auto'});
}
$('startExercise').addEventListener('click',()=>{architectureDone=true;changeStage(2)});
$('startExam').addEventListener('click',()=>changeStage(3));
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>changeStage(Number(b.dataset.step))));
function fillSelect(sel,placeholder){
 if(placeholder){const o=document.createElement('option');o.value='';o.textContent='Seleccionar tipo';sel.append(o);}
 for(const t of types){const o=document.createElement('option');o.value=t.id;o.textContent=t.name;sel.append(o);}
}
for(const [i,s] of scenarios.entries()){
 const row=document.createElement('div');row.className='scenario';
 const detail=document.createElement('div');const h=document.createElement('h3');h.textContent=s.title;const p=document.createElement('p');p.textContent=s.text;detail.append(h,p);
 const sel=document.createElement('select');sel.id='scenario'+i;sel.setAttribute('aria-label',s.title);fillSelect(sel,true);
 const result=document.createElement('p');result.id='result'+i;result.textContent='Pendiente';
 row.append(detail,sel,result);$('scenarioRows').append(row);
}
function exerciseRefresh(){
 const responses=scenarios.map((_,i)=>$('scenario'+i).value),n=responses.filter(Boolean).length;
 $('exerciseScore').textContent=n+'/4 respondidas';$('exerciseMeter').style.width=25*n+'%';$('gradeExercise').disabled=n!==4;
 for(const [i,s] of scenarios.entries()){const r=$('result'+i);r.className='muted';r.textContent=responses[i]?'Respondida':'Pendiente';}
}
function examRefresh(){
 const selected=document.querySelector('[name=question11]:checked');
 $('examScore').textContent=selected?'1/1 respondida':'0/1 respondida';$('gradeExam').disabled=!selected;
 $('examExplanation').hidden=true;
 document.querySelectorAll('.choice-card').forEach(x=>x.classList.remove('good','bad'));
}
function clearExam(){document.querySelectorAll('[name=question11]').forEach(x=>x.checked=false);examDone=false;examRefresh()}
$('scenarioRows').addEventListener('change',()=>{exerciseDone=false;clearExam();exerciseRefresh();changeStage(2)});
$('gradeExercise').addEventListener('click',()=>{
 const answers=scenarios.map((_,i)=>$('scenario'+i).value);if(answers.some(x=>!x))return;
 let n=0;for(const [i,s] of scenarios.entries()){const ok=answers[i]===s.answer;if(ok)n++;const r=$('result'+i);r.className=ok?'good':'bad';r.textContent=(ok?'✓ Correcta. ':'✕ '+types.find(x=>x.id===s.answer).name+'. ')+s.reason;}
 $('exerciseScore').textContent=n+'/4 correctas';exerciseDone=true;changeStage(2);
});
$('resetExercise').addEventListener('click',()=>{for(const [i] of scenarios.entries())$('scenario'+i).value='';exerciseDone=false;clearExam();exerciseRefresh();changeStage(2)});
fillSelect($('groupType'),false);
function updateCaps(){
 const type=types.find(t=>t.id===$('groupType').value);$('capRows').replaceChildren();
 const labels=['Correo al grupo','Grupo diseñado para asignar permisos a recursos','Calendario compartido propio','Biblioteca de archivos asociada','Puede respaldar un equipo de Teams'];
 for(const [i,label] of labels.entries()){const tr=document.createElement('tr'),name=document.createElement('td'),value=document.createElement('td');name.textContent=label;value.className=(type.caps[i]?'good':'muted')+' simcell';value.textContent=type.caps[i]?'✓ Sí':'— No';tr.append(name,value);$('capRows').append(tr)}
}
$('groupType').addEventListener('change',updateCaps);updateCaps();
function updateEligibility(){
 const checks=[...document.querySelectorAll('[data-eligible]')],ok=checks.every(c=>c.checked);
 $('eligibleStatus').className='criterion '+(ok?'good':'bad');$('eligibleStatus').textContent=ok?'✓ Candidato: cumple comprobaciones básicas':'✕ No continuar: falta una condición';
 $('eligibleNote').textContent=ok?'Confirma Get-EligibleDistributionGroupForMigration o la opción de actualización en Exchange Admin Center. No es una garantía de elegibilidad.':'Corrige o revisa el requisito con el administrador. No fuerces la conversión.';
}
document.querySelectorAll('[data-eligible]').forEach(c=>c.addEventListener('change',updateEligibility));updateEligibility();
for(const opt of options){
 const l=document.createElement('label');l.className='choice-card';l.dataset.option=opt.id;
 const i=document.createElement('input');i.type='radio';i.name='question11';i.value=opt.id;
 const t=document.createElement('span');t.textContent=opt.id+'. '+opt.text;l.append(i,t);$('examOptions').append(l);
}
$('examOptions').addEventListener('change',()=>{examDone=false;examRefresh();changeStage(3)});
$('gradeExam').addEventListener('click',()=>{
 const a=document.querySelector('[name=question11]:checked');if(!a)return;
 const ok=a.value===correctAnswer;$('examScore').textContent=ok?'1/1 correcta':'0/1 correcta';
 for(const l of document.querySelectorAll('.choice-card')){l.classList.toggle('good',l.dataset.option===correctAnswer);l.classList.toggle('bad',l.dataset.option===a.value&&!ok);}
 $('answerBox').textContent=(ok?'✓ Correcto. ':'✕ Revisa tu respuesta. ')+'C. Upgrade Group1 to a Microsoft 365 group.';
 $('optionExplanations').replaceChildren();for(const opt of options){const card=document.createElement('div');card.className='result-card '+(opt.id===correctAnswer?'good':'muted');const h=document.createElement('h3');h.textContent=opt.id+'. '+opt.text;const p=document.createElement('p');p.textContent=opt.reason;card.append(h,p);$('optionExplanations').append(card);}
 $('examExplanation').hidden=false;examDone=true;changeStage(3);
});
$('resetExam').addEventListener('click',()=>{clearExam();changeStage(3)});
$('restart').addEventListener('click',()=>{architectureDone=false;exerciseDone=false;for(const [i] of scenarios.entries())$('scenario'+i).value='';clearExam();exerciseRefresh();changeStage(1)});
async function copy(value,button){try{await navigator.clipboard.writeText(value);button.textContent='Copiado ✓';setTimeout(()=>button.textContent=button.dataset.label,1200)}catch{let area=button.parentElement.querySelector('textarea');if(!area){area=document.createElement('textarea');area.readOnly=true;area.rows=5;area.style.cssText='display:block;width:100%;background:#071525;color:#eef8ff;border:1px solid #45b8ff;padding:8px;';button.parentElement.append(area);}area.value=value;area.focus();area.select();button.textContent='Selecciona y copia (Ctrl+C)'}}
document.querySelectorAll('[data-copy]').forEach(b=>{b.dataset.label=b.textContent;b.addEventListener('click',()=>copy($(b.dataset.copy).textContent,b))});
changeStage(1);

const $=id=>document.getElementById(id);
const screens=[...document.querySelectorAll('.screen')];
const modules=[
  {title:'Explorar fuerzas',sub:'N, V y área'},
  {title:'Construir elemento',sub:'σᵥ, σₕ y τ'},
  {title:'Orientar plano',sub:'P fijo, plano distinto'},
  {title:'Terzaghi',sub:'σ = σ′ + u'},
  {title:'Desafío final',sub:'6 decisiones'}
];
let current=0;
let completed=JSON.parse(localStorage.getItem('fundacionesC2Completed')||'[false,false,false,false,false]');
if(!Array.isArray(completed)||completed.length!==5) completed=[false,false,false,false,false];

function saveProgress(){localStorage.setItem('fundacionesC2Completed',JSON.stringify(completed));}
function renderNav(){
  $('sideNav').innerHTML=modules.map((m,i)=>`<button class="nav-item ${i===current?'active':''} ${completed[i]?'done':''}" data-go="${i}"><span class="nav-num">${String(i+1).padStart(2,'0')}</span><span class="nav-copy"><b>${m.title}</b><span>${m.sub}</span></span><span class="nav-check">${completed[i]?'✓':''}</span></button>`).join('');
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>showScreen(+b.dataset.go));
}
function showScreen(i){
  current=Math.max(0,Math.min(4,i)); screens.forEach((s,j)=>s.classList.toggle('active',j===current));
  $('breadcrumbTitle').textContent=modules[current].title; $('screenSubtitle').textContent=modules[current].sub;
  $('progressText').textContent=`${current+1} / 5`; $('progressFill').style.width=`${(current+1)*20}%`; $('mobileCounter').textContent=`${current+1} / 5`;
  $('mobilePrev').disabled=current===0; $('mobileNext').disabled=current===4; renderNav(); closeSidebar(); window.scrollTo({top:0,behavior:'smooth'});
}
function markComplete(i){completed[i]=true;saveProgress();renderNav();const btn=document.querySelector(`[data-complete="${i}"]`);if(btn){btn.classList.add('completed');if(i!==4)btn.textContent='✓ Módulo completado';}toast('Progreso guardado en este dispositivo.');}
document.querySelectorAll('[data-complete]').forEach(btn=>btn.addEventListener('click',()=>{if(!btn.disabled)markComplete(+btn.dataset.complete)}));
document.querySelectorAll('[data-next]').forEach(btn=>btn.onclick=()=>showScreen(current+1));
$('mobilePrev').onclick=()=>showScreen(current-1);$('mobileNext').onclick=()=>showScreen(current+1);

function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove('show'),2200)}
function clamp(v,min,max){return Math.min(max,Math.max(min,v));}
function bindPair(rangeId,numId,cb,decimals=0){const r=$(rangeId),n=$(numId);const syncFromRange=()=>{n.value=(+r.value).toFixed(decimals);cb()};const syncFromNum=()=>{let v=parseFloat(n.value);if(Number.isNaN(v))return;v=clamp(v,+r.min,+r.max);r.value=v;n.value=v.toFixed(decimals);cb()};r.addEventListener('input',syncFromRange);n.addEventListener('input',syncFromNum);n.addEventListener('change',syncFromNum);}

// Módulo 1
const nR=$('nRange'),vR=$('vRange'),aR=$('aRange');
function updateForces(){
  const N=+nR.value,V=+vR.value,A=+aR.value,s=N/A,t=V/A;
  $('sigmaOut').textContent=s.toFixed(1);$('tauOut').textContent=t.toFixed(1);$('nText').textContent=`N = ${N.toFixed(0)} kN`;$('vText').textContent=`V = ${V.toFixed(0)} kN`;$('aText').textContent=`A = ${A.toFixed(2)} m²`;
  const nLen=38+Math.min(78,(N-5)/95*78),nTip=145,nStart=nTip-nLen; $('nShaft').setAttribute('y1',nStart);$('nShaft').setAttribute('y2',125);$('nHead').setAttribute('points','340,142 319,111 361,111');
  const vLen=30+Math.min(100,V/60*100),vTip=258+vLen; $('vShaft').setAttribute('x1',258);$('vShaft').setAttribute('x2',Math.max(276,vTip-32));$('vHead').setAttribute('points',`${vTip},235 ${vTip-34},212 ${vTip-34},258`);
}
bindPair('nRange','nNum',updateForces,0);bindPair('vRange','vNum',updateForces,0);bindPair('aRange','aNum',updateForces,2);updateForces();
$('doubleAreaBtn').onclick=()=>{const beforeA=+aR.value,beforeS=+nR.value/beforeA,beforeT=+vR.value/beforeA;const after=clamp(beforeA*2,+aR.min,+aR.max);aR.value=after;$('aNum').value=after.toFixed(2);updateForces();const ratio=after/beforeA;$('areaInsight').className='micro-feedback ok';$('areaInsight').textContent=ratio>1.95?`Al duplicar A, σ y τ quedan aproximadamente a la mitad: ${beforeS.toFixed(1)}→${(+nR.value/after).toFixed(1)} kPa y ${beforeT.toFixed(1)}→${(+vR.value/after).toFixed(1)} kPa.`:'El área llegó al límite del control. Aumentó, por lo que ambos esfuerzos disminuyeron.';};

// Módulo 2
let selectedToken=null,buildPlaced=new Set();
const tokens=[...document.querySelectorAll('.stress-token')],slots=[...document.querySelectorAll('.drop-slot')];
function tokenName(id){return ({svTop:'σᵥ normal sobre la cara superior',svBottom:'σᵥ normal sobre la cara inferior',shLeft:'σₕ normal sobre la cara izquierda',shRight:'σₕ normal sobre la cara derecha',tauTop:'τ paralelo a la cara superior',tauRight:'τ paralelo a la cara derecha',tauBottom:'τ paralelo a la cara inferior',tauLeft:'τ paralelo a la cara izquierda'})[id]||id}
function selectToken(btn){if(btn.classList.contains('placed'))return;tokens.forEach(t=>t.classList.remove('selected'));btn.classList.add('selected');selectedToken=btn.dataset.token;slots.filter(s=>!s.classList.contains('correct')).forEach(s=>s.classList.add('active-target'));$('buildFeedback').className='build-feedback';$('buildFeedback').innerHTML=`<b>${tokenName(selectedToken)}</b><span>Ahora toca el símbolo + donde debe ubicarse.</span>`;}
tokens.forEach(btn=>btn.onclick=()=>selectToken(btn));
slots.forEach(slot=>slot.onclick=()=>{
  if(slot.classList.contains('correct'))return;
  if(!selectedToken){$('buildFeedback').className='build-feedback bad';$('buildFeedback').innerHTML='<b>Primero selecciona una ficha.</b><span>Después toca la posición correspondiente.</span>';return;}
  if(slot.dataset.accept===selectedToken){slot.classList.add('correct');slots.forEach(s=>s.classList.remove('active-target'));const token=document.querySelector(`[data-token="${selectedToken}"]`);token.classList.remove('selected');token.classList.add('placed');buildPlaced.add(selectedToken);selectedToken=null;$('buildScore').textContent=`${buildPlaced.size} / 8`;$('buildFeedback').className='build-feedback ok';$('buildFeedback').innerHTML='<b>Correcto.</b><span>La dirección coincide con la definición de la componente.</span>';if(buildPlaced.size===8){$('buildCompleteBtn').disabled=false;$('buildFeedback').innerHTML='<b>Elemento completado.</b><span>Ya distinguiste normales y cortantes sobre diferentes caras.</span>';}
  }else{$('buildFeedback').className='build-feedback bad';$('buildFeedback').innerHTML='<b>Esa posición no corresponde.</b><span>Pregúntate si la componente debe ser perpendicular o paralela a esa cara.</span>';}
});
function resetBuild(){selectedToken=null;buildPlaced=new Set();tokens.forEach(t=>t.classList.remove('selected','placed'));slots.forEach(s=>s.classList.remove('correct','active-target'));$('buildScore').textContent='0 / 8';$('buildCompleteBtn').disabled=true;$('buildFeedback').className='build-feedback';$('buildFeedback').innerHTML='<b>Selecciona una ficha.</b><span>Luego toca uno de los seis símbolos + alrededor del elemento.</span>';}
$('resetBuildBtn').onclick=resetBuild;

// Módulo 3
function updateAngle(){const a=+$('angleRange').value;$('angleOut').textContent=a;$('planeGroup').style.transform=`rotate(${a}deg)`;let text=a===0?['0° · plano inicial','La referencia coincide con el plano horizontal.']:a===90?['90° · plano vertical','El punto P no cambió; cambió completamente la orientación del plano.']:a<35?[`${a}° · rotación pequeña`,'Ya cambió la dirección normal y paralela asociada al plano.']:a<70?[`${a}° · plano inclinado`,'La orientación del plano es claramente distinta, aunque P sigue fijo.']:[`${a}° · rotación alta`,'Nos acercamos a una referencia vertical sin mover el punto P.'];$('orientationMessage').innerHTML=`<b>${text[0]}</b><p>${text[1]}</p>`;}
bindPair('angleRange','angleNum',updateAngle,0);updateAngle();
document.querySelectorAll('[data-orient-answer]').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('[data-orient-answer]').forEach(b=>b.classList.remove('correct-answer','wrong-answer'));const ok=btn.dataset.orientAnswer==='plano';btn.classList.add(ok?'correct-answer':'wrong-answer');$('orientFeedback').className=`micro-feedback ${ok?'ok':'bad'}`;$('orientFeedback').textContent=ok?'Correcto: el punto P permanece; cambia la orientación del plano considerado.':'No. P y el suelo no cambian; lo que modificaste con θ fue el plano.';if(ok)$('orientCompleteBtn').disabled=false;});

// Módulo 4
const totalR=$('totalRange'),uR=$('uRange');
const grainPts=[[150,160,52],[245,145,48],[340,165,55],[445,145,48],[545,170,52],[205,245,55],[315,255,50],[425,245,56],[525,265,48]];
function drawEffective(){const gg=$('grainGroup'),cg=$('contactGroup');gg.innerHTML='';cg.innerHTML='';grainPts.forEach(([x,y,r])=>{const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',r);c.setAttribute('fill','url(#grainG)');c.setAttribute('stroke','#d5b18a');c.setAttribute('stroke-width','2');gg.appendChild(c)});const contacts=[[195,165,205,157],[290,160,292,165],[390,160,397,158],[495,160,497,170],[243,205,252,207],[366,211,374,207],[478,206,487,215],[255,250,268,252],[365,252,375,250],[474,250,485,258]];const eff=+totalR.value-+uR.value,ratio=eff/+totalR.value;contacts.forEach(([x1,y1,x2,y2])=>{const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('x1',x1);l.setAttribute('y1',y1);l.setAttribute('x2',x2);l.setAttribute('y2',y2);l.setAttribute('stroke','#5fe29a');l.setAttribute('stroke-width',String(3+ratio*8));l.setAttribute('stroke-linecap','round');l.setAttribute('opacity',String(.35+ratio*.65));cg.appendChild(l)});}
function updateEffective(){let total=+totalR.value;uR.max=total;$('uNum').max=total;$('uMaxLabel').textContent=`${total} kPa`;let u=+uR.value;if(u>total){u=total;uR.value=u;$('uNum').value=u.toFixed(0)}const eff=total-u;$('effectiveOut').textContent=eff.toFixed(0);$('effectiveInterpretation').textContent=`El esqueleto del suelo transmite ${eff.toFixed(0)} kPa.`;$('shareTotalLabel').textContent=`${total.toFixed(0)} kPa`;$('skeletonShareLabel').textContent=`${eff.toFixed(0)} kPa`;$('waterShareLabel').textContent=`${u.toFixed(0)} kPa`;const pEff=total?eff/total*100:0;$('skeletonShare').style.width=`${pEff}%`;$('waterShare').style.width=`${100-pEff}%`;if(pEff<18){$('skeletonShare').querySelector('span').style.display='none'}else $('skeletonShare').querySelector('span').style.display='';if(100-pEff<18){$('waterShare').querySelector('span').style.display='none'}else $('waterShare').querySelector('span').style.display='';$('effectiveInsight').innerHTML=u===0?'<b>u = 0.</b><span>En esta idealización, σ′ = σ.</span>':u/total>0.55?'<b>u es elevada.</b><span>Para el mismo σ, queda una fracción menor transmitida por el esqueleto.</span>':'<b>Parte del total la toma el agua.</b><span>Al aumentar u, disminuye σ′ si σ permanece fijo.</span>';drawEffective();}
bindPair('totalRange','totalNum',updateEffective,0);bindPair('uRange','uNum',updateEffective,0);updateEffective();

// Módulo 5
const questions=[
  {topic:'Normal/cortante',q:'Una fuerza de 24 kN actúa perpendicular a un plano de 0.20 m². ¿Qué componente es y cuánto vale?',ctx:'Usa la dirección respecto al plano.',opts:['τ = 120 kPa','σ = 120 kPa','σ = 4.8 kPa'],ans:1,why:'Perpendicular → esfuerzo normal. 24/0.20 = 120 kPa.'},
  {topic:'Normal/cortante',q:'Una fuerza interna actúa paralela a una cara del elemento. ¿Cómo se clasifica?',ctx:'No importa que en el dibujo la flecha “se vea horizontal” o “vertical”.',opts:['Esfuerzo normal','Presión de poros','Esfuerzo cortante'],ans:2,why:'Cortante significa paralelo al plano considerado.'},
  {topic:'Estado de esfuerzos',q:'En P: σᵥ = 90 kPa, σₕ = 45 kPa y τ = 20 kPa. ¿Cuál lectura es correcta?',ctx:'Las tres magnitudes actúan con orientaciones distintas.',opts:['El esfuerzo total es 155 kPa','Son componentes diferentes del estado de esfuerzos','Solo σᵥ describe completamente P'],ans:1,why:'No se suman directamente: representan componentes con direcciones diferentes.'},
  {topic:'Orientación',q:'Giras el plano imaginario que atraviesa P. ¿Qué permanece fijo?',ctx:'Piensa en lo que manipulaste en el módulo anterior.',opts:['El punto P','La orientación del plano','Las etiquetas normal/paralela sobre el dibujo'],ans:0,why:'P permanece fijo; cambia el plano sobre el que hacemos la lectura.'},
  {topic:'Esfuerzo efectivo',q:'Si σ = 150 kPa y u = 55 kPa, ¿cuál es σ′?',ctx:'σ = σ′ + u.',opts:['205 kPa','95 kPa','55 kPa'],ans:1,why:'σ′ = σ − u = 150 − 55 = 95 kPa.'},
  {topic:'Esfuerzo efectivo',q:'Dos puntos tienen σ = 150 kPa. En A, u = 20 kPa; en B, u = 70 kPa. ¿Cuál tiene mayor σ′?',ctx:'Compara σ − u en ambos puntos.',opts:['A','B','Son iguales'],ans:0,why:'A: σ′=130 kPa; B: σ′=80 kPa. Menor u implica mayor σ′ para el mismo σ.'}
];
let qi=0,qAnswers=Array(questions.length).fill(null);
function renderQuestion(){const q=questions[qi];$('quizStepLabel').textContent=`Pregunta ${qi+1} de ${questions.length}`;$('quizProgress').style.width=`${((qi+1)/questions.length)*100}%`;$('quizScoreMini').textContent=qAnswers.filter(Boolean).length;$('quizArea').innerHTML=`<div class="quiz-question"><span class="q-label">${q.topic.toUpperCase()}</span><h3>${q.q}</h3><div class="quiz-context">${q.ctx}</div><div class="quiz-options">${q.opts.map((o,i)=>`<button class="quiz-option" data-opt="${i}">${String.fromCharCode(65+i)}. ${o}</button>`).join('')}</div><div class="quiz-feedback" id="quizFeedback">Selecciona una respuesta.</div></div>`;$('quizNextBtn').disabled=true;$('quizNextBtn').textContent=qi===questions.length-1?'Ver resultado →':'Siguiente →';document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>answerQuestion(+b.dataset.opt));}
function answerQuestion(opt){if(qAnswers[qi]!==null)return;const q=questions[qi],ok=opt===q.ans;qAnswers[qi]=ok;document.querySelectorAll('[data-opt]').forEach((b,i)=>{b.disabled=true;if(i===q.ans)b.classList.add('correct');else if(i===opt)b.classList.add('wrong')});const f=$('quizFeedback');f.className=`quiz-feedback ${ok?'ok':'bad'}`;f.innerHTML=`<b>${ok?'Correcto.':'Revisa la idea.'}</b> ${q.why}`;$('quizNextBtn').disabled=false;$('quizScoreMini').textContent=qAnswers.filter(Boolean).length;}
$('quizNextBtn').onclick=()=>{if(qAnswers[qi]===null)return;if(qi<questions.length-1){qi++;renderQuestion()}else renderSummary();};
function renderSummary(){const score=qAnswers.filter(Boolean).length,pct=Math.round(score/questions.length*100);$('summaryPercent').textContent=`${pct}%`;let title,text;if(pct>=85){title='Dominio sólido';text='Puedes continuar con la siguiente clase. Mantén la atención en la orientación del plano cuando aparezcan nuevas representaciones.'}else if(pct>=65){title='Buen avance';text='La idea general está construida. Revisa el módulo asociado a las respuestas incorrectas antes de cerrar.'}else{title='Conviene repasar';text='Vuelve a los módulos señalados y repite el desafío. El objetivo es diferenciar magnitudes antes de avanzar.'}$('summaryTitle').textContent=title;$('summaryText').textContent=text;const topics=[...new Set(questions.map(q=>q.topic))];$('topicResults').innerHTML=topics.map(t=>{const ids=questions.map((q,i)=>q.topic===t?i:null).filter(i=>i!==null),got=ids.filter(i=>qAnswers[i]).length;return `<div class="topic-row"><span>${t}</span><b>${got}/${ids.length}</b></div>`}).join('');$('finalCompleteBtn').disabled=false;toast(`Resultado: ${score}/${questions.length} respuestas correctas.`);}
function restartQuiz(){qi=0;qAnswers=Array(questions.length).fill(null);$('summaryPercent').textContent='0%';$('summaryTitle').textContent='Completa el desafío';$('summaryText').textContent='Al terminar aparecerá una recomendación personalizada.';$('topicResults').innerHTML='';$('finalCompleteBtn').disabled=true;renderQuestion();}
$('restartQuizBtn').onclick=restartQuiz;renderQuestion();

// Modal, menú, estado, PWA
function openModal(id){$(id).classList.add('open');$(id).setAttribute('aria-hidden','false')}
function closeModal(id){$(id).classList.remove('open');$(id).setAttribute('aria-hidden','true')}
$('objectivesBtn').onclick=()=>openModal('objectivesModal');$('guideBtn').onclick=()=>openModal('guideModal');document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeModal(b.dataset.close));document.querySelectorAll('.modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal(m.id)}));
function openSidebar(){$('sidebar').classList.add('open');$('sidebarBackdrop').classList.add('show')}function closeSidebar(){$('sidebar').classList.remove('open');$('sidebarBackdrop').classList.remove('show')}$('menuBtn').onclick=openSidebar;$('sidebarClose').onclick=closeSidebar;$('sidebarBackdrop').onclick=closeSidebar;
$('fullBtn').onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()};
function updateOnline(){const on=navigator.onLine;$('onlineStatus').classList.toggle('offline',!on);$('onlineStatus').lastChild.textContent=on?'En línea':'Sin conexión'}window.addEventListener('online',updateOnline);window.addEventListener('offline',updateOnline);updateOnline();
let deferredPrompt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').hidden=false});$('installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').hidden=true};
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&current<4)showScreen(current+1);if(e.key==='ArrowLeft'&&current>0)showScreen(current-1);if(e.key==='Escape')document.querySelectorAll('.modal.open').forEach(m=>closeModal(m.id))});
renderNav();showScreen(0);completed.forEach((done,i)=>{if(done){const btn=document.querySelector(`[data-complete="${i}"]`);if(btn&&!btn.disabled){btn.classList.add('completed');if(i!==4)btn.textContent='✓ Módulo completado';}}});

import {url, key} from './config.js?v=atrium1';
const $=id=>document.getElementById(id);
const stages=['Projet confirmé','Tournage','Montage','Validation','Livraison'];
const kinds={original:'Film original',preview:'Aperçu',document:'Document'};
const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&key.startsWith('sb_publishable_');
const home='https://usinerproduction.fr/espace-client/';
let session,state,current,timer,expiry,fileExpiry,generation=0,view='studio';
$('waiting').hidden=ready;
$('access').hidden=!ready;

function notify(message){
 clearTimeout(timer);
 $('status').textContent=message;
 $('status').hidden=!message;
 timer=setTimeout(()=>$('status').hidden=true,8500);
}
function clear(){
 stageObserver?.disconnect();
 document.getElementById('audience')?.remove();
 generation++;view='studio';session=null;state=null;current=null;clearTimeout(expiry);clearTimeout(fileExpiry);
 $('project').replaceChildren();$('projects').replaceChildren();
 $('desk').hidden=$('quit').hidden=true;
 $('gate').hidden=$('signin').hidden=false;
 $('signin').reset();$('password').type='password';$('signin').querySelector('.reveal-pw').textContent='Afficher';$('create').reset();
 $('login-title').textContent='Espace client';

 notify('');
}
$('quit').onclick=()=>{
 const token=session;
 clear();
 fetch(url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+token},keepalive:true}).catch(()=>{});
};
window.addEventListener('pagehide',clear);
async function request(path,data,privateRequest=true){
 const gen=generation;
 const headers={apikey:key,'Content-Type':'application/json'};
 if(privateRequest){
  if(!session)throw Error('Connectez-vous à nouveau.');
  headers.Authorization='Bearer '+session;
 }
 let response;
 try{response=await fetch(url+path,{method:'POST',body:JSON.stringify(data),headers,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(25000)})}
 catch{throw Error('Connexion au service impossible. Vérifiez votre réseau avant de réessayer.')}
 const body=await response.json().catch(()=>null);
 if(generation!==gen)throw Error('Session fermée.');
 if(!response.ok){
  if(response.status===429)throw Error('Trop de tentatives. Patientez avant de réessayer.');
  if(!privateRequest)throw Error('Adresse ou mot de passe incorrect. Vérifiez vos identifiants.');
  const messages={already_exists:'Compte existant. Sélectionnez « Rattacher un compte existant ».',invalid_password:'Choisissez un nouveau mot de passe de 12 caractères minimum et 72 octets maximum.',creation_failed:'Création impossible. Vérifiez l’adresse et le mot de passe ou rattachez le compte existant.',missing_client:'Ce compte client est introuvable. Vérifiez l’adresse.'};
  if(Object.hasOwn(messages,body?.message))throw Error(messages[body.message]);
  if(response.status===403)throw Error('Accès non autorisé. Contactez le studio.');
  if(response.status===401){clear();throw Error('Session expirée. Reconnectez-vous.')}
  if(body?.message==='invalid_expiry')throw Error('Vérifiez la date de fin du transfert.');
  throw Error('Opération impossible. Vérifiez les informations et votre accès.');
 }
 return body;
}
const rpc=(action='read',data={})=>request('/rest/v1/rpc/usiner_portal',{action,data});
function run(control,fn){
 if(control.disabled)return;
 control.disabled=true;notify('');
 Promise.resolve().then(fn).catch(e=>notify(e.message)).finally(()=>control.disabled=false);
}
function submit(form,fn){
 form.onsubmit=e=>{
  e.preventDefault();const button=form.querySelector('button:not([type=button])');
  run(button,()=>fn(Object.fromEntries(new FormData(form))));
 };
}
document.addEventListener('click',e=>{
 if(!e.target.matches('.reveal-pw'))return;
 const field=e.target.previousElementSibling;
 field.type=field.type==='password'?'text':'password';
 e.target.textContent=field.type==='password'?'Afficher':'Masquer';
});
submit($('signin'),async()=>{
 const email=$('email').value.trim().toLowerCase();
 const auth=await request('/auth/v1/token?grant_type=password',{email,password:$('password').value},false);
 if(!auth?.access_token)throw Error('Connexion impossible.');
 session=auth.access_token;
 $('signin').reset();$('password').type='password';$('signin').querySelector('.reveal-pw').textContent='Afficher';
 expiry=setTimeout(()=>{clear();notify('Votre session a expiré. Reconnectez-vous.')},(auth.expires_in||3600)*1000);
 try{show(await rpc())}catch(e){clear();throw e}
});
function node(parent,tag,value,cls){
 const el=document.createElement(tag);if(value!=null)el.textContent=value;
 if(cls)el.className=cls;parent.append(el);return el;
}
function button(parent,label,fn,cls='outline'){
 const b=node(parent,'button',label,cls);b.type='button';b.onclick=()=>run(b,fn);return b;
}
function show(next){
 state=next;
 $('gate').hidden=true;$('desk').hidden=$('quit').hidden=false;
 document.getElementById('audience')?.remove();
 if(state.admin){
  import('./audience.js?v=1').then(({showAudience})=>{
   if(state===next&&session)showAudience(request);
  }).catch(()=>{if(state===next){view='studio';layout();notify('Statistiques indisponibles.')}});
 }
 $('projects').replaceChildren();
 for(const p of state.projects)$('projects').add(new Option(p.title,p.id));
 $('projects').disabled=!state.projects.length;
 const match=id=>state.projects.find(p=>p.id===id);
 current=(match(state.selected)||match(current)||state.projects[0])?.id;
 if(current)$('projects').value=current;
 render();
}
$('projects').onchange=()=>{current=$('projects').value;render()};
$('refresh').onclick=()=>run($('refresh'),async()=>show(await rpc()));
submit($('create'),async data=>{
 if(!data.title.trim())throw Error('Indiquez le nom du projet.');
 show(await rpc('create',data));$('create').reset();
});
function mark(parent,name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 const icons={
  original:'M3 5h18v14H3z M9.5 9v6l5-3z',
  preview:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  document:'M5 3h9l5 5v13H5z M14 3v6h5 M9 13h6m-6 4h4',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  upload:'M4 9l8-6 8 6v11H4z'
 };
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:20,height:20,fill:'none',stroke:'currentColor','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 path.setAttribute('d',icons[name]||icons.document);svg.append(path);parent.prepend(svg)
}
const available=file=>file.available&&Date.parse(file.expires)>Date.now();
function chapterStatus(index,files){
 if(index===4){
  const films=files.filter(f=>f.kind==='original');
  if(films.some(available))return ['ready','Film disponible'];
  if(films.length)return ['expired','Lien expiré'];
  return ['pending','Livraison en préparation']
 }
 if(index===3)return ['review',files.some(f=>f.kind==='preview'&&available(f))?'Aperçu à valider':'En validation'];
 return [['confirmed','Projet confirmé'],['shoot','Tournage en cours'],['edit','Montage en cours']][index]
}
const motion=$('phase-motion');
let paused=false;
motion.onclick=()=>{
 paused=!paused;
 $('desk').classList.toggle('motion-paused',paused);
 motion.title=paused?'Relancer les animations':'Mettre les animations en pause';
 motion.setAttribute('aria-label',motion.title)
};
const stageObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.classList.toggle('out-of-view',!entry.isIntersecting)
}):null;
function stageArt(target,phase){
 const ns='http://www.w3.org/2000/svg';
 function add(tag,attrs,parent=svg){
  const el=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  parent.append(el);return el
 }
 const svg=add('svg',{class:'stage-art',viewBox:'0 0 196 112',fill:'none',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},target);
 const line=(d,opacity=1,cls='')=>add('path',{d,opacity,class:cls});
 const panel=(x,y,width,height,rx=4,alpha=.09)=>add('rect',{x,y,width,height,rx,fill:'currentColor','fill-opacity':alpha});
 const circle=(cx,cy,r,opacity=1,cls='')=>add('circle',{cx,cy,r,opacity,class:cls});
 if(phase==='confirmed'){
  line('M57 83H42V23H118V30M36 17H30V31M151 94H163V82',.44);
  panel(53,31,90,58,5);
  line('M54 39L98 68L142 39M54 84L84 59M112 59L142 84',.56);
  add('circle',{cx:138,cy:33,r:19,fill:'var(--shade)'});
  circle(138,33,19,0,'echo');
  const tick=line('M129 33l6 6 12-13',1,'ink-check');tick.setAttribute('pathLength','1')
 }else if(phase==='shoot'){
  line('M41 14H24V31M155 14H172V31M24 81V98H41M172 81V98H155');
  circle(98,56,36,.32);circle(98,56,29);circle(98,56,12,.53,'aperture');
  const lens=add('g',{class:'lens'});
  for(let i=0;i<6;i++)add('path',{d:'M98 27L113 56',transform:'rotate('+i*60+' 98 56)'},lens);
  add('circle',{cx:45,cy:33,r:4,fill:'currentColor',class:'record'});
  line('M145 83h12M151 77v12M32 56H44M152 56H164',.64)
 }else if(phase==='edit'){
  for(let i=0;i<25;i++)line('M'+(26+i*6)+' 18v'+(i%4?3:6),.42);
  for(const [x,y,w,a] of [[26,31,48,.12],[78,31,61,.38],[143,31,27,.1],[26,52,21,.29],[51,52,46,.12],[101,52,69,.19]])panel(x,y,w,16,2,a);
  for(let i=0;i<49;i++){
   const h=2+Math.abs(Math.sin(i*.32)*Math.cos(i*.86))*8;
   line('M'+(26+3*i)+' '+(85-h)+'v'+2*h,.68)
  }
  line('M98 19V99M92 13h12l-6 7z',1,'scrub')
 }else if(phase==='review'){
  panel(32,16,117,77,6);
  line('M47 80H109',.4);
  line('M47 80H109',1,'play-line');
  add('path',{d:'M78 34l24 15-24 15z',fill:'currentColor','fill-opacity':.26});
  const note=add('g',{class:'comment'});
  add('path',{d:'M122 54h38q6 0 6 6v20q0 6-6 6h-20l-14 11V86h-4q-6 0-6-6V60q0-6 6-6z',fill:'var(--shade)'},note);
  add('path',{d:'M127 65h27M127 74h17',class:'reply'},note)
 }else{
  line('M30 50H18M38 61H27M166 50H178M158 61H169',.45);
  line('M46 63l12-20h9M150 63l-12-20h-9',.7);
  add('path',{d:'M46 63H78l7 10h26l7-10h32v20q0 8-8 8H54q-8 0-8-8z',fill:'currentColor','fill-opacity':.15});
  if(phase==='ready'){
   line('M98 12v45M82 42l16 16 16-16',1,'drop');
   line('M67 21l10 10M129 21l-10 10',.52,'rays');
   line('M69 83h58',.7,'receipt')
  }else if(phase==='expired'){
   circle(98,34,21);line('M98 34l9 5');line('M98 34V21',1,'minute')
  }else{
   circle(98,34,20,.26);line('M98 14a20 20 0 0 1 19 26',1,'prepare')
  }
 }
}
function drawStage(parent,index,files){
 const [phase,label]=chapterStatus(index,files);
 parent.dataset.phase=phase;
 const stage=node(parent,'div',null,'stage');
 node(stage,'span',label);
 stageArt(stage,phase);stageObserver?.observe(parent)
}

function lightTrace(parent,stage){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 800 320');svg.setAttribute('class','trace');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('fill','none');
 for(let i=0;i<52;i++){
  const t=i/51,path=document.createElementNS(ns,'path');
  path.setAttribute('d','M-30 '+(225+135*t)+' C250 '+(320-430*t)+' 350 '+(-135+stage*16+550*t)+' 850 '+(72-225*t));
  path.setAttribute('stroke','var(--tint)');
  path.setAttribute('stroke-opacity',String(.14+.46*Math.sin(t*Math.PI)));
  path.setAttribute('stroke-width',i%5===0?'1.35':'.82');svg.append(path)
 }
 parent.append(svg)
}
function studioMail(root,label,subject){
 const link=node(root,'a',label,'mail-studio');
 link.href='mailto:usinerproduction@gmail.com?subject='+encodeURIComponent(subject);
 mark(link,'mail');return link
}
function formatSize(bytes){
 const mb=bytes/1e6;
 return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(mb>=1000?mb/1000:mb>=1?mb:Math.max(1,Math.round(bytes/1000)))+(mb>=1000?' Go':mb>=1?' Mo':' Ko')
}
function layout(){
 const preview=!!state.admin&&view==='client',admin=!!state.admin&&!preview,stats=!!state.admin&&view==='audience';
 $('desk').dataset.view=stats?'audience':admin?'studio':'client';
 $('heading').textContent=admin?'Studio':'Espace client';
 motion.hidden=stats||!current;
 $('metrics').hidden=!admin;
 $('metrics').textContent=stats?'Projets':'Audience';
 $('metrics').setAttribute('aria-pressed',String(stats));
 $('view-mode').hidden=!state.admin||stats||!current;
 $('view-mode').textContent=preview?'Retour au studio':'Vue client';
 $('view-mode').setAttribute('aria-pressed',String(preview));
 $('project-picker').hidden=!admin&&(preview||state.projects.length<2);
 $('create').hidden=!admin
}
$('view-mode').onclick=()=>{
 if(!state?.admin||!current)return;
 view=view==='client'?'studio':'client';layout()
};
$('metrics').onclick=()=>{
 if(!state?.admin)return;
 view=view==='audience'?'studio':'audience';layout()
};
function render(){
 stageObserver?.disconnect();
 clearTimeout(fileExpiry);
 const project=state.projects.find(p=>p.id===current);
 const root=$('project');root.replaceChildren();
 if(!project&&view==='client')view='studio';
 layout();
 if(!project){
  const c=node(root,'section',null,'card empty-project');
  node(c,'h2',state.admin?'Premier projet':'Aucun projet pour le moment');
  if(state.admin)node(c,'p','Donnez un nom au projet pour commencer.');
  else studioMail(c,'Contacter le studio','Accès à mon projet');
  return;
 }
 const p=project;
 const surface=node(root,'div',null,'project-view');
 paintProject(surface,p);
 if(state.admin)studio(node(root,'div',null,'studio-panel'),p);
}
function paintProject(root,p){
 const oldBanner=root.querySelector('.banner');
 if(oldBanner)stageObserver?.unobserve(oldBanner);
 root.replaceChildren();
 const banner=node(root,'section',null,'banner');
 lightTrace(banner,p.stage);
 drawStage(banner,p.stage,p.files);
 root.dataset.phase=banner.dataset.phase;
 node(banner,'h2',p.title);
 const steps=node(banner,'ol',null,'steps');
 steps.setAttribute('aria-label','Avancement du projet');
 stages.forEach((stage,index)=>{
  const step=node(steps,'li',stage);
  if(index<p.stage)step.className='done';
  if(index===p.stage)step.setAttribute('aria-current','step');
 });
 if(p.note?.trim()){
  const note=node(root,'section',null,'studio-note');
  node(note,'h3','Message du studio');node(note,'p',p.note,'note')
 }
 const list=node(root,'section',null,'deliveries');
 node(list,'h3','Fichiers');
 if(!p.files.length)node(list,'p','Les fichiers apparaîtront ici dès leur mise en ligne.','no-files');
 for(const item of p.files){
  const row=node(list,'div',null,'delivery');
  const label=node(row,'div',null,'file-label');
  const emblem=node(label,'span',null,'file-mark');mark(emblem,item.kind);
  const info=node(label,'div',null,'file-info');
  node(info,'strong',item.label);
  const meta=[kinds[item.kind]];
  if(item.bytes>0)meta.push(formatSize(item.bytes));
  const valid=available(item);
  row.dataset.kind=item.kind;row.dataset.available=String(!!valid);
  if(valid){
   const date=new Date(item.expires).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
   meta.push('Avant le '+date)
  }else meta.push('Lien expiré');
  node(info,'p',meta.join(' · '));
  if(valid){
   const b=button(row,'Télécharger',async()=>{
    const transfer=await request('/rest/v1/rpc/usiner_download',{file_id:item.id});
    if(!isId(transfer))throw Error('Lien expiré ou accès retiré. Contactez le studio.');
    const a=document.createElement('a');
    a.target='_blank';a.rel='noopener noreferrer';a.href='https://www.swisstransfer.com/d/'+transfer;a.click()
   },item.kind==='original'?'primary download':'outline download');
   mark(b,'download');b.title='Ouvrir SwissTransfer';
   b.setAttribute('aria-label','Télécharger '+item.label+' sur SwissTransfer')
  }else studioMail(row,'Demander un lien','Nouveau lien pour '+item.label+' — '+p.title);
  if(state.admin)button(row,'Retirer le lien',async()=>{
   if(confirm('Retirer ce lien du projet ? Le transfert reste actif chez SwissTransfer.'))show(await rpc('remove',{project:p.id,id:item.id}));
  },'link warn staff-action');
 }
 const contact=node(root,'div',null,'project-contact');
 const reviewing=p.stage===3&&p.files.some(f=>f.kind==='preview'&&available(f));
 studioMail(contact,reviewing?'Donner mon avis':'Écrire au studio',(reviewing?'Mon avis sur ':'À propos de ')+p.title);
 // Ne pas reconstruire les formulaires du studio quand un transfert arrive à échéance.
 const next=p.files.reduce((at,f)=>available(f)?Math.min(at,Date.parse(f.expires)):at,Infinity);
 if(Number.isFinite(next))fileExpiry=setTimeout(()=>{
  if(!state||current!==p.id)return;
  paintProject(root,p);
  if(state.admin)root.parentNode.querySelector('.studio-panel select[name="stage"]')?.onchange?.()
 },Math.min(2147483000,Math.max(1,next-Date.now()+30)));
}
const isId=value=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
function section(root,title,html,opened=false){
 const details=node(root,'details');details.open=opened;
 node(details,'summary',title);
 const form=node(details,'form');
 // Ces modèles sont constants. Le contenu des projets est affecté par value ou textContent.
 form.innerHTML=html;return form;
}
function studio(root,p){
 const save=async(action,data)=>show(await rpc(action,{...data,project:p.id}));
 const field='<label>Mot de passe du client<span class="secret"><input name="password" type="password" required minlength="12" maxlength="72" autocomplete="new-password" placeholder="12 caractères minimum"><button type="button" class="link reveal-pw">Afficher</button></span></label>';
 const announce=section(root,'Clients autorisés',`
  <label>Accès<select name="mode"><option value="create">Créer un compte client</option><option value="link">Rattacher un compte existant</option></select></label>
  <label>Adresse du client<input type="email" name="email" required maxlength="254" autocomplete="off"></label>
  ${field}
  <p class="hint">Communiquez le mot de passe séparément. Il ne sera plus visible après la création.</p>
  <button class="outline" type="submit">Autoriser ce client</button>`,!p.members.length);
 announce.elements.mode.onchange=()=>{
  const existing=announce.elements.mode.value==='link';
  const pw=announce.elements.password;
  pw.value='';pw.disabled=existing;pw.closest('label').hidden=existing;
  announce.querySelector('.hint').hidden=existing;
 };
 submit(announce,async data=>{
  const result=await request('/functions/v1/ajouter-client',{...data,project:p.id,email:data.email.toLowerCase().trim()});
  announce.reset();show(result);
  $('members').open=true;notify('Accès accordé. Vous pouvez copier l’invitation.');
 });
 announce.parentNode.id='members';
 for(const m of p.members){
  const row=node(announce.parentNode,'div',null,'row');
  node(row,'span',m.email);
  button(row,'Copier l’invitation',async()=>{
   const invite='Bonjour,\n\nVotre espace Usiner Production est prêt. Ouvrez '+home+' et saisissez cette adresse e-mail : '+m.email+'. Utilisez le mot de passe que je vous communique séparément.\n\nÀ bientôt,\nUsiner Production';
   try{await navigator.clipboard.writeText(invite);notify('Invitation copiée.')}catch{prompt('Copiez cette invitation',invite)}
  });
  const change=section(row,'Changer le mot de passe',field+'<p class="hint">Ce changement concerne tous les projets de ce client et invalide ses sessions précédentes.</p><button type="submit" class="outline">Remplacer le mot de passe</button>');
  submit(change,async data=>{
   if(!confirm('Remplacer le mot de passe de '+m.email+' pour tous ses projets ?'))return;
   await request('/functions/v1/ajouter-client',{mode:'reset',person:m.person,email:m.email,project:p.id,password:data.password});
   render();$('members').open=true;notify('Mot de passe remplacé.');
  });
  button(row,'Retirer l’accès',async()=>{
   if(confirm('Retirer cet accès au projet ? Les liens déjà copiés restent valables sur SwissTransfer.'))await save('revoke',{person:m.person});
  },'link warn');
 }
 const form=section(root,'Ajouter une livraison',`
  <a class="link" href="https://www.swisstransfer.com/fr-fr" target="_blank" rel="noopener noreferrer">1. Déposer mon export sur SwissTransfer</a>
  <p class="hint">Sélectionnez le partage par lien. Protégez le transfert par mot de passe et communiquez-le séparément au client. Conservez une copie de votre export.</p>
  <label>2. Lien de téléchargement SwissTransfer<input type="url" required name="url" placeholder="https://www.swisstransfer.com/d/…" autocomplete="off"></label>
  <label>Type de livraison<select name="kind"><option value="original">Film original</option><option value="preview">Aperçu</option><option value="document">Document</option></select></label>
  <label>Titre visible par le client<input name="label" placeholder="Film de mariage · 4K" required maxlength="120"></label>
  <label>Taille en Go (facultatif)<input type="number" step="any" min="0.000000001" max="50" name="size" inputmode="decimal"></label>
  <label>Fin de disponibilité annoncée par SwissTransfer<input name="expires" type="datetime-local" required></label>
  <p class="hint">Le site masque le lien à cette date. Une suppression, un quota atteint ou une expiration anticipée sur SwissTransfer peut le rendre indisponible plus tôt.</p>
  <label class="check"><input type="checkbox" required>J’ai vérifié le fichier et les clients de ce projet.</label>
  <button class="primary">Publier dans le projet</button>`,p.members.length>0&&!p.files.length);
 submit(form,async data=>{
  const id=data.url.trim().match(/^https:\/\/(?:www\.)?swisstransfer\.com\/d\/([a-f0-9-]+)\/?(?:[?#].*)?$/i)?.[1];
  if(!isId(id))throw Error('Collez le lien SwissTransfer complet, au format https://www.swisstransfer.com/d/…');
  const end=new Date(data.expires);
  if(!Number.isFinite(+end)||end<=new Date()||+end>Date.now()+30*86400000)throw Error('Indiquez une échéance future dans les 30 jours.');
  await save('add',{label:data.label,kind:data.kind,transfer:id,expires:end.toISOString(),bytes:data.size?Math.round(Number(data.size)*1e9):null});
 });
 const edit=section(root,'Modifier le suivi',`
  <label>Titre<input name="title" maxlength="120" required></label>
  <label>Étape<select name="stage"></select></label>
  <label>Message aux clients<textarea name="note" maxlength="1600" placeholder="Où en est le montage ?"></textarea></label>
  <button class="outline">Enregistrer</button>`);
 edit.elements.title.value=p.title;edit.elements.note.value=p.note;
 stages.forEach((s,i)=>edit.elements.stage.add(new Option(s,String(i))));
 const sample=document.createElement('div');sample.className='phase-sample';
 edit.elements.stage.closest('label').after(sample);
 edit.elements.stage.onchange=()=>{
  sample.replaceChildren();
  drawStage(sample,Number(edit.elements.stage.value),p.files)
 };
 edit.elements.stage.value=String(p.stage);
 edit.elements.stage.onchange();
 submit(edit,data=>save('edit',data));
 button(root,'Supprimer le projet',async()=>{
  if(confirm('Supprimer définitivement le suivi, les accès et les liens de « '+p.title+' » ? Les transferts SwissTransfer ne seront pas supprimés.'))await save('delete',{});
 },'link warn');
}


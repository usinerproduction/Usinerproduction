import {url, key} from './config.js?v=atrium1';
const $=id=>document.getElementById(id);
const stages=['Projet confirmé','Tournage','Montage','Validation','Livraison'];
const kinds={original:'Film original',preview:'Aperçu',document:'Document'};
const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&key.startsWith('sb_publishable_');
const home='https://usinerproduction.fr/espace-client/';
let session,state,current,timer,expiry,generation=0;
$('waiting').hidden=ready;
$('access').hidden=!ready;

function notify(message){
 clearTimeout(timer);
 $('status').textContent=message;
 $('status').hidden=!message;
 timer=setTimeout(()=>$('status').hidden=true,8500);
}
function clear(){
 document.getElementById('audience')?.remove();
 generation++;session=null;state=null;current=null;clearTimeout(expiry);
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
 $('role').textContent=state.admin?'Administration':'Espace client';
 $('heading').textContent=state.admin?'Studio':'Mes projets';
 $('create').hidden=!state.admin;
 document.getElementById('audience')?.remove();
 if(state.admin){
  import('./audience.js?v=1').then(({showAudience})=>{
   if(state===next&&session)showAudience(request);
  }).catch(()=>{if(state===next)notify('Statistiques indisponibles.')});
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
function render(){
 const project=state.projects.find(p=>p.id===current);
 const root=$('project');root.replaceChildren();
 if(!project){
  const c=node(root,'section',null,'card');
  node(c,'h2',state.admin?'Premier projet':'Aucun projet disponible');
  node(c,'p',state.admin?'Créez un projet, puis ajoutez une adresse e-mail et vos livraisons.':'Vérifiez avec le studio que vous utilisez la bonne adresse e-mail.');
  return;
 }
 const p=project;
 const banner=node(root,'section',null,'card banner');
 node(banner,'small','Étape '+(p.stage+1)+' / 5 · '+stages[p.stage]);
 node(banner,'h2',p.title);
 const steps=node(banner,'ol',null,'steps');
 steps.setAttribute('aria-label','Avancement du projet');
 stages.forEach((stage,index)=>{
  const step=node(steps,'li',stage);
  if(index<p.stage)step.className='done';
  if(index===p.stage)step.setAttribute('aria-current','step');
 });
 if(p.note)node(banner,'p',p.note,'note');
 const list=node(root,'section',null,'card');
 node(list,'h3','Fichiers du projet');
 if(!p.files.length)node(list,'p','Aucun fichier disponible pour le moment.');
 else node(list,'p','Pour conserver la qualité du film, téléchargez le fichier original depuis SwissTransfer. Pour les gros fichiers, utilisez un ordinateur avec suffisamment d’espace libre.');
 for(const item of p.files){
  const row=node(list,'div',null,'row delivery');
  const label=node(row,'div');
  node(label,'small',kinds[item.kind]+(item.bytes?' · '+new Intl.NumberFormat('fr-FR',{style:'unit',unit:'gigabyte',maximumSignificantDigits:3}).format(item.bytes/1e9):''));
  node(label,'strong',item.label);
  const date=new Date(item.expires).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});
  const valid=item.available&&Date.parse(item.expires)>Date.now();
  node(label,'p',valid?'À récupérer avant le '+date:'Lien expiré · Contactez le studio');
  if(valid)button(row,item.kind==='original'?'Télécharger l’original ↗':'Ouvrir SwissTransfer ↗',async()=>{
   const transfer=await request('/rest/v1/rpc/usiner_download',{file_id:item.id});
   if(!isId(transfer))throw Error('Lien expiré ou accès retiré. Contactez le studio.');
   const destination='https://www.swisstransfer.com/d/'+transfer;
   const a=document.createElement('a');
   a.target='_blank';a.rel='noopener noreferrer';a.href=destination;a.click();
  },'primary');
  if(state.admin)button(row,'Retirer le lien',async()=>{
   if(confirm('Retirer ce lien du projet ? Le transfert reste actif chez SwissTransfer.'))show(await rpc('remove',{project:p.id,id:item.id}));
  },'link warn');
 }
 if(state.admin)studio(root,p);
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
  <a class="link" href="https://www.swisstransfer.com/fr-fr" target="_blank" rel="noopener noreferrer">1. Déposer mon export sur SwissTransfer ↗</a>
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
 edit.elements.stage.value=String(p.stage);submit(edit,data=>save('edit',data));
 button(root,'Supprimer le projet',async()=>{
  if(confirm('Supprimer définitivement le suivi, les accès et les liens de « '+p.title+' » ? Les transferts SwissTransfer ne seront pas supprimés.'))await save('delete',{});
 },'link warn');
}


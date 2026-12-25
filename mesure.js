// Uniquement des compteurs globaux. Aucun identifiant ni stockage navigateur.
import {url,key} from './espace-client/config.js?v=atrium1';
if(['usinerproduction.fr','www.usinerproduction.fr'].includes(location.hostname)
 && !navigator.webdriver && navigator.globalPrivacyControl!==true && navigator.doNotTrack!=='1'){
 const send=event_name=>{
  fetch(url+'/rest/v1/rpc/usiner_event',{
   method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
   headers:{apikey:key,'Content-Type':'application/json'},
   body:JSON.stringify({event_name,small_screen:innerWidth<=760})
  }).catch(()=>{});
 };
 function start(){
  if(document.visibilityState!=='visible')return;
  document.removeEventListener('visibilitychange',start);
  const external=!document.referrer||!['usinerproduction.fr','www.usinerproduction.fr'].includes(new URL(document.referrer).hostname);
  const navigation=performance.getEntriesByType('navigation')[0]?.type;
  send(external&&(!navigation||navigation==='navigate')?'entry':'view');
  document.addEventListener('click',e=>{
   const a=e.target.closest?.('a[href]');
   if(!a||!e.isTrusted)return;
   if(a.protocol==='mailto:')send('contact');
   else if(a.origin===location.origin&&a.pathname==='/espace-client/')send('portal');
  },true);
 }
 document.addEventListener('visibilitychange',start);
 start();
}

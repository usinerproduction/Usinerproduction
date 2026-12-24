// Configuration publique. Les opérations du studio sont autorisées par le serveur.
export const url = 'https://bpqtjpitzilduwddjyjo.supabase.co';
export const key = 'sb_publishable_NuGJXkFmjMACviFAwR5KkQ_zRCfyAcv';

// Ce module est également chargé par le portfolio.
if (document.getElementById('nav-portal')) {
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const layer=document.createElement('div');
 layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:fixed;inset:0;pointer-events:none;display:none;place-items:center;z-index:2147483647;background:#0b0b0e';
 const logo=new Image();
 logo.src='./espace-client/logo.png';
 logo.style.width='min(52vw,320px)';layer.append(logo);document.body.append(layer);
 let leaving=false;
 function reset(){leaving=false;layer.style.display='none';layer.getAnimations({subtree:true}).forEach(a=>a.cancel())}
 window.addEventListener('pageshow',reset);
 for(const link of document.querySelectorAll('a[href="./espace-client/"]')){
  link.addEventListener('click',e=>{
   if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||motion.matches||!layer.animate)return;
   e.preventDefault();
   if(leaving)return;
   leaving=true;
   layer.style.display='grid';
   const timing={duration:540,easing:'cubic-bezier(.68,0,.2,1)',fill:'forwards'};
   layer.animate([{clipPath:'inset(49.95% 50% 49.95% 50%)'},{clipPath:'inset(49.8% 0 49.8% 0)',offset:.28},{clipPath:'inset(0)'}],timing);
   logo.animate([{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'scale(1)'}],{...timing,delay:150,duration:390});
   setTimeout(()=>{if(leaving)location.assign(link.href)},560);
   setTimeout(reset,3600);
  });
 }
}

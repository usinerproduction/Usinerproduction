const number=n=>n.toLocaleString('fr-FR');
const date=iso=>iso.split('-').reverse().join('/');
function add(parent,tag,text,cls){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text!=null)el.textContent=text;
 parent.append(el);
 return el;
}
let period=7;
export function resetAudience(){
 document.getElementById('audience')?.remove();
}
export async function showAudience(request){
 resetAudience();
 if(!document.getElementById('audience-style')){
  const link=add(document.head,'link');
  link.id='audience-style';link.rel='stylesheet';link.href='./audience.css?v=1';
 }
 const panel=document.createElement('section');
 panel.id='audience';panel.className='card';
 document.querySelector('#desk .bar').after(panel);
 const top=add(panel,'div',null,'aud-top');
 add(top,'h2','Audience du site');
 const status=add(panel,'p','Chargement des statistiques…','hint');
 status.setAttribute('role','status');
 try{
  const data=await request('/rest/v1/rpc/usiner_audience',{});
  if(!panel.isConnected)return;
  if(!data.start){status.textContent='En attente de la première visite du portfolio.';return}
  const controls=add(top,'div',null,'aud-periods');
  const metrics=add(panel,'div',null,'aud-metrics');
  const graph=add(panel,'div',null,'aud-graph');
  const detail=add(panel,'details');
  add(detail,'summary','Détail par jour et méthode de calcul');
  add(detail,'p','Une visite estimée correspond à une arrivée directe ou externe sur le portfolio. Les rechargements comptent seulement comme vues. Une personne peut revenir plusieurs fois. Les clics Contact ne confirment pas l’envoi d’un e-mail. Les petits écrans font au plus 760 px de large. Les bloqueurs et robots peuvent modifier les résultats.','hint');
  const list=add(detail,'div',null,'aud-table');
  const table=add(list,'table');
  const head=add(add(table,'thead'),'tr');
  for(const name of ['Date','Visites estimées','Vues','Contact','Espace client'])add(head,'th',name);
  const body=add(table,'tbody');
  function render(){
   const days=data.days.slice(0,period).filter(d=>d.date>=data.start);
   for(const btn of controls.children)btn.setAttribute('aria-pressed',String(+btn.value===period));
   status.textContent='Du '+date(days.at(-1).date)+' au '+date(days[0].date)+' · Heure de Paris · Première mesure le '+date(data.start);
   const total=key=>days.reduce((acc,d)=>acc+d[key],0);
   metrics.replaceChildren();graph.replaceChildren();body.replaceChildren();
   const entries=total('entries');
   for(const [name,value] of [['Visites estimées',entries],['Pages vues',total('views')],['Clics Contact',total('contacts')],['Clics Espace client',total('portal')],['Petits écrans',entries?Math.round(100*total('small')/entries)+' %':'—']]){
    const cell=add(metrics,'div');add(cell,'span',name);add(cell,'strong',number(value));
   }
   const peak=Math.max(1,...days.map(d=>d.entries));
   graph.hidden=days.length<2;
   graph.setAttribute('aria-hidden','true');
   for(const d of days){
    const row=add(body,'tr');
    for(const v of [date(d.date),d.entries,d.views,d.contacts,d.portal])add(row,'td',number(v));
   }
   for(const d of days.slice().reverse()){
    const bar=add(graph,'div');bar.title=date(d.date)+' · '+d.entries+' visite(s) estimée(s)';
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 10 100');svg.setAttribute('preserveAspectRatio','none');
    const rect=document.createElementNS(svg.namespaceURI,'rect');
    const h=100*d.entries/peak;
    for(const [k,v] of Object.entries({width:10,height:h,y:100-h,fill:'currentColor'}))rect.setAttribute(k,v);
    svg.append(rect);bar.append(svg);
    if(days.length<=7)add(bar,'span',date(d.date).slice(0,5));
   }
  }
  for(const [length,title] of [[1,'Aujourd’hui'],[7,'7 jours'],[30,'30 jours']]){
   const btn=add(controls,'button',title,'outline');btn.type='button';btn.value=length;
   btn.onclick=()=>{period=length;render()};
  }
  render();
 }catch{status.textContent='Statistiques indisponibles. Utilisez Actualiser pour réessayer.'}
}

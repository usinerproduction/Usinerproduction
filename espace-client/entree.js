// Décor du studio. Les distances sont en mètres, l'axe Z pointe vers l'accueil.
// Les matériaux des surfaces frontales sont peints une fois, hors de la boucle.
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){
 const x=clamp((t-a)/(b-a));
 return x*x*(3-2*x);
}
function surface(w,h,paint){
 const c=document.createElement('canvas');
 c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 return c;
}
function rect(c,x,y,w,h,fill){
 c.fillStyle=fill;c.fillRect(x,y,w,h);
}
function gradient(c,x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
 return g;
}
function halo(c,x,y,w,h,light){
 c.save();c.translate(x,y);c.scale(w,h);
 const g=c.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,light);g.addColorStop(1,'transparent');
 rect(c,-1,-1,2,2,g);c.restore();
}
function oval(c,x,y,w,h,fill){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function materials(logo){
 let seed=127;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const grain=surface(180,180,(c,w,h)=>{
   const px=c.createImageData(w,h);
   for(let i=0;i<px.data.length;i+=4){
    const value=random()*255;
    px.data.set([value,value,value,255],i);
   }
   c.putImageData(px,0,0);
 });
 function texture(c,a=.07){
  c.save();c.globalAlpha=a*.65;c.globalCompositeOperation='overlay';
  rect(c,0,0,c.canvas.width,c.canvas.height,c.createPattern(grain,'repeat'));c.restore();
 }
 function letters(c,x,y,width){
  if(!logo.naturalWidth)return;
  c.save();c.shadowColor='#ffe6bcaa';c.shadowBlur=14;
  c.drawImage(logo,120,123,424,140,x-width/2,y-width*.165,width,width*.33);
  c.restore();
 }
 function oak(c,x,y,w,h,pitch){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();rect(c,x,y,w,h,'#160f0c');
  for(let i=x;i<x+w;i+=pitch){
   let r=random();c.globalAlpha=.63+r*.37;
   rect(c,i,y,pitch*.78,h,gradient(c,i,y,i+pitch*.8,y,'#b98557','#764629','#623e2a','#412819'));
   c.globalAlpha=.13;
   for(let n=0;n<6;n++)rect(c,i+random()*pitch*.78,y+random()*h,.7,h*random()*.5,'#150c04');
  }
  c.restore();
 }
 const wall=surface(1800,920,(c,w,h)=>{
  rect(c,0,0,w,h,'#191a1b');
  oak(c,0,0,w,h,15);
  rect(c,0,0,w,h,gradient(c,0,0,0,h,'#120b0880','#120d0ab0','#1810099a','#090603ed'));
  for(const x of [180,1620]){
   halo(c,x,186,208,484,'#ffb45642');
   halo(c,x,101,77,243,'#ffe9b541');
  }
  // Mur de pierre en retrait avec un joint lumineux sur les bords.
  rect(c,375,0,1050,h,'#0e0b0a');
  for(const x of [380,1416]){
   rect(c,x,0,4,h,'#ffdfaa');
   halo(c,x+2,395,76,955,'#ffb6587a');
  }
  rect(c,400,0,1000,h,gradient(c,0,0,0,h,'#161617','#49403a','#383532','#151518','#191a1a'));
  for(let n=0;n<700;n++){
   const x=400+random()*1000,y=random()*h;
   halo(c,x,y,10+random()*100,4+random()*40,random()>.5?'#c5b6990a':'#08030010');
  }
  for(const x of [415,670,1130,1385]){
   rect(c,x,0,2,h,'#0c090852');rect(c,x+2,0,1,h,'#bda49335');
   for(const y of [62,208,477,704])oval(c,x+9,y,2,2,'#0006');
  }
  rect(c,400,235,1000,1.5,'#100d0b77');rect(c,400,236.5,1000,.8,'#f3d09f52');
  for(const x of [537,900,1263]){
   halo(c,x,108,159,444,'#ffcc876d');halo(c,x,67,47,181,'#ffe3bd79');
  }
  rect(c,400,0,1000,36,'#12100e');
  rect(c,400,36,1000,5,'#ffdeb0');
  rect(c,400,40,1000,125,gradient(c,0,40,0,165,'#ffb05862','transparent'));
  rect(c,0,698,w,222,gradient(c,0,698,0,920,'transparent','#050405b3'));
  rect(c,10,904,1780,16,'#090809');
  texture(c,.22);
  halo(c,900,429,490,300,'#ffd7a71b');
  letters(c,900,423,452);
 });
 const front=surface(2400,1440,(c,w,h)=>{
  // Façade vitrée au crépuscule. La travée centrale est ouverte sur le hall.
  rect(c,0,0,w,h,gradient(c,0,0,0,920,'#233342','#18212a','#111315'));
  for(let y=-26;y<944;y+=229){
   rect(c,0,y,w,195,gradient(c,0,y,0,y+195,'#11161b','#23303a','#1b2024'));
   for(let x=0;x<w;x+=120){
    const lit=random()>.66;
    if(lit){
     rect(c,x,y,119,192,gradient(c,0,y,0,y+194,'#342c27','#886441','#312a26','#1d1b19'));
     rect(c,x+18,y+37,87,2.4,'#ffe7ba');
     for(let i=0;i<19;i++)rect(c,x+1,y+10*i,118,2,'#1715126b');
    }
    rect(c,x+2,y,100,193,'rgba(9,11,14,'+random()*.32+')');
    rect(c,x,y,6,197,'#080b0f');rect(c,x+6,y,1,196,'#77869477');
    rect(c,x,y+130,120,3,'#0d1013');
   }
   rect(c,0,y+194,w,36,'#0c1015');rect(c,0,y+198,w,2,'#394149');
  }
  for(let x=116;x<w;x+=360){
   rect(c,x,0,18,h,gradient(c,x,0,x+18,0,'#30353a','#191b20','#07090a'));
  }
  rect(c,0,911,w,529,gradient(c,0,900,0,h,'#212326','#17191b','#0e1012'));
  for(let x=0;x<w;x+=20){
   rect(c,x,925,6,515,'#070a0c');rect(c,x+6,925,1,515,'#bec9d31a');
  }
  for(let side of [-1,1]){
   const x=1200+side*570;
   rect(c,x-85,920,170,520,'#212225');
   rect(c,x-73,920,146,520,gradient(c,0,922,0,1440,'#161619','#46403b','#27221f','#151518'));
   for(let y=960;y<1440;y+=160)rect(c,x-73,y,146,2,'#0007');
   rect(c,x-6,1100,12,179,'#161518');
   rect(c,x-2,1102,4,175,'#ffe2ae');halo(c,x,1190,78,315,'#ffa94482');
   const j=1200+side*355;
   rect(c,j-87,1110,174,330,'#363231');
   for(let y=1110;y<1440;y+=110)rect(c,j-87,y,174,2,'#171717');
   halo(c,j,1160,87,245,'#ffcb8a4c');
   rect(c,j-2,1167,4,183,'#ffe3b2');halo(c,j,1258,52,272,'#ffaf4e80');
  }
  rect(c,753,880,894,240,'#0e0f10');
  rect(c,758,886,884,222,gradient(c,0,885,0,1110,'#323134','#282628','#181718','#111113'));
  for(let x=761;x<1642;x+=147)rect(c,x,886,1.5,228,'#0009');
  rect(c,753,880,894,4,'#545058');
  rect(c,759,1103,882,3,'#ffc980');
  halo(c,1200,1000,391,125,'#ffd6a718');
  texture(c,.17);letters(c,1200,996,355);
  c.clearRect(935,1120,530,320);
 });
 // Portes coulissantes : vitrage fumé, ciel réfléchi et poignées en bronze.
 const glass=surface(340,816,(c,w,h)=>{
  rect(c,0,0,w,h,gradient(c,0,0,0,h,'#1b2435a0','#62748240','#27384955','#1018208a'));
  for(let i=0;i<10;i++)rect(c,random()*340,0,random()*60,h,'#c7e4ff07');
  for(let x=0;x<340;){
   const b=13+random()*66,y=290+random()*143;
   rect(c,x,y,b,505-y,'#09111750');x+=b;
  }
  rect(c,0,469,w,3,'#ffffff3f');
  for(let x=8;x<w;x+=18)rect(c,x,478,8,2,'#ffffff73');
  for(const x of [0,w-10])rect(c,x,0,10,h,gradient(c,x,0,x+10,0,'#7f7971','#272526','#08090b'));
  rect(c,0,h-22,w,22,'#171819');rect(c,0,h-22,w,2,'#d7bd9e');
  rect(c,41,302,9,318,gradient(c,41,0,50,0,'#563e2f','#f6deb0','#8c6341','#241f1a'));
 });
 const desk=surface(920,370,(c,w,h)=>{
  // Comptoir, poste de travail et lampe de lecture.
  rect(c,528,85,11,67,'#524c43');rect(c,500,140,68,4,'#938879');
  c.beginPath();c.roundRect(468,34,132,88,5);c.fillStyle=gradient(c,0,30,0,122,'#252629','#101113');c.fill();
  rect(c,472,34,124,1.5,'#817568');oval(c,534,78,4,4,'#3b3732');
  rect(c,165,84,5,60,'#bea17e');rect(c,140,141,55,5,'#9b795a');
  halo(c,168,92,103,87,'#ffae5359');
  c.beginPath();c.arc(168,89,51,Math.PI,0);c.fillStyle=gradient(c,0,38,0,89,'#ffedcd','#f2ac64');c.fill();
  oval(c,168,89,51,4,'#fff5cd');
  rect(c,24,164,872,201,'#1d130d');rect(c,27,346,866,4,'#ffd493');
  rect(c,4,145,912,200,gradient(c,0,145,0,345,'#544a3e','#322f2d','#292729','#1a1918'));
  rect(c,4,145,912,6,'#a08b72');rect(c,4,151,912,7,'#231c17');
  rect(c,4,159,912,1,'#bfb5aa');
  for(let x of [316,605])rect(c,x,160,1.6,185,'#101013bb');
  halo(c,168,151,160,28,'#ffb76444');
  c.save();c.beginPath();c.rect(4,160,912,185);c.clip();texture(c,.19);c.restore();
 });
 const tree=surface(350,620,(c,w,h)=>{
  function twig(x,y,len,angle,depth){
   const X=x+Math.sin(angle)*len,Y=y-Math.cos(angle)*len;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-len*.42,X,Y);
   c.lineWidth=depth*1.16+.5;c.strokeStyle='#282117';c.stroke();
   if(depth>0){
    for(let i=0;i<3;i++)twig(X,Y,len*(.56+.21*random()),angle*.57+(random()-.5)*1.6,depth-1);
   }else{
    for(let i=0;i<11;i++){
     c.save();c.translate(X+(random()-.5)*42,Y+(random()-.5)*35);
     c.rotate(random()*3.14);oval(c,0,0,1+random()*3,5+random()*13,['#666136','#3d4024','#161b13','#262918','#10140f'][Math.floor(random()*5)]);c.restore();
    }
   }
  }
  for(let i=0;i<4;i++)twig(177,521,132+random()*44,(random()-.5)*.51,4);
  rect(c,112,481,130,131,gradient(c,112,0,242,0,'#121212','#413932','#211e1a','#0d0e0f'));
  oval(c,177,481,65,6,'#151410');oval(c,177,611,65,6,'#10100f');
 });
 return {wall,front,glass,desk,tree,grain};
}

function draw(canvas,assets,progress,width,height,doorOpening){
 const c=canvas.getContext('2d',{alpha:false});
 const {wall,front,glass,desk,tree,grain}=assets;
 const {width:w,height:h}=canvas;
 const k=progress;
 // Départ à dix mètres du porche, arrêt à l'intérieur, face au comptoir.
 const move=smooth(-.04,.91,k);
 const camera=mix(-10.8,3.8,move);
 const eye=1.55,near=camera+.16;
 const centre=width*.5,horizon=height*mix(.68,.53,smooth(.04,.64,k));
 const f=mix(Math.min(height*1.14,width*1.22),Math.min(height*1.06,width*mix(.98,.65,smooth(.74,1,k))),smooth(.44,.8,k));
 const scale=z=>f/(Math.max(near,z)-camera);
 const X=(x,z)=>centre+x*scale(z),Y=(y,z)=>horizon+(eye-y)*scale(z);
 function face(image,x,y,z,meters,high){
  if(z<=near)return;
  const s=scale(z);
  c.drawImage(image,X(x,z),Y(y,z),s*meters,s*high);
 }
 function quad(fill,a,b,d,e){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...e);c.closePath();c.fillStyle=fill;c.fill();
 }
 function level(fill,y,x1,x2,z1,z2){
  if(z2<=near)return;
  quad(fill,[X(x1,z1),Y(y,z1)],[X(x2,z1),Y(y,z1)],[X(x2,z2),Y(y,z2)],[X(x1,z2),Y(y,z2)]);
 }
 function side(fill,x,y1,y2,z1,z2){
  if(z2<=near)return;
  quad(fill,[X(x,z1),Y(y1,z1)],[X(x,z2),Y(y1,z2)],[X(x,z2),Y(y2,z2)],[X(x,z1),Y(y2,z1)]);
 }
 function glow(x,y,z,rx,ry,color){
  if(z<=near)return;
  const s=scale(z);
  halo(c,X(x,z),Y(y,z),rx*s,ry*s,color);
 }
 function spot(x,y,z,r,color){
  if(z<=near)return;
  const s=scale(z);
  oval(c,X(x,z),Y(y,z),r*s,r*s*.23,color);
 }
 function floor(z1,z2,width,indoor){
  const y=Y(0,z2),bottom=Y(0,z1);
  c.save();c.beginPath();c.rect(0,y,w,bottom-y);c.clip();
  rect(c,0,y,w,h,gradient(c,0,y,0,Math.max(y+1,height),...(indoor?['#554338','#332d29','#201f20']:['#3d3530','#222428','#16191e'])));
  for(let i=-9;i<=9;i++)level('#0a0a0b88',0,i*1.2,i*1.2+.013,z1,z2);
  for(let z=z2;z>Math.max(near,z1);z-=1.23){
   const lineY=Y(0,z);
   if(lineY>h)break;
   rect(c,0,lineY,w,Math.max(.5,scale(z)*.009),'#08080785');
   rect(c,0,lineY+1,w,.7,'#eee5cf1c');
  }
  for(const s of [-1,1]){
   const x=s*(indoor?2.54:3.55);
   halo(c,X(x,z2),y,width*.13,height*.54,'#ffc47149');
   halo(c,X(x,z2),y,width*.024,height*.36,'#ffb95a50');
   if(indoor){
    level('#fbc27a30',0,3.80*s,4.2*s,z1,z2);
    level('#ffd8946e',0,3.96*s,4*s,z1,z2);
   }
  }
  c.restore();
 }
 rect(c,0,0,w,h,'#101318');
 // Plafond et murs latéraux, avec lignes de fuite et jeux de lumière rasante.
 rect(c,0,0,w,horizon,gradient(c,0,0,0,horizon,'#0e0e10','#302620'));
 floor(0,10,width,true);
 for(const sign of [-1,1]){
  const x=4.5*sign;
  side(gradient(c,0,0,0,height,'#161416','#514238','#150e0b'),x,0,4.6,0,10);
  for(let i=0;i<64;i++){
   const z=10-i*.16;
   if(z<=near)break;
   side('#120d0c77',x,0,4.6,z-.052,z);
   side('#ecb36d28',x,0,4.6,z-.059,z-.052);
  }
  side('#fac783',x,.08,.102,0,10);
  side('#140e0b',x,4.25,4.6,0,10);
  side('#ffdb9a',x,4.25,4.29,0,10);
  level('#ffc27018',4.6,sign*3.1,x,0,10);
  level('#ffddab',4.6,sign*3.8,sign*3.84,0,10);
  level('#080708',4.6,sign*1.72,sign*1.83,0,10);
  for(let z=9.6;z>near;z-=1.76){
   spot(sign*1.775,4.58,z,.056,'#fffada');
   glow(sign*1.775,4.58,z,.5,.15,'#ffbf6080');
  }
 }
 face(wall,-4.5,4.6,10,9,4.6);
 // Reflets, contacts et ombres portées sur les dalles.
 glow(0,0,8.48,3.6,.29,'#090605dd');
 glow(0,0,7.37,2.4,.51,'#fdb96647');
 glow(0,0,7.9,2.83,.21,'#060404de');
 glow(-2.87,0,8.72,.87,.15,'#0c0907da');
 face(tree,-3.9,3.1,8.72,1.75,3.1);
 // Suspension en laiton et verre opalin.
 for(const [x,y,z,r] of [[2.34,2.7,8.9,.16],[2.74,2.32,8.65,.21],[3.14,3.06,8.97,.115]]){
  const s=scale(z);
  rect(c,X(x,z),Y(4.6,z),Math.max(1,s*.009),(4.6-y)*s,'#131111');
  rect(c,X(x-.03,z),Y(y+r+.07,z),s*.06,s*.09,'#947458');
  glow(x,y,z,r*3.5,r*3.5,'#ffbd6a58');
  oval(c,X(x,z),Y(y,z),r*s,r*s,gradient(c,0,Y(y+r,z),0,Y(y-r,z),'#e1ad68','#fff7cd','#fffbee'));
 }
 face(desk,-2.14,1.72,8,4.28,1.72);
 glow(0,.044,7.99,2.49,.082,'#ffc07369');
 if(camera<0){
  floor(near,0,width,false);
  const open=doorOpening??smooth(.294,.575,k);
  const s=scale(0);
  // Deux vantaux fixes et deux mobiles qui coulissent derrière les montants.
  if(camera<-.14){
   for(const sign of [-1,1]){
    c.save();c.translate(centre,0);c.scale(sign,1);
    c.drawImage(glass,1.327*s,Y(3.21,0),1.335*s,3.21*s);
    c.drawImage(glass,1.347*open*s,Y(3.21,0),1.331*s,3.21*s);
    rect(c,1.321*s,Y(3.23,0),.045*s,3.23*s,'#101317');
    c.restore();
   }
   face(front,-12,14.4,0,24,14.4);
   level('#84715c',0,-2.65,2.65,-.08,0);
   level('#1a1818',0,-2.65,2.65,-.115,-.08);
   for(const sign of [-1,1]){
    glow(sign*3.55,1.85,0,.62,1.99,'#ffb35a36');
    glow(sign*5.7,2.2,0,.98,2.12,'#ffc15a32');
    glow(sign*3.55,.03,0,1.2,.18,'#ffbc5547');
    level('#ffcb82a6',0,sign*2.83,sign*2.86,-7,0);
   }
   level('#221c1a',3.24,-3.16,3.16,-.85,0);
   level('#ffdb9a',3.235,-3.11,3.11,-.81,-.77);
   if(near<-.85)rect(c,X(-3.16,-.85),Y(3.34,-.85),6.32*scale(-.85),.1*scale(-.85),'#101013');
   for(let x=-2.5;x<=2.5;x+=1.25){
    spot(x,3.22,-.45,.05,'#fff4d2');glow(x,3.22,-.45,.43,.22,'#ffb1548a');
   }
  }
  for(let z=-2.75;z>near;z-=2.7)for(const sign of [-1,1]){
   const x=3.52*sign,s=scale(z);
   glow(x,0,z,.62,.18,'#fdb45b6b');
   rect(c,X(x-.072,z),Y(.67,z),s*.144,s*.67,'#090a0d');
   rect(c,X(x-.07,z),Y(.6,z),s*.14,s*.052,'#ffde98');
   glow(x,.57,z,.28,.33,'#fcb34179');
  }
 }
 const shade=c.createRadialGradient(centre,horizon,0,centre,horizon,Math.hypot(width*.5,horizon));
 shade.addColorStop(.24,'#05050800');shade.addColorStop(.78,'#08070a39');shade.addColorStop(1,'#040408b3');
 rect(c,0,0,w,h,shade);
 c.save();c.globalAlpha=.026;rect(c,0,0,w,h,c.createPattern(grain,'repeat'));c.restore();
}

function fit(canvas,bounds,limit){
 const ratio=Math.min(window.devicePixelRatio || 1,2,Math.sqrt(limit/(bounds.width*bounds.height)));
 canvas.width=Math.round(bounds.width*ratio);canvas.height=Math.round(bounds.height*ratio);
}
async function welcome(){
 const modal=document.getElementById('arrival');
 const replay=document.getElementById('replay'),skip=modal.querySelector('button');
 const movie=modal.querySelector('canvas'),cover=document.querySelector('.cover'),still=cover.querySelector('canvas');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const motion=new URL(location.href).searchParams.get('motion')!=='0';
 const logo=document.querySelector('header img');
 let frame,timer,assets,started,finished=true,stationary=false;
 function finish(){
  if(finished)return;
  finished=true;cancelAnimationFrame(frame);clearTimeout(timer);
  if(modal.open)modal.close();
  movie.width=movie.height=1;
  window.removeEventListener('pagehide',finish);
  reduced.removeEventListener('change',finish);
 }
 function refresh(){
  const box=cover.getBoundingClientRect();
  if(!box.width||!box.height)return;
  fit(still,box,2200000);
  draw(still,assets,1,still.width,still.height);
 }
 function play(time){
  if(finished)return;
  if(!started)started=time;
  const progress=clamp((time-started)/(stationary?1750:3650));
  const unfold=smooth(.74,1,progress);
  try{
   const panel=cover.getBoundingClientRect(),screen=modal.getBoundingClientRect();
   if(Math.abs(movie.width/movie.height-screen.width/screen.height)>.01)fit(movie,screen,1400000);
   const w=mix(1,panel.width/screen.width,unfold),h=mix(1,Math.min(1,panel.height/screen.height),unfold);
   if(stationary){
    // Mouvement réduit : plan fixe des portes et fondu, sans travelling ni zoom.
    draw(movie,assets,0,movie.width,movie.height,smooth(.15,.77,progress));
    modal.style.opacity=1-smooth(.70,1,progress);
   }else{
    if(unfold>0)skip.style.opacity=clamp(1-unfold*4);
    modal.style.clipPath='inset(0 '+100*(1-w)+'% '+100*(1-h)+'% 0)';
    draw(movie,assets,progress,movie.width*w,movie.height*h);
   }
   if(progress===1)finish();
   else frame=requestAnimationFrame(play);
  }catch{finish()}
 }
 skip.onclick=finish;
 modal.addEventListener('cancel',finish);
 function begin(fixed=false){
  stationary=fixed;finished=false;started=null;
  skip.style.opacity=1;modal.style.clipPath='none';modal.style.opacity=1;
  window.addEventListener('pagehide',finish);
  reduced.addEventListener('change',finish);
  modal.showModal();
  timer=setTimeout(finish,2600);
 }
 function run(){
  clearTimeout(timer);
  timer=setTimeout(finish,4500);
  fit(movie,modal.getBoundingClientRect(),1400000);
  frame=requestAnimationFrame(play);
 }
 try{
  if(motion&&modal.showModal&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward')begin(reduced.matches);
  await logo.decode();
  assets=materials(logo);
  refresh();
  if(window.ResizeObserver)new ResizeObserver(refresh).observe(cover);
  else window.addEventListener('resize',refresh);
  if(modal.showModal){
   replay.hidden=false;
   replay.onclick=()=>{
    window.scrollTo(0,0);
    begin();run();
   };
  }
  if(modal.open)run();
 }catch{finish()}
}
welcome();

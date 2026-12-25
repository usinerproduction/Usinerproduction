// Décor du studio. Les distances sont en mètres, l'axe Z pointe vers l'accueil.
// Les matériaux des surfaces frontales sont peints une fois, hors de la boucle.
const clamp=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,t){
 const x=clamp((t-a)/(b-a));
 return x*x*(3-2*x);
}
function surface(w,h,paint,ratio=1){
 const c=document.createElement('canvas');
 c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
 const c2=c.getContext('2d');c2.scale(ratio,ratio);paint(c2,w,h);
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
function materials(logo,room,compact=false){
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
 function texture(c,a=.07,w=c.canvas.width,h=c.canvas.height){
  c.save();c.globalAlpha=a*.65;c.globalCompositeOperation='overlay';
  rect(c,0,0,w,h,c.createPattern(grain,'repeat'));c.restore();
 }
 function letters(c,x,y,width){
  if(logo.complete===false||!logo.naturalWidth)return;
  c.save();c.shadowColor='#ffe6bcaa';c.shadowBlur=14;
  c.drawImage(logo,120,123,424,140,x-width/2,y-width*.165,width,width*.33);
  c.restore();
 }
 function paintWall(c,w,h){
  if(room)c.drawImage(room,0,0,w,h);
  else rect(c,0,0,w,h,gradient(c,0,0,0,h,'#684d34','#332b27','#141314'));
  // Deux panneaux de noyer encadrent la pierre et masquent les postes de montage.
  for(const x of [295,1258]){
   rect(c,x,0,247,h,'#160f0c');
   for(let i=0;i<13;i++){
    const u=x+i*19;
    rect(c,u,0,14,h,gradient(c,u,0,u,h,'#896041','#503425','#291d17','#160f0c'));
    rect(c,u,0,2,h,'#f3bf8240');
   }
   const edge=x<900?x+243:x;
   rect(c,edge,0,4,h,'#ffdaa2');
   halo(c,edge,390,80,745,'#ffb65766');
  }
  // Baies latérales en verre fumé, encastrées dans les panneaux de noyer.
  for(const x of [300,1270]){
   rect(c,x-4,328,238,592,'#110f0d');
   rect(c,x,333,230,587,gradient(c,x,333,x,920,'#30241f','#ac7a49','#71543a','#302724'));
   halo(c,x+114,421,152,328,'#ffd89958');
   rect(c,x+14,340,202,3,'#ffdea6');
   rect(c,x,888,230,32,'#201e1c');
   rect(c,x,885,230,2,'#deaa72');
  }
  letters(c,900,420,452);
 }
 const wall=surface(1800,920,paintWall);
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
  texture(c,.17,w,h);letters(c,1200,996,355);
  c.clearRect(935,1120,530,320);
 },compact ? .42 : 1);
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
 // Les textures peuvent arriver après la première image du travelling.
 function updateImage(img){
  if(img===logo)letters(front.getContext('2d'),1200,996,355);
  else room=img;
  paintWall(wall.getContext('2d'),1800,920);
 }
 return {wall,front,glass,desk,tree,grain,updateImage};
}

// Accessoire posé sur le comptoir, en centimètres depuis la charnière.
function clap(c,x,y,unit,k){
 c.save();c.translate(x,y);c.scale(unit,unit);
 oval(c,21,30,27,1.8,'#0806069c');
 rect(c,0,0,43,30,'#17171a');
 rect(c,0,0,1,30,'#70604c');
 rect(c,1,29,42,1,'#99846b');
 function stripe(){
  rect(c,0,0,43,5,'#111214');
  for(let n=3;n<40;n+=10){
   c.beginPath();c.moveTo(n,0);c.lineTo(n+5,0);
   c.lineTo(n+2,5);c.lineTo(n-3,5);c.closePath();
   c.fillStyle='#ffebcc';c.fill();
  }
 }
 stripe();
 for(const line of [9,20,25])rect(c,3,line,37,.55,'#dfceac');
 for(const col of [14,28])rect(c,col,9,.55,11,'#dfceac');
 rect(c,7,12,1,5,'#fff0d4');rect(c,19,12,1,5,'#fff0d4');
 rect(c,23,12,1,5,'#fff0d4');rect(c,33,12,1,5,'#fff0d4');
 const closing=clamp((k-.76)/.115);
 const bounce=Math.sin(Math.PI*clamp((k-.875)/.05));
 c.save();c.rotate(-.43*(1-closing*closing)-.05*bounce);c.translate(0,-5.5);
 stripe();rect(c,0,0,43,.5,'#dfc59a');c.restore();
 rect(c,-.5,-4,4.5,9,'#776756');oval(c,1.6,.2,1.3,1.3,'#17171a');
 c.restore();
}

function passer(c,x,y,scale,t,reverse){
 const phase=t*Math.PI*2;
 const bob=2*Math.cos(phase*2);
 c.save();c.translate(x,y);c.scale((reverse?-1:1)*scale/100,scale/100);
 oval(c,0,-1,42,4,'#08060665');
 const coat=reverse?'#514135':'#222328',light=reverse?'#715139':'#464444';
 function shape(points,color){
  c.beginPath();c.moveTo(...points[0]);
  for(const p of points.slice(1))c.lineTo(...p);
  c.closePath();c.fillStyle=color;c.fill();
 }
 function segment(x,y,X,Y,r,R,color){
  const a=Math.atan2(Y-y,X-x),u=Math.sin(a),v=-Math.cos(a);
  shape([[x+r*u,y+r*v],[X+R*u,Y+R*v],[X-R*u,Y-R*v],[x-r*u,y-r*v]],color);
  oval(c,x,y,r,r,color);oval(c,X,Y,R,R,color);
 }
 function leg(offset,color){
  const f=(t+offset)%1;
  const swing=clamp(2*f-1);
  const foot=32.5-130*f+130*smooth(0,1,swing);
  const ankle=-7-13*Math.sin(Math.PI*swing);
  const hip=-89+bob,dy=ankle-hip,d=Math.hypot(foot,dy);
  const bend=Math.sqrt(Math.max(0,45*45-d*d/4))/d;
  const kneeX=foot/2+dy*bend,kneeY=(ankle+hip)/2-foot*bend;
  segment(0,hip,kneeX,kneeY,11,7.6,color);
  segment(kneeX,kneeY,foot,ankle,7.6,5.6,color);
  oval(c,foot+5,ankle+3,12,4,'#141212');
  rect(c,foot-6,ankle+5,22,1.4,'#594e41');
 }
 function arm(sign,tone){
  const a=sign*.41*Math.cos(phase),X=32*Math.sin(a),Y=-134+32*Math.cos(a);
  const hand=X+29*Math.sin(a+.28),wrist=Y+29*Math.cos(a+.28);
  segment(0,-134,X,Y,8,6,tone);
  segment(X,Y,hand,wrist,6,4.2,tone);
  segment(hand,wrist+3,hand+2,wrist+10,3.8,3,'#362824');
 }
 leg(0,'#131216');leg(.5,'#262428');
 c.translate(0,bob);
 arm(1,'#181619');
 segment(3,-152,1,-139,6,7,'#291e1a');
 oval(c,4,-159,10,13,'#231c1b');
 shape([[11,-164],[16,-156],[14,-155],[13,-149],[7,-148],[5,-160]],'#382921');
 oval(c,1,-164,11,8,'#1b1716');
 if(reverse){
  oval(c,-10,-163,7,7,'#211b18');
  oval(c,-5,-155,6,13,'#241d19');
 }
 shape([[-14,-82],[-11,-108],[-12,-133],[-8,-142],[2,-146],[10,-141],[16,-123],[13,-106],[15,-82]],
  gradient(c,-14,0,16,0,'#161417',coat,light,coat));
 shape([[-9,-141],[-5,-147],[8,-143],[13,-135],[3,-140]],light);
 shape([[13,-108],[-5,-102],[13,-105]],'#15131670');
 shape([[13,-100],[-7,-94],[13,-97]],'#15131653');
 arm(-1,gradient(c,-10,0,10,0,'#1b191a',coat,light,coat));
 c.restore();
}

function endFocus(w,h){
 return mix(Math.min(h*1.06,w*.65),w*.91,smooth(1.05,1.9,h/w));
}
function draw(canvas,assets,progress,width,height,doorOpening,visitor,landing){

 const c=canvas.getContext('2d',{alpha:false});
 const {wall,front,glass,desk,tree,grain}=assets;
 const {width:w,height:h}=canvas;
 const k=progress;
 // Départ à dix mètres du porche, arrêt à l'intérieur, face au comptoir.
 const move=smooth(-.04,.91,k);
 const camera=mix(-10.8,3.8,move);
 const eye=1.55,near=camera+.16;
 const centre=width*.5,horizon=height*mix(.68,.53,smooth(.04,.64,k));
 // En portrait, garder les portes dans le cadre et resserrer sur le logo.
 const portrait=smooth(1.05,1.9,height/width);
 const wide=mix(Math.min(height*1.14,width*1.22),Math.min(height*1.06,width*mix(.98,.65,smooth(.74,1,k))),smooth(.44,.8,k));
 const focal=mix(wide,width*mix(1.53,.91,smooth(.24,.81,k)),portrait);
 // Interpoler les focales des deux cadres pour éviter un zoom intermédiaire en portrait.
 const f=landing?mix(landing.from,landing.to,landing.t):focal;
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
 if(!visitor){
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
 }
 face(wall,-4.5,4.6,10,9,4.6);
 // La marche se fait derrière les baies, avant le dessin des plantes et du comptoir.
 for(const side of [-1,1]){
  if(visitor&&visitor.side!==side)continue;
  const right=side===1, size=right ? .94 : 1.03;
  const time=visitor ? visitor.time : k*4.14-(right?2.16:1.55);
  const u=time*(right?1.06:.97);
  const position=3.55-1.30*size*u;
  const x=X(right?1.85:-3,10),y=Y(2.93,10),s=scale(10);
  c.save();
  c.beginPath();c.rect(x,y,1.15*s,2.77*s);c.clip();
  if(u>=0&&position>1.3){
   passer(c,X(side*position,10),Y(.17,10),size*s,u,right);
  }
  rect(c,x,y,1.15*s,2.77*s,gradient(c,x,y,x+1.15*s,y,'#17161980','#dbb17a24','#150f0e70'));
  rect(c,x+.12*s,y,.035*s,2.77*s,'#ffffff0d');
  rect(c,x+.19*s,y,.006*s,2.77*s,'#ffffff22');
  c.restore();
 }
 // Reflets, contacts et ombres portées sur les dalles.
 glow(0,0,8.48,3.6,.29,'#090605dd');
 glow(0,0,7.37,2.4,.51,'#fdb96647');
 glow(0,0,7.9,2.83,.21,'#060404de');
 glow(-2.87,0,8.72,.87,.15,'#0c0907da');
 face(tree,-4.04,2.52,8.72,1.42,2.52);
 glow(3.43,0,8.36,.74,.15,'#080706dc');
 face(tree,2.96,1.56,8.36,.89,1.56);
 // La lumière monte doucement à l’arrivée au comptoir.
 c.save();c.globalAlpha=smooth(.56,1,k);
 glow(0,3.8,9.95,2.4,1.9,'#ffbd6a35');
 c.restore();
 // Suspension en laiton et verre opalin.
 for(const [x,y,z,r] of [[2.34,2.7,8.9,.16],[2.74,2.32,8.65,.21],[3.14,3.06,8.97,.115]]){
  const s=scale(z);
  rect(c,X(x,z),Y(4.6,z),Math.max(1,s*.009),(4.6-y)*s,'#131111');
  rect(c,X(x-.03,z),Y(y+r+.07,z),s*.06,s*.09,'#947458');
  const lit=smooth(.41+(x-2.34)*.23,.57+(x-2.34)*.23,k);
  c.save();c.globalAlpha=lit;
  glow(x,y,z,r*3.5,r*3.5,'#ffbd6a75');c.restore();
  oval(c,X(x,z),Y(y,z),r*s,r*s,gradient(c,0,Y(y+r,z),0,Y(y-r,z),'#e1ad68','#fff7cd','#fffbee'));
  if(lit<1){
   c.save();c.globalAlpha=(1-lit)*.83;
   oval(c,X(x,z),Y(y,z),r*s,r*s,'#42362e');c.restore();
  }
 }
 face(desk,-2.14,1.72,8,4.28,1.72);
 // Plateau en noyer, chant en laiton et tasseaux en relief.
 function block(x,y,z,w,h,d,top,front,edge){
  level(top,y+h,x,x+w,z,z+d);
  if(x>0)side(edge,x,y,y+h,z,z+d);
  if(x+w<0)side(edge,x+w,y,y+h,z,z+d);
  rect(c,X(x,z),Y(y+h,z),w*scale(z),h*scale(z),front);
 }
 const walnut=gradient(c,X(-2,7.8),0,X(2,7.8),0,'#37261f','#896043','#51392c','#34251e','#69472f');
 const brass=gradient(c,X(-2,7.8),0,X(2,7.8),0,'#84603f','#ffdea0','#976635','#eec792','#865a38');
 block(-2.11,.116,7.87,4.22,.84,.17,'#171210','#171311','#211610');
 for(let i=0;i<60;i++){
  const x=(i<30?-2.095: .62)+(i%30)*.05;
  block(x,.12,7.83,.034,.83,.045,'#966948',walnut,'#30211b');
 }
 block(-.62,.12,7.82,1.24,.84,.055,'#584838',gradient(c,0,Y(.96,7.82),0,Y(.12,7.82),'#151313','#383432','#201d1c'),'#100e0d');
 for(const x of [-.62,.61])block(x,.12,7.81,.01,.84,.02,brass,brass,'#503922');
 block(-2.16,.959,7.76,4.32,.014,.29,brass,brass,'#634629');
 block(-2.16,.973,7.76,4.32,.073,.29,gradient(c,0,Y(1.046,8.05),0,Y(1.046,7.76),'#574537','#af9072'),'#453a32','#231e19');
 glow(-1.37,1.05,7.91,.73,.067,'#ffb76285');
 // Médaillon de laiton en forme de bobine, posé sur la façade du comptoir.
 const badgeX=X(0,7.79),badgeY=Y(.54,7.79),r=.193*scale(7.79);
 const gold=gradient(c,badgeX-r,badgeY-r,badgeX+r,badgeY+r,'#8e5a36','#ffe4a8','#956338','#eac694');
 oval(c,badgeX,badgeY+.06*r,r*1.06,r*1.06,'#100d0baa');
 oval(c,badgeX,badgeY,r,r,gold);
 oval(c,badgeX,badgeY,r*.94,r*.94,'#211d1a');
 oval(c,badgeX,badgeY,r*.87,r*.87,gold);
 for(let i=0;i<5;i++){
  const angle=i*2*Math.PI/5-Math.PI/2-1.6*(1-smooth(.39,.91,k));
  const x=badgeX+Math.cos(angle)*r*.55,y=badgeY+Math.sin(angle)*r*.55;
  oval(c,x,y+r*.027,r*.219,r*.219,'#ffedc5');
  oval(c,x,y,r*.218,r*.218,'#241e1a');
 }
 oval(c,badgeX,badgeY,r*.12,r*.12,'#271e19');
 oval(c,badgeX,badgeY,r*.055,r*.055,gold);
 // Deux livres et un objectif de cinéma posé verticalement.
 glow(-.59,1.046,7.8,.46,.042,'#080606ed');
 block(-.87,1.046,7.79,.54,.052,.23,'#936947','#77422c','#331e14');
 block(-.84,1.098,7.8,.5,.041,.22,'#61574a','#232225','#161516');
 for(const x of [-.78,-.75,-.42])rect(c,X(x,7.8),Y(1.137,7.8),.006*scale(7.8),.035*scale(7.8),'#d0ab76');
 const lensX=X(-.58,7.91),ls=scale(7.91);
 const metal=gradient(c,lensX-.12*ls,0,lensX+.12*ls,0,'#08090a','#454341','#191a1c','#080809','#34302b');
 for(const [a,b,r,tone] of [[0,.047,.093,metal],[.047,.06,.105,brass],[.06,.178,.105,metal],[.178,.19,.099,'#080808'],[.19,.25,.115,metal]]){
  const y=Y(1.139+b,7.91);
  rect(c,lensX-r*ls,y,2*r*ls,(b-a)*ls,tone);
  oval(c,lensX,y,r*ls,r*.07*ls,'#151517');
  if(b===.178)for(let i=-9;i<=9;i++)rect(c,lensX+i*.01*ls,y,.004*ls,.087*ls,'#0008');
 }
 oval(c,lensX,Y(1.389,7.91),.09*ls,.006*ls,'#706455');
 const unit=scale(7.88)/100;
 clap(c,X(1.05,7.88),Y(1.346,7.88),unit,k);
 if(k>.58&&k<.91){
  const u=(k-.58)/.33;
  c.save();c.globalAlpha=Math.sin(u*Math.PI);
  glow(mix(-1.6,1.6,u),2.5,10,.5,.78,'#ffe9b558');
  c.restore();
 }
 glow(0,.044,7.99,2.49,.082,'#ffc07369');
 if(camera<0){
  floor(near,0,width,false);
  const open=doorOpening??smooth(.19,.53,k);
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
  // Balises encastrées. La lumière se propage de la caméra vers le seuil.
  for(let i=0;i<8;i++){
   const z=-.55-i*.84;
   if(z<=near)continue;
   const onset=(7-i)*.024;
   c.save();c.globalAlpha=.16+.84*smooth(onset,onset+.085,k);
   for(const sign of [-1,1]){
    const x=sign*1.21;
    level('#201c19',.004,x-.045,x+.045,z-.24,z+.24);
    level('#ffe0a6',.008,x-.019,x+.019,z-.20,z+.20);
    glow(x,.012,z,.22,.11,'#ffb44c91');
   }
   c.restore();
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
 if(k>.95){c.save();c.globalAlpha=.026*smooth(.95,1,k);rect(c,0,0,w,h,c.createPattern(grain,'repeat'));c.restore()}
}

function fit(canvas,bounds,limit){
 const ratio=Math.min(window.devicePixelRatio || 1,2,Math.sqrt(limit/(bounds.width*bounds.height)));
 canvas.width=Math.round(bounds.width*ratio);canvas.height=Math.round(bounds.height*ratio);
}
function welcome(){
 const modal=document.getElementById('arrival'),replay=document.getElementById('replay');
 const movie=modal.querySelector('canvas'),cover=document.querySelector('.cover'),still=cover.querySelector('canvas');
 const skip=modal.querySelector('button'),progress=modal.querySelector('.timeline i');
 const mobile=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const auto=new URL(location.href).searchParams.get('motion')!=='0';
 const logo=document.querySelector('header img'),room=new Image();
 room.src='atelier.webp';
 let assets,frame,timer,running=false,pending=auto&&!reduced.matches;
 let stillReady=false,screen,box,inline=false,dirty=true;
 let idleTimer,idleFrame,nextSide=-1;
 function pausePassages(){
  clearTimeout(idleTimer);cancelAnimationFrame(idleFrame);
 }
 function schedulePassage(){
  pausePassages();
  if(!auto||reduced.matches||running||!visible())return;
  idleTimer=setTimeout(()=>{
   if(!visible()||running)return;
   const side=nextSide;
   nextSide=-side;
   const w=still.width,h=still.height;
   const s=endFocus(w,h)/6.2;
   const c=still.getContext('2d');
   let start,last=-Infinity;
   function step(now){
    if(!visible()||running||reduced.matches)return;
    start??=now;
    const time=(now-start)/1000;
    if(now-last>=36||time>=1.9){
     last=now;
     // Seule la baie concernée est repeinte, avec ses occlusions au premier plan.
     c.save();
     try{
      c.beginPath();c.rect(w/2+(side<0?-3:1.85)*s-2,h*.53-.55*s-2,1.15*s+4,2*s+4);c.clip();
      draw(still,assets,1,w,h,undefined,{side,time});
     }finally{c.restore()}
    }
    if(time<1.9)idleFrame=requestAnimationFrame(step);
    else schedulePassage();
   }
   idleFrame=requestAnimationFrame(step);
  },nextSide===-1?5800:8700);
 }
 function visible(){
  return !document.hidden&&cover.offsetWidth>0&&cover.getBoundingClientRect().bottom>0;
 }
 function stop(){
  pausePassages();
  clearTimeout(timer);
  cancelAnimationFrame(frame);
  running=false;
  if(modal.open)modal.close();
  movie.width=movie.height=1;
 }
 function measure(){
  box=cover.getBoundingClientRect();
  if(!box.width||!box.height)return;
  fit(still,box,mobile.matches?330000:1200000);
  if(!running||inline)draw(still,assets,1,still.width,still.height);
  if(modal.open){
   screen=modal.getBoundingClientRect();
   fit(movie,screen,mobile.matches?480000:1050000);
  }
  dirty=false;
  stillReady=!running||inline;
 }
 function finish(){
  const redraw=inline||dirty||!stillReady;
  stop();
  if(redraw&&assets&&visible())measure();
  schedulePassage();
 }
 function begin(){
  if(!assets||running||!visible())return;
  pausePassages();
  pending=false;
  inline=!modal.showModal;
  if(!inline){
   modal.style.clipPath='none';
   modal.style.opacity=1;
   skip.style.opacity=1;
   progress.style.transform='scaleX(0)';
   try{modal.showModal()}catch{inline=true}
  }
  running=true;
  const target=inline?still:movie;
  let start;
  function play(now){
   if(!running)return;
   try{
    if(dirty)measure();
    start??=now;
    const t=clamp((now-start)/4450);
    if(t===1){finish();return}
    // Le clap et le travelling se terminent avant le raccord au cadre fixe.
    const k=clamp(t/.8);
    if(!stillReady&&t>=.7){
     draw(still,assets,1,still.width,still.height);
     stillReady=true;
    }
    const reveal=inline?0:smooth(.8,.975,t);
    const W=target.width,H=target.height;
    if(inline)draw(target,assets,k,W,H);
    else{
     const endW=W*box.width/screen.width,endH=H*box.height/screen.height;
     const w=mix(W,endW,reveal),h=mix(H,endH,reveal);
     const left=(box.left-screen.left||0)*reveal,top=(box.top-screen.top||0)*reveal;
     skip.style.opacity=1-smooth(.71,.8,t);
     progress.style.transform='scaleX('+clamp(t/.8)+')';
     progress.style.opacity=1-smooth(.795,.82,t);
     modal.style.clipPath='inset('+top+'px '+(screen.width*(1-w/W)-left)+'px '+(screen.height*(1-h/H)-top)+'px '+left+'px)';
     modal.style.opacity=1-smooth(.96,1,t);
     const ctx=target.getContext('2d',{alpha:false});
     ctx.save();
     try{
      ctx.translate(left*W/screen.width,top*H/screen.height);
      draw(target,assets,k,w,h,undefined,null,reveal?{
       from:endFocus(W,H),to:endFocus(endW,endH),t:reveal
      }:null);
     }finally{ctx.restore()}
    }
    frame=requestAnimationFrame(play);
   }catch{finish()}
  }
  dirty=true;
  timer=setTimeout(finish,6200);
  play(performance.now());
 }
 function refresh(){
  dirty=true;
  if(!visible()){stop();return}
  if(!assets||running)return;
  if(pending&&!reduced.matches&&!document.activeElement?.matches?.('input,textarea,select'))begin();
  else{pending=false;measure();schedulePassage()}
 }
 skip.onclick=finish;
 modal.addEventListener('cancel',finish);
 try{
  const ready=img=>img.complete!==false&&img.naturalWidth>0;
  assets=materials(logo,ready(room)?room:null,mobile.matches);
  for(const img of [logo,room]){
   if(ready(img))continue;
   img.addEventListener?.('load',()=>{
    assets.updateImage(img);
    if(running)dirty=true;
    else refresh();
   },{once:true});
  }
  replay.hidden=false;
  replay.onclick=()=>{window.scrollTo(0,0);begin()};
  if(window.ResizeObserver)new ResizeObserver(()=>{
   const next=cover.getBoundingClientRect();
   if(next.width!==box?.width||next.height!==box?.height)refresh();
  }).observe(cover);
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)pausePassages();
   else if(!running)refresh();
  }).observe(cover);
  window.addEventListener('resize',refresh);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',e=>{if(e.persisted){pending=auto&&!reduced.matches;refresh()}});
  reduced.addEventListener?.('change',()=>{if(reduced.matches){pending=false;dirty=true;finish()}});
  refresh();
 }catch{stop()}
}
welcome();

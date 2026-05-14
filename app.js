/* ═══════════════════════════════════════════════════════════════
   MODERN 3+1 DAİRE – PROFESYonel MİMARİ 3D GÖRSELLEŞTİRME
   145 m² Brüt / 121 m² Net
   ═══════════════════════════════════════════════════════════════ */

/* ── INLINE OrbitControls ── */
THREE.OrbitControls=function(e,t){this.object=e,this.domElement=t,this.target=new THREE.Vector3,this.enableDamping=!0,this.dampingFactor=.06,this.minDistance=2,this.maxDistance=120,this.maxPolarAngle=Math.PI/2-.01;let n=this,i=new THREE.Spherical,o=new THREE.Spherical,r=1,a=new THREE.Vector3,s=new THREE.Vector2,c=new THREE.Vector2,h=new THREE.Vector2,l=-1;function d(){let e=n.object.position,t=e.clone().sub(n.target);i.setFromVector3(t),i.theta+=o.theta*n.dampingFactor,i.phi+=o.phi*n.dampingFactor,i.phi=Math.max(.01,Math.min(n.maxPolarAngle,i.phi)),i.radius*=r,i.radius=Math.max(n.minDistance,Math.min(n.maxDistance,i.radius)),n.target.add(a),t.setFromSpherical(i),e.copy(n.target).add(t),n.object.lookAt(n.target),o.theta*=1-n.dampingFactor,o.phi*=1-n.dampingFactor,a.multiplyScalar(1-n.dampingFactor),r=1}t.addEventListener("mousedown",function(e){0===e.button?(l=0,s.set(e.clientX,e.clientY)):2===e.button&&(l=2,s.set(e.clientX,e.clientY)),-1!==l&&(t.addEventListener("mousemove",p),t.addEventListener("mouseup",u))}),t.addEventListener("wheel",function(e){e.preventDefault(),e.deltaY<0?r/=.95:r*=.95},{passive:!1}),t.addEventListener("contextmenu",e=>e.preventDefault());function p(e){0===l?(c.set(e.clientX,e.clientY),h.subVectors(c,s).multiplyScalar(.004),o.theta-=h.x,o.phi-=h.y,s.copy(c)):2===l&&(c.set(e.clientX,e.clientY),h.subVectors(c,s),function(e,t){let i=new THREE.Vector3;i.setFromMatrixColumn(n.object.matrix,0),i.multiplyScalar(-e),a.add(i),i.setFromMatrixColumn(n.object.matrix,1),i.multiplyScalar(t),a.add(i)}(2*h.x*i.radius/t.clientHeight,2*h.y*i.radius/t.clientHeight),s.copy(c))}function u(){l=-1,t.removeEventListener("mousemove",p),t.removeEventListener("mouseup",u)}this.update=function(){d()}};

(function(){
'use strict';
const V3=THREE.Vector3, PI=Math.PI;
const cn=document.getElementById('c');

/* ═══════════════════════════════════════════════
   RENDERER + SAHNE
   ═══════════════════════════════════════════════ */
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xf0eeea);

const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false});
R.setPixelRatio(Math.min(devicePixelRatio,2));
R.shadowMap.enabled=true;
R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;
R.toneMappingExposure=0.85;
R.outputEncoding=THREE.sRGBEncoding;
R.physicallyCorrectLights=true;
cn.appendChild(R.domElement);

const cam=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,0.1,500);
cam.position.set(-7.2,20,31.2);
const ctrl=new THREE.OrbitControls(cam,R.domElement);
ctrl.target.set(10.8,0,6.78);

/* ═══════════════════════════════════════════════
   AYDINLATMA SİSTEMİ – Stüdyo kalitesi
   ═══════════════════════════════════════════════ */
// Ana güneş ışığı (sıcak)
const sun=new THREE.DirectionalLight(0xfff4e6,2.2);
sun.position.set(-18,40,25);
sun.castShadow=true;
sun.shadow.mapSize.set(4096,4096);
sun.shadow.camera.left=-28;sun.shadow.camera.right=34;
sun.shadow.camera.top=26;sun.shadow.camera.bottom=-26;
sun.shadow.camera.near=1;sun.shadow.camera.far=100;
sun.shadow.bias=-0.0002;sun.shadow.normalBias=0.015;
sun.shadow.radius=3;
scene.add(sun);

// Fill ışık (soğuk – gölge tarafı)
const fill=new THREE.DirectionalLight(0xc8daff,0.6);
fill.position.set(25,20,-15);
scene.add(fill);

// Gökyüzü ışığı
const hemi=new THREE.HemisphereLight(0xdde8ff,0x8a7548,1.0);
scene.add(hemi);

// Zemin bounce ışığı
const bounce=new THREE.DirectionalLight(0xf5ead0,0.5);
bounce.position.set(0,-5,0);
scene.add(bounce);

/* ═══════════════════════════════════════════════
   GRUPLAR
   ═══════════════════════════════════════════════ */
const G={};
const buildingRoot=new THREE.Group();
const S=1.2; // Ölçek faktörü – alan büyütme
buildingRoot.scale.set(S,1,S);
scene.add(buildingRoot);
['ground','floor','walls','extWall','glass','doors','furn','fix','light','dims','text','sheet','ceil'].forEach(
  n=>{G[n]=new THREE.Group();buildingRoot.add(G[n]);}
);
window._printScene=scene;
window._printGroups=G;
window._printRoot=buildingRoot;

/* ═══════════════════════════════════════════════
   PROSEDÜREL DOKULAR – GERÇEKÇİ İNŞAAT MALZEMELERİ
   (Bump map + roughness map destekli PBR)
   ═══════════════════════════════════════════════ */
function texCv(w,h,fn){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  fn(cv.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(cv);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=R.capabilities.getMaxAnisotropy();
  return t;
}

// Bump map üretici – renk dokusundan gri tonlamalı yükseklik haritası
function makeBump(colorTex,w,h,contrast){
  return texCv(w,h,(c,cw,ch)=>{
    c.drawImage(colorTex.image,0,0,cw,ch);
    const id=c.getImageData(0,0,cw,ch);
    const d=id.data;
    const con=contrast||1.5;
    for(let i=0;i<d.length;i+=4){
      const gray=Math.min(255,Math.max(0,((d[i]*0.299+d[i+1]*0.587+d[i+2]*0.114)-128)*con+128));
      d[i]=d[i+1]=d[i+2]=gray;
    }
    c.putImageData(id,0,0);
  });
}

// Roughness map üretici
function makeRough(w,h,base,variation,fn){
  return texCv(w,h,(c,cw,ch)=>{
    const b=Math.floor(base*255);
    c.fillStyle=`rgb(${b},${b},${b})`;c.fillRect(0,0,cw,ch);
    if(fn) fn(c,cw,ch,variation);
    else{
      for(let i=0;i<cw*ch*0.02;i++){
        const v=Math.floor((base+Math.random()*variation-variation/2)*255);
        c.fillStyle=`rgb(${v},${v},${v})`;
        const sz=2+Math.random()*6;
        c.fillRect(Math.random()*cw,Math.random()*ch,sz,sz);
      }
    }
  });
}

// ── Laminat parke – gerçek meşe tahta ──
const texWood=texCv(2048,2048,(c,w,h)=>{
  c.fillStyle='#b89558';c.fillRect(0,0,w,h);
  const lh=128; // Daha geniş lameller (gerçekçi 15cm genişlik)
  for(let y=0;y<h;y+=lh){
    const bright=0.90+Math.random()*0.18;
    const hue=Math.random()>0.5?1:0.95;
    c.fillStyle=`rgba(${Math.floor(170*bright*hue)},${Math.floor(135*bright)},${Math.floor(78*bright)},0.7)`;
    c.fillRect(0,y,w,lh-2);
    // Derz çizgisi (koyu, belirgin)
    c.fillStyle='rgba(60,45,25,0.45)';c.fillRect(0,y+lh-2,w,2);
    // Dikey pah çizgisi (lamel uç birleşimleri)
    const segs=3+Math.floor(Math.random()*2);
    for(let s=0;s<segs;s++){
      const sx=(w/segs)*s+(Math.random()*40-20);
      c.fillStyle='rgba(60,45,25,0.3)';c.fillRect(sx,y,2,lh);
    }
    // Damar dokusu (daha yoğun, daha gerçekçi)
    for(let i=0;i<60;i++){
      const alpha=0.02+Math.random()*0.06;
      c.strokeStyle=`rgba(${65+Math.random()*40},${45+Math.random()*30},${20+Math.random()*15},${alpha})`;
      c.lineWidth=0.2+Math.random()*2.5;
      c.beginPath();
      const sy=y+Math.random()*lh;
      c.moveTo(0,sy);
      for(let x=0;x<w;x+=4){
        c.lineTo(x,sy+Math.sin(x*0.005+i*0.6)*4+Math.sin(x*0.018+i)*2+Math.sin(x*0.042)*0.8);
      }
      c.stroke();
    }
    // Budak noktaları
    if(Math.random()>0.82){
      const kx=Math.random()*w,ky=y+Math.random()*lh;
      const kr=6+Math.random()*10;
      const gr=c.createRadialGradient(kx,ky,0,kx,ky,kr);
      gr.addColorStop(0,'rgba(55,38,18,0.2)');
      gr.addColorStop(0.5,'rgba(65,48,28,0.12)');
      gr.addColorStop(1,'rgba(70,50,25,0)');
      c.fillStyle=gr;c.beginPath();c.ellipse(kx,ky,kr,kr*0.7,Math.random()*Math.PI,0,2*Math.PI);c.fill();
    }
  }
});texWood.repeat.set(2.5,2.5);

// Parke bump map
const texWoodBump=makeBump(texWood,1024,1024,1.8);
texWoodBump.repeat.set(2.5,2.5);

// ── Seramik karo – 60×60 porselen ──
const texTile=texCv(2048,2048,(c,w,h)=>{
  c.fillStyle='#e6e3dd';c.fillRect(0,0,w,h);
  const ts=256; // 60cm karo
  for(let y=0;y<h;y+=ts)for(let x=0;x<w;x+=ts){
    const v=Math.random()*6;
    c.fillStyle=`rgb(${226+v},${223+v},${217+v})`;
    c.fillRect(x+3,y+3,ts-6,ts-6);
    // Derz hattı (çimento dolgu – koyu gri)
    c.fillStyle='rgba(130,125,118,0.55)';
    c.fillRect(x,y,ts,3);c.fillRect(x,y,3,ts);
    // Yüzey mikro dokusu (porselen taneleri)
    for(let i=0;i<18;i++){
      c.fillStyle=`rgba(${195+Math.random()*25},${192+Math.random()*25},${185+Math.random()*25},${0.04+Math.random()*0.05})`;
      const sz=3+Math.random()*15;
      c.fillRect(x+3+Math.random()*(ts-6),y+3+Math.random()*(ts-6),sz,sz);
    }
    // Hafif parlaklık varyasyonu
    if(Math.random()>0.6){
      const gr=c.createRadialGradient(x+ts/2,y+ts/2,0,x+ts/2,y+ts/2,ts/2);
      gr.addColorStop(0,'rgba(255,255,255,0.03)');gr.addColorStop(1,'rgba(0,0,0,0.01)');
      c.fillStyle=gr;c.fillRect(x,y,ts,ts);
    }
  }
});texTile.repeat.set(3,3);

const texTileBump=texCv(1024,1024,(c,w,h)=>{
  c.fillStyle='#808080';c.fillRect(0,0,w,h);
  const ts=128;
  for(let y=0;y<h;y+=ts)for(let x=0;x<w;x+=ts){
    c.fillStyle='#888';c.fillRect(x+2,y+2,ts-4,ts-4);
    c.fillStyle='#444';c.fillRect(x,y,ts,2);c.fillRect(x,y,2,ts);
  }
});texTileBump.repeat.set(3,3);

// ── Islak zemin – 30×30 mat seramik (banyo) ──
const texWet=texCv(2048,2048,(c,w,h)=>{
  c.fillStyle='#afc5d2';c.fillRect(0,0,w,h);
  const ts=128; // 30cm karo
  for(let y=0;y<h;y+=ts)for(let x=0;x<w;x+=ts){
    const v=Math.random()*12;
    c.fillStyle=`rgb(${168+v},${190+v},${206+v})`;
    c.fillRect(x+2,y+2,ts-4,ts-4);
    c.fillStyle='rgba(90,110,125,0.5)';
    c.fillRect(x,y,ts,2);c.fillRect(x,y,2,ts);
    // Su lekesi efekti (gerçekçi banyo)
    if(Math.random()>0.8){
      const gr=c.createRadialGradient(x+ts/2,y+ts/2,0,x+ts/2,y+ts/2,ts*0.4);
      gr.addColorStop(0,'rgba(140,170,190,0.08)');gr.addColorStop(1,'rgba(140,170,190,0)');
      c.fillStyle=gr;c.fillRect(x,y,ts,ts);
    }
  }
});texWet.repeat.set(3,3);

const texWetBump=texCv(1024,1024,(c,w,h)=>{
  c.fillStyle='#808080';c.fillRect(0,0,w,h);
  const ts=64;
  for(let y=0;y<h;y+=ts)for(let x=0;x<w;x+=ts){
    c.fillStyle='#8a8a8a';c.fillRect(x+1,y+1,ts-2,ts-2);
    c.fillStyle='#3a3a3a';c.fillRect(x,y,ts,2);c.fillRect(x,y,2,ts);
  }
});texWetBump.repeat.set(3,3);

// ── Balkon deck – thermowood ──
const texDeck=texCv(2048,1024,(c,w,h)=>{
  c.fillStyle='#a08968';c.fillRect(0,0,w,h);
  const bw=56;
  for(let x=0;x<w;x+=bw){
    const v=Math.random()*18;
    const warm=Math.random()>0.5?5:0;
    c.fillStyle=`rgb(${152+v+warm},${128+v},${98+v})`;
    c.fillRect(x+2,0,bw-4,h);
    // Ahşap damarları
    for(let i=0;i<35;i++){
      c.strokeStyle=`rgba(${70+Math.random()*20},${55+Math.random()*15},${35+Math.random()*10},${0.03+Math.random()*0.05})`;
      c.lineWidth=0.3+Math.random()*1.5;
      c.beginPath();const y=Math.random()*h;
      c.moveTo(x+2,y);c.lineTo(x+bw-2,y+Math.random()*6-3);c.stroke();
    }
    // Vidalar (2 sıra)
    for(let vy=h*0.15;vy<h;vy+=h*0.35){
      c.fillStyle='rgba(80,80,80,0.3)';
      c.beginPath();c.arc(x+bw/2,vy,2.5,0,Math.PI*2);c.fill();
      c.fillStyle='rgba(120,120,120,0.2)';
      c.beginPath();c.arc(x+bw/2,vy,1.5,0,Math.PI*2);c.fill();
    }
    // Ara boşluk (koyu şerit)
    c.fillStyle='rgba(40,30,18,0.5)';c.fillRect(x,0,2,h);c.fillRect(x+bw-2,0,2,h);
  }
});texDeck.repeat.set(2,3);

// ── Mermer tezgah – Calacatta benzeri ──
const texMarble=texCv(2048,2048,(c,w,h)=>{
  // Temel: sıcak beyaz
  const bg=c.createLinearGradient(0,0,w,h);
  bg.addColorStop(0,'#f4efe7');bg.addColorStop(0.5,'#f0ebe3');bg.addColorStop(1,'#ede7df');
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  // Ana damarlar (kalın, gri-altın)
  for(let i=0;i<12;i++){
    c.strokeStyle=`rgba(${130+Math.random()*30},${125+Math.random()*20},${110+Math.random()*20},${0.06+Math.random()*0.12})`;
    c.lineWidth=1+Math.random()*6;
    c.beginPath();
    let x=Math.random()*w*0.3,y=Math.random()*h;
    c.moveTo(x,y);
    for(let s=0;s<12;s++){
      x+=(30+Math.random()*60);y+=(-30+Math.random()*60);
      const cx=x+Math.random()*30-15,cy=y+Math.random()*30-15;
      c.quadraticCurveTo(cx,cy,x,y);
    }
    c.stroke();
  }
  // İnce damarlar
  for(let i=0;i<50;i++){
    c.strokeStyle=`rgba(${155+Math.random()*30},${148+Math.random()*25},${138+Math.random()*25},${0.02+Math.random()*0.05})`;
    c.lineWidth=0.2+Math.random()*1.5;
    c.beginPath();
    let x=Math.random()*w,y=Math.random()*h;
    c.moveTo(x,y);
    for(let s=0;s<6;s++){
      x+=(-50+Math.random()*100);y+=(-30+Math.random()*60);
      c.quadraticCurveTo(x+Math.random()*15,y+Math.random()*15,x,y);
    }
    c.stroke();
  }
  // Parlaklık gradyan
  const gr=c.createRadialGradient(w*.35,h*.3,0,w*.5,h*.5,w*.8);
  gr.addColorStop(0,'rgba(255,255,255,0.05)');gr.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=gr;c.fillRect(0,0,w,h);
});

// ── Duvar sıvası – alçı sıva üzeri boya ──
const texPlaster=texCv(1024,1024,(c,w,h)=>{
  c.fillStyle='#f3f1ec';c.fillRect(0,0,w,h);
  // Rulo izi dokusu (dikey çizgiler – boya rulosu geçişi)
  for(let x=0;x<w;x+=12){
    c.fillStyle=`rgba(${238+Math.random()*10},${236+Math.random()*10},${228+Math.random()*10},${0.04+Math.random()*0.03})`;
    c.fillRect(x,0,6+Math.random()*4,h);
  }
  // Sıva taneleri
  for(let i=0;i<2000;i++){
    const v=Math.random()*20;
    c.fillStyle=`rgba(${225+v},${222+v},${215+v},${0.015+Math.random()*0.02})`;
    const sz=1+Math.random()*5;
    c.fillRect(Math.random()*w,Math.random()*h,sz,sz);
  }
  // Mikro çatlaklar (eski bina hissi – çok hafif)
  for(let i=0;i<5;i++){
    c.strokeStyle=`rgba(190,185,175,${0.02+Math.random()*0.02})`;
    c.lineWidth=0.3;
    c.beginPath();
    let px=Math.random()*w,py=Math.random()*h;
    c.moveTo(px,py);
    for(let s=0;s<4;s++){px+=Math.random()*40-20;py+=Math.random()*60;c.lineTo(px,py);}
    c.stroke();
  }
});texPlaster.repeat.set(4,4);

const texPlasterBump=texCv(512,512,(c,w,h)=>{
  c.fillStyle='#808080';c.fillRect(0,0,w,h);
  for(let i=0;i<1200;i++){
    const v=128+Math.floor(Math.random()*30-15);
    c.fillStyle=`rgb(${v},${v},${v})`;
    const sz=1+Math.random()*4;
    c.fillRect(Math.random()*w,Math.random()*h,sz,sz);
  }
});texPlasterBump.repeat.set(4,4);

// ── Beton doku (döşeme plağı) ──
const texConcrete=texCv(1024,1024,(c,w,h)=>{
  c.fillStyle='#c8c4bc';c.fillRect(0,0,w,h);
  // Agrega taneleri
  for(let i=0;i<3000;i++){
    const v=Math.random()*35;
    c.fillStyle=`rgba(${175+v},${170+v},${162+v},${0.03+Math.random()*0.04})`;
    const sz=1+Math.random()*4;
    c.fillRect(Math.random()*w,Math.random()*h,sz,sz);
  }
  // Kalıp izi çizgileri
  for(let i=0;i<4;i++){
    c.fillStyle='rgba(160,155,148,0.06)';
    c.fillRect(0,Math.random()*h,w,1+Math.random()*2);
  }
});texConcrete.repeat.set(3,3);

// ── Kumaş dokusu – dokuma efekti ──
const texFabric=texCv(1024,1024,(c,w,h)=>{
  c.fillStyle='#b5a898';c.fillRect(0,0,w,h);
  // Atkı-çözgü dokuması
  for(let y=0;y<h;y+=3)for(let x=0;x<w;x+=3){
    const shift=((Math.floor(x/3)+Math.floor(y/3))%2===0)?1:0;
    const v=Math.random()*18;
    if(shift) c.fillStyle=`rgba(${155+v},${145+v},${132+v},0.15)`;
    else c.fillStyle=`rgba(${185+v},${175+v},${160+v},0.10)`;
    c.fillRect(x,y,3,3);
  }
  // İplik dokusu
  for(let y=0;y<h;y+=6){
    c.strokeStyle=`rgba(140,130,118,${0.03+Math.random()*0.03})`;
    c.lineWidth=0.5;
    c.beginPath();c.moveTo(0,y);
    for(let x=0;x<w;x+=8) c.lineTo(x,y+Math.sin(x*0.1)*0.5);
    c.stroke();
  }
});texFabric.repeat.set(2,2);

/* ═══════════════════════════════════════════════
   MALZEME SİSTEMİ
   ═══════════════════════════════════════════════ */
function mt(c,r,m,ex){return new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m||0,...(ex||{})});}

const M={
  // Duvarlar – alçı sıva + boya
  wall:     (()=>{const m=mt(0xe8e4da,.72);m.map=texPlaster;m.bumpMap=texPlasterBump;m.bumpScale=0.025;return m;})(),
  wallExt:  (()=>{const m=mt(0xc5c0b5,.68);m.bumpMap=texConcrete;m.bumpScale=0.03;return m;})(),
  wallCut:  mt(0xb0aaa0,.55),
  crown:    mt(0xe8e5de,.3,.02),
  base:     mt(0xd5d0c8,.35,.02),

  // Cam – Low-E çift cam
  glass:    mt(0x7ab8d8,.04,.20,{transparent:true,opacity:0.30,side:THREE.DoubleSide,envMapIntensity:2.0}),
  glassExt: mt(0x5a98c0,.06,.15,{transparent:true,opacity:0.22}),

  // Doğrama – antrasit alüminyum
  frame:    mt(0x222222,.22,.60),
  frameLt:  mt(0x333333,.20,.52),
  sill:     mt(0xd5cec2,.18,.08),

  // Kapılar – MDF lake
  door:     mt(0xe8e4de,.32,.02),
  doorFr:   mt(0xd8d4cc,.30,.02),
  doorWood: mt(0x5c3e1e,.42),
  handle:   mt(0xc8c8c8,.05,.92),

  // Zeminler – belirgin renkler
  woodFl:   (()=>{const m=mt(0x9a7840,.35);m.map=texWood;m.bumpMap=texWoodBump;m.bumpScale=0.02;return m;})(),
  tileFl:   (()=>{const m=mt(0xd0ccc2,.20);m.map=texTile;m.bumpMap=texTileBump;m.bumpScale=0.03;return m;})(),
  wetFl:    (()=>{const m=mt(0x88a8b8,.10);m.map=texWet;m.bumpMap=texWetBump;m.bumpScale=0.035;return m;})(),
  deckFl:   (()=>{const m=mt(0x8a7050,.45);m.map=texDeck;m.bumpScale=0.025;return m;})(),

  // Yapı elemanları
  slab:     (()=>{const m=mt(0xa8a498,.50);m.map=texConcrete;m.bumpMap=texConcrete;m.bumpScale=0.015;return m;})(),
  cntTop:   (()=>{const m=mt(0xe8e2d8,.04,.06);m.map=texMarble;return m;})(),
  cab:      mt(0xe8e4dc,.26,.03),
  cabDark:  mt(0x382510,.40,.02),
  steel:    mt(0xa8a8a8,.08,.78),
  chrome:   mt(0xd0d0d0,.03,.94),
  appli:    mt(0xd8d8d8,.10,.38),
  porc:     mt(0xf0eeea,.03,.04),
  mirror:   mt(0xc8dae8,.02,.60,{envMapIntensity:2.5}),
  fab:      (()=>{const m=mt(0x9a8e7a,.72);m.map=texFabric;return m;})(),
  fabDk:    mt(0x4a4038,.65),
  cush:     mt(0xc8bfb0,.75),
  pill:     mt(0xddd5c8,.80),
  matt:     mt(0xe8e4dc,.72),
  bedFr:    mt(0xd8d2c8,.38,.02),
  hboard:   mt(0x5a4428,.42),
  hboardFab:mt(0x685848,.60),
  desk:     mt(0x8a6830,.32,.02),
  deskWht:  mt(0xddd8ce,.24,.03),
  rug:      mt(0xb8b0a2,.82),
  tvScr:    mt(0x020208,.01,.10),
  tvBod:    mt(0x0e0e0e,.16,.12),
  metal:    mt(0x787878,.18,.68),
  metalGold:mt(0xb07818,.16,.80),
  railing:  mt(0x383838,.16,.74),
  railGlass:mt(0x70a8c0,.04,.12,{transparent:true,opacity:0.22}),
  sheet:    new THREE.MeshBasicMaterial({color:0xffffff}),
  ceil:     mt(0xf0ede8,.80),
  plant:    mt(0x2d5820,.70),
  plantPot: mt(0xb0a088,.50,.04),
  curtain:  mt(0xddd5c5,.60,0,{transparent:true,opacity:0.50,side:THREE.DoubleSide}),
  cushAcc:  mt(0x685840,.65),
};

/* ═══════════════════════════════════════════════
   YARDIMCI FONKSİYONLAR
   ═══════════════════════════════════════════════ */
function add(g,o){g.add(o);return o;}

function bx(g,w,h,d,m,x,y,z,edge){
  const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
  o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;
  if(edge===true){
    o.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(o.geometry),
      new THREE.LineBasicMaterial({color:0x000000,transparent:true,opacity:0.06})
    ));
  }
  return add(g,o);
}

function cy(g,rt,rb,h,m,x,y,z,s=16){
  const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s),m);
  o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;
  return add(g,o);
}

function pl(g,x,z,w,d,m,y=0.005){
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);
  o.rotation.x=-PI/2;o.position.set(x,y,z);o.receiveShadow=true;return add(g,o);
}

function ln(g,pts,col=0x000000,op=1){
  return add(g,new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({color:col,transparent:op<1,opacity:op})
  ));
}

function label(text,x,z,o={}){
  const w=o.w||360,h=o.h||96,sc=o.scale||1,col=o.color||'#555',wt=o.weight||600,sz=o.size||26;
  const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;
  const c=cv.getContext('2d');
  c.scale(2,2);  // HiDPI
  c.clearRect(0,0,w,h);
  c.fillStyle=col;
  c.font=`${wt} ${sz}px Inter,system-ui,sans-serif`;
  c.textAlign='center';c.textBaseline='middle';
  const lines=text.split('|');
  lines.forEach((t,i,a)=>c.fillText(t,w/2,h/2+(i-(a.length-1)/2)*(sz+4)));
  const s=new THREE.Sprite(new THREE.SpriteMaterial({
    map:new THREE.CanvasTexture(cv),depthTest:false,transparent:true
  }));
  s.renderOrder=999;
  s.position.set(x,o.y||0.12,z);
  s.scale.set(w/210*sc,h/210*sc,1);
  return add(o.group||G.text,s);
}

/* ═══════════════════════════════════════════════
   BİNA PARAMETRELERİ
   ═══════════════════════════════════════════════ */
const W=17.9, D=11.3, H=2.8, T=0.22, Ti=0.15;
const SILL=0.90, WTOP=2.40;

/* ── ZEMİN ── */
// Çevre zemin – beton/peyzaj
const gndGeo=new THREE.PlaneGeometry(60,45);
const gndMat=mt(0xddd8d0,.55);
const gnd=new THREE.Mesh(gndGeo,gndMat);
gnd.rotation.x=-PI/2;gnd.position.set(W/2,-0.08,D/2);gnd.receiveShadow=true;
G.ground.add(gnd);

// Grid çizgileri
for(let i=-15;i<=45;i+=1){
  const op=i%5===0?0.08:0.03;
  ln(G.ground,[new V3(i,-0.075,-12),new V3(i,-0.075,D+12)],0x888888,op);
  ln(G.ground,[new V3(-15,-0.075,i),new V3(W+15,-0.075,i)],0x888888,op);
}

// Bina döşeme plağı
bx(G.floor,W+0.02,0.14,D+0.02,M.slab,W/2,-0.07,D/2,true);

/* ── ODA ZEMİNLERİ ── */
const rooms=[
  {n:'BALKON|6.5 m²',            x:0.75, z:3.25, w:1.5, d:3.5, m:M.deckFl},
  {n:'KİLER|4.5 m²',             x:0.75, z:0.75, w:1.35,d:1.35,m:M.tileFl},
  {n:'MUTFAK|21.3 m²',           x:3.5,  z:2.5,  w:4.0, d:5.0, m:M.woodFl},
  {n:'WC 1|3.3 m²',              x:6.5,  z:1.25, w:1.8, d:2.3, m:M.wetFl},
  {n:'WC 2|3.3 m²',              x:6.5,  z:3.75, w:1.8, d:2.3, m:M.wetFl},
  {n:'ANTRE + HOL|36.7 m²',      x:10.0, z:2.5,  w:4.8, d:5.0, m:M.tileFl},
  {n:'KORİDOR|18.0 m²',          x:6.25, z:5.60, w:12.5,d:1.08,m:M.tileFl},
  {n:'GİYİNME ODASI|7.5 m²',     x:1.25, z:7.20, w:2.3, d:1.72,m:M.woodFl},
  {n:'EBEVEYN YATAK ODASI|25.9 m²',x:2.75, z:9.75, w:5.25,d:3.05,m:M.woodFl},
  {n:'BANYO|9.2 m²',             x:6.5,  z:7.45, w:1.8, d:2.35,m:M.wetFl},
  {n:'EBEVEYN BANYOSU|7.1 m²',   x:6.5,  z:10.0, w:1.8, d:2.35,m:M.wetFl},
  {n:'ÇOCUK ODASI 1|18.1 m²',    x:8.75, z:8.75, w:2.3, d:5.0, m:M.woodFl},
  {n:'ÇOCUK ODASI 2|17.1 m²',    x:11.25,z:8.75, w:2.3, d:5.0, m:M.woodFl},
  {n:'BALKON|16.1 m²',           x:15.2, z:1.05, w:5.25,d:1.85,m:M.deckFl},
  {n:'SALON + YEMEK|55.4 m²',    x:15.2, z:5.65, w:5.25,d:7.0, m:M.woodFl},
  {n:'BALKON|16.1 m²',           x:15.2, z:10.25,w:5.25,d:1.95,m:M.deckFl},
];
rooms.forEach(r=>{
  pl(G.floor,r.x,r.z,r.w,r.d,r.m,0.01);
  label(r.n,r.x,r.z,{scale:0.42,w:420,h:80,size:20,y:0.04,color:'#666',weight:500});
});

/* ═══════════════════════════════════════════════════════════════
   DUVAR SİSTEMİ
   Segment bazlı – gerçek açıklıklarla
   ═══════════════════════════════════════════════════════════════ */

// Katı duvar segmenti
function ws(x,z,w,d,ext){
  const mat=ext?M.wallExt:M.wall;
  const o=bx(G.walls,w,H,d,mat,x,H/2,z,true);
  // Süpürgelik
  if(Math.max(w,d)>0.3){
    bx(G.walls,w+0.008,0.08,d+0.008,M.base,x,0.04,z,false);
  }
  // Karniş
  bx(G.walls,w+0.012,0.035,d+0.012,M.crown,x,H-0.015,z,false);
  return o;
}

// Pencere: Yatay duvarda
function winH(cx,z,winW){
  const glH=WTOP-SILL;
  // Parapet
  bx(G.walls,winW,SILL,T,M.wall,cx,SILL/2,z,false);
  // Lento
  const lH=H-WTOP;
  bx(G.walls,winW,lH,T,M.wall,cx,WTOP+lH/2,z,false);
  // Denizlik (dışarı çıkıntılı, mermer)
  bx(G.glass,winW+0.08,0.035,T+0.14,M.cntTop,cx,SILL-0.018,z);
  // Cam
  bx(G.glass,winW-0.08,glH-0.06,0.02,M.glass,cx,SILL+glH/2,z);
  // Kasa – üst
  bx(G.glass,winW,0.05,0.065,M.frame,cx,WTOP,z);
  // Kasa – alt
  bx(G.glass,winW,0.04,0.06,M.frame,cx,SILL,z);
  // Kasa – yan
  bx(G.glass,0.04,glH,0.06,M.frame,cx-winW/2,SILL+glH/2,z);
  bx(G.glass,0.04,glH,0.06,M.frame,cx+winW/2,SILL+glH/2,z);
  // Kayıtlar (dikey bölmeler)
  const n=Math.max(2,Math.round(winW/0.65));
  for(let i=1;i<n;i++){
    const px=cx-winW/2+(winW/n)*i;
    bx(G.glass,0.022,glH-0.04,0.028,M.frameLt,px,SILL+glH/2,z);
  }
  // Yatay kayıt (orta)
  bx(G.glass,winW-0.06,0.022,0.028,M.frameLt,cx,SILL+glH*0.55,z);
}

// Pencere: Dikey duvarda
function winV(x,cz,winD){
  const glH=WTOP-SILL;
  bx(G.walls,T,SILL,winD,M.wall,x,SILL/2,cz,false);
  const lH=H-WTOP;
  bx(G.walls,T,lH,winD,M.wall,x,WTOP+lH/2,cz,false);
  bx(G.glass,T+0.14,0.035,winD+0.08,M.cntTop,x,SILL-0.018,cz);
  bx(G.glass,0.02,glH-0.06,winD-0.08,M.glass,x,SILL+glH/2,cz);
  bx(G.glass,0.065,0.05,winD,M.frame,x,WTOP,cz);
  bx(G.glass,0.06,0.04,winD,M.frame,x,SILL,cz);
  bx(G.glass,0.06,glH,0.04,M.frame,x,SILL+glH/2,cz-winD/2);
  bx(G.glass,0.06,glH,0.04,M.frame,x,SILL+glH/2,cz+winD/2);
  const n=Math.max(2,Math.round(winD/0.65));
  for(let i=1;i<n;i++) bx(G.glass,0.028,glH-0.04,0.022,M.frameLt,x,SILL+glH/2,cz-winD/2+(winD/n)*i);
  bx(G.glass,0.028,0.022,winD-0.06,M.frameLt,x,SILL+glH*0.55,cz);
}

// Sürgülü cam kapı: Yatay duvarda
function slidH(cx,z,w){
  const dH=2.35;
  const abv=H-dH;
  if(abv>0.05) bx(G.walls,w,abv,T,M.wall,cx,dH+abv/2,z,false);
  // Cam paneller (2 kanat)
  bx(G.glass,w/2-0.04,dH-0.10,0.02,M.glass,cx-w/4,dH/2,z-0.015);
  bx(G.glass,w/2-0.04,dH-0.10,0.02,M.glass,cx+w/4,dH/2,z+0.015);
  // Çerçeve
  bx(G.glass,w,0.06,0.07,M.frame,cx,dH,z);
  bx(G.glass,w,0.04,0.07,M.frame,cx,0.02,z);
  bx(G.glass,0.04,dH,0.06,M.frame,cx-w/2,dH/2,z);
  bx(G.glass,0.04,dH,0.06,M.frame,cx+w/2,dH/2,z);
  // Orta dikey profil
  bx(G.glass,0.035,dH-0.12,0.045,M.frame,cx,dH/2,z);
  // Alt ray
  bx(G.glass,w,0.015,0.08,M.frameLt,cx,0.008,z,false);
  // Kulplar
  cy(G.glass,0.015,0.015,0.18,M.chrome,cx-0.10,1.0,z+0.045,8);
  cy(G.glass,0.015,0.015,0.18,M.chrome,cx+0.10,1.0,z-0.045,8);
}

// Sürgülü cam: Dikey duvarda
function slidV(x,cz,d){
  const dH=2.35,abv=H-dH;
  if(abv>0.05) bx(G.walls,T,abv,d,M.wall,x,dH+abv/2,cz,false);
  bx(G.glass,0.02,dH-0.10,d/2-0.04,M.glass,x-0.015,dH/2,cz-d/4);
  bx(G.glass,0.02,dH-0.10,d/2-0.04,M.glass,x+0.015,dH/2,cz+d/4);
  bx(G.glass,0.07,0.06,d,M.frame,x,dH,cz);
  bx(G.glass,0.07,0.04,d,M.frame,x,0.02,cz);
  bx(G.glass,0.06,dH,0.04,M.frame,x,dH/2,cz-d/2);
  bx(G.glass,0.06,dH,0.04,M.frame,x,dH/2,cz+d/2);
  bx(G.glass,0.045,dH-0.12,0.035,M.frame,x,dH/2,cz);
  bx(G.glass,0.08,0.015,d,M.frameLt,x,0.008,cz,false);
  cy(G.glass,0.015,0.015,0.18,M.chrome,x+0.045,1.0,cz-0.10,8);
  cy(G.glass,0.015,0.015,0.18,M.chrome,x-0.045,1.0,cz+0.10,8);
}

// Açılım yayı dolgu malzemesi (yarı saydam kırmızı)
const swingFillMat=new THREE.MeshBasicMaterial({color:0xdd2222,transparent:true,opacity:0.12,side:THREE.DoubleSide,depthWrite:false});
const swingLineMat=new THREE.LineBasicMaterial({color:0xcc2222,transparent:true,opacity:0.85,linewidth:1});
const swingDashMat=new THREE.LineBasicMaterial({color:0xcc2222,transparent:true,opacity:0.35});
const hingeMat=mt(0xcc2222,0.3,0.2);

// Açılım yayı çizimi (dolgu + kalın çizgi + ok ucu + etiket)
function drawSwing(group,ox,oz,r,a1,a2,labelText,yOff){
  const y=yOff||0.025;
  const segs=48;
  // 1) Dolgu alan (ShapeGeometry – pasta dilimi)
  const shape=new THREE.Shape();
  shape.moveTo(0,0);
  for(let i=0;i<=segs;i++){
    const a=a1+(a2-a1)*i/segs;
    shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  shape.lineTo(0,0);
  const fillGeo=new THREE.ShapeGeometry(shape);
  const fillMesh=new THREE.Mesh(fillGeo,swingFillMat);
  fillMesh.rotation.x=-PI/2;
  fillMesh.position.set(ox,y-0.005,oz);
  group.add(fillMesh);

  // 2) Yay çizgisi (kalın, belirgin)
  const arcPts=[];
  for(let i=0;i<=segs;i++){
    const a=a1+(a2-a1)*i/segs;
    arcPts.push(new V3(ox+Math.cos(a)*r,y,oz+Math.sin(a)*r));
  }
  const arcGeo=new THREE.BufferGeometry().setFromPoints(arcPts);
  group.add(new THREE.Line(arcGeo,swingLineMat));

  // 3) Kapalı konum çizgisi (kapı kapalı – kesikli)
  const closedEnd=new V3(ox+Math.cos(a1)*r,y,oz+Math.sin(a1)*r);
  ln(group,[new V3(ox,y,oz),closedEnd],0xcc2222,0.7);

  // 4) Açık konum çizgisi (kapı açık – kesikli, daha soluk)
  const openEnd=new V3(ox+Math.cos(a2)*r,y,oz+Math.sin(a2)*r);
  const dashPts=[];
  const dashSegs=12;
  for(let i=0;i<dashSegs;i++){
    const t1=i/dashSegs,t2=(i+0.5)/dashSegs;
    dashPts.push(new V3(ox,y,oz).clone().lerp(openEnd,t1));
    dashPts.push(new V3(ox,y,oz).clone().lerp(openEnd,t2));
  }
  for(let i=0;i<dashPts.length;i+=2){
    ln(group,[dashPts[i],dashPts[i+1]],0xcc2222,0.4);
  }

  // 5) Ok ucu (yay bitişinde)
  const aEnd=a2;
  const tangent=a2>a1?1:-1;
  const aOff=0.12*tangent;
  const tipLen=r*0.14;
  const tipP=openEnd.clone();
  // Ok kanatları
  const wing1=new V3(ox+Math.cos(aEnd-aOff)*( r-tipLen),y,oz+Math.sin(aEnd-aOff)*(r-tipLen));
  const wing2=new V3(ox+Math.cos(aEnd-aOff*0.3)*(r+tipLen*0.5),y,oz+Math.sin(aEnd-aOff*0.3)*(r+tipLen*0.5));
  ln(group,[wing1,tipP],0xcc2222,0.85);
  ln(group,[wing2,tipP],0xcc2222,0.85);

  // 6) Menteşe noktası (kırmızı nokta)
  cy(group,0.04,0.04,0.02,hingeMat,ox,y+0.01,oz,8);

  // 7) Ölçü etiketi (kapı genişliği)
  if(labelText){
    const midA=(a1+a2)/2;
    const lx=ox+Math.cos(midA)*(r*0.55);
    const lz=oz+Math.sin(midA)*(r*0.55);
    label(labelText,lx,lz,{group:group,scale:0.30,w:160,h:30,size:16,weight:700,color:'#cc2222',y:y+0.03});
  }
}

// Kapı: Yatay duvarda
function doorH(hx,z,doorW,swA1,swA2,ex,ez){
  const dH=2.20;
  const dw=Math.abs(ex-hx);
  const mx=(hx+ex)/2;
  // Kasa
  bx(G.doors,0.04,dH,T+0.04,M.doorFr,hx-0.02,dH/2,z);
  bx(G.doors,0.04,dH,T+0.04,M.doorFr,ex+0.02,dH/2,z);
  bx(G.doors,dw+0.08,0.045,T+0.04,M.doorFr,mx,dH+0.023,z);
  // Lento üstü duvar
  const abv=H-dH-0.045;
  if(abv>0.03) bx(G.walls,dw,abv,T,M.wall,mx,dH+0.045+abv/2,z,false);
  // Kapı kanadı (beyaz lake)
  bx(G.doors,dw-0.04,dH-0.06,0.038,M.door,mx,dH/2-0.01,z);
  // Panel detayları (2 pano)
  bx(G.doors,dw*0.6,dH*0.28,0.004,M.doorFr,mx,dH*0.68,z+0.022,false);
  bx(G.doors,dw*0.6,dH*0.35,0.004,M.doorFr,mx,dH*0.28,z+0.022,false);
  // Kol (modern lever)
  const hSide=z>D/2?-1:1;
  bx(G.doors,0.10,0.02,0.04,M.handle,mx+dw*0.3,1.03,z+0.04*hSide,false);
  cy(G.doors,0.012,0.012,0.04,M.handle,mx+dw*0.3,1.03,z+0.065*hSide,8);
  bx(G.doors,0.10,0.02,0.04,M.handle,mx+dw*0.3,1.03,z-0.04*hSide,false);
  cy(G.doors,0.012,0.012,0.04,M.handle,mx+dw*0.3,1.03,z-0.065*hSide,8);
  // Açılım yayı (belirgin – dolgu + çizgi + ok + etiket)
  const cmLabel=Math.round(dw*100)+'cm';
  drawSwing(G.doors,hx,z,dw,swA1,swA2,cmLabel);
}

// Kapı: Dikey duvarda
function doorV(x,hz,doorD,swA1,swA2,ex,ez){
  const dH=2.20;
  const dd=Math.abs(ez-hz);
  const mz=(hz+ez)/2;
  bx(G.doors,Ti+0.04,dH,0.04,M.doorFr,x,dH/2,hz-0.02);
  bx(G.doors,Ti+0.04,dH,0.04,M.doorFr,x,dH/2,ez+0.02);
  bx(G.doors,Ti+0.04,0.045,dd+0.08,M.doorFr,x,dH+0.023,mz);
  const abv=H-dH-0.045;
  if(abv>0.03) bx(G.walls,Ti,abv,dd,M.wall,x,dH+0.045+abv/2,mz,false);
  bx(G.doors,0.038,dH-0.06,dd-0.04,M.door,x,dH/2-0.01,mz);
  bx(G.doors,0.004,dH*0.28,dd*0.6,M.doorFr,x+0.022,dH*0.68,mz,false);
  bx(G.doors,0.004,dH*0.35,dd*0.6,M.doorFr,x+0.022,dH*0.28,mz,false);
  const hSide=x>W/2?-1:1;
  bx(G.doors,0.04,0.02,0.10,M.handle,x+0.04*hSide,1.03,mz+dd*0.3,false);
  cy(G.doors,0.012,0.012,0.04,M.handle,x+0.065*hSide,1.03,mz+dd*0.3,8);
  bx(G.doors,0.04,0.02,0.10,M.handle,x-0.04*hSide,1.03,mz+dd*0.3,false);
  cy(G.doors,0.012,0.012,0.04,M.handle,x-0.065*hSide,1.03,mz+dd*0.3,8);
  // Açılım yayı (belirgin)
  const cmLabel=Math.round(dd*100)+'cm';
  drawSwing(G.doors,x,hz,dd,swA1,swA2,cmLabel);
}

/* ═══════════════════════════════════════════════════════════════
   TÜM DUVARLAR
   ═══════════════════════════════════════════════════════════════ */

// ── KUZEY DIŞ DUVAR (z=0) ──
ws(1.25,0,2.50,T,true);              // x:0→2.5
winH(3.50,0,2.0);                     // mutfak pencere
ws(6.25,0,3.50,T,true);              // x:4.5→8.0
doorH(8.0,0,1.0,0,PI/2,9.0,0);        // ana giriş (içe açılır)
ws(10.75,0,3.50,T,true);             // x:9→12.5

// ── GÜNEY DIŞ DUVAR (z=D) ──
ws(0.625,D,1.25,T,true);
winH(2.75,D,3.0);                     // ebeveyn pencere (Fransız)
ws(4.875,D,1.25,T,true);
ws(6.50,D,2.0,T,true);
ws(7.75,D,0.50,T,true);
winH(8.75,D,1.50);                    // çocuk 1 pencere
ws(10.0,D,1.0,T,true);
winH(11.25,D,1.50);                   // çocuk 2 pencere
ws(12.25,D,0.50,T,true);

// ── BATI DIŞ DUVAR (x=0) ──
ws(0,0.75,T,1.50,true);              // kiler dış duvarı z:0→1.5
// z:1.5→5.0 arası batı balkon (korkuluk var, duvar yok)
ws(0,8.15,T,6.30,true);              // z:5.0→11.3

// ── DOĞU DIŞ DUVAR (x=W) ──
ws(W,5.65,T,7.10,true);

// ── İÇ DUVARLAR ──
// x=1.5 (kiler|mutfak + balkon erişimi)
ws(1.5,0.15,Ti,0.30);
doorV(1.5,0.3,0.7,PI/2,PI,1.5,1.0);  // kiler kapısı (odaya açılır)
ws(1.5,1.25,Ti,0.50);
ws(1.5,2.0,Ti,1.0);                    // mutfak dolap duvarı z:1.5→2.5
slidV(1.5,3.75,2.50);                  // batı balkon sürgülü cam z:2.5→5.0

// z=1.5 (kiler güney)
ws(0.75,1.5,1.50,Ti);

// x=5.5 (mutfak/WC|antre + banyolar)
ws(5.5,2.5,Ti,5.0);
ws(5.5,7.45,Ti,2.50);
ws(5.5,9.15,Ti,0.90);
doorV(5.5,9.6,0.85,PI/2,PI,5.5,10.45);   // ebeveyn banyo (koridora/odaya açılır)
ws(5.5,10.85,Ti,0.90);

// z=2.5 (WC arası)
ws(6.5,2.5,2.0,Ti);

// x=7.5 (WC'ler|antre + banyolar|çocuk)
ws(7.5,0.15,Ti,0.30);
doorV(7.5,0.3,0.7,PI/2,PI,7.5,1.0);     // WC1 (odaya açılır)
ws(7.5,1.5,Ti,1.0);
ws(7.5,2.5,Ti,1.0);
doorV(7.5,3.0,0.7,PI/2,PI,7.5,3.7);     // WC2 (odaya açılır)
ws(7.5,4.35,Ti,1.30);
ws(7.5,8.75,Ti,5.10);

// x=10 (çocuk 1|çocuk 2)
ws(10.0,8.75,Ti,5.10);

// x=12.5 (antre/çocuk|salon)
ws(12.5,1.05,Ti,2.10);
ws(12.5,3.0,Ti,1.80);
doorV(12.5,3.9,1.1,PI/2,0,12.5,5.0);    // salon girişi (salona açılır)
ws(12.5,5.5,Ti,1.0);
ws(12.5,6.10,Ti,0.20);
ws(12.5,8.65,Ti,5.30);

// z=5.0 (koridor kuzey)
ws(1.55,5.0,3.10,Ti);                   // x:0→3.1 (batı uç kapatıldı)
doorH(3.1,5.0,0.9,0,-PI/2,4.0,5.0);    // mutfak (mutfağa açılır)
ws(4.75,5.0,1.50,Ti);
ws(6.5,5.0,2.0,Ti);
ws(8.25,5.0,1.50,Ti);             // x:7.5→9.0
// x:9.0→11.0 açıklık (antre→koridor geçişi, 2m)
ws(11.75,5.0,1.50,Ti);            // x:11.0→12.5

// z=6.2 (koridor güney)
ws(2.25,6.2,4.50,Ti);
doorH(4.5,6.2,0.85,0,PI/2,5.35,6.2);    // ebeveyn/giyinme (odaya açılır)
ws(5.7,6.2,0.55,Ti);
doorH(6.2,6.2,0.75,0,PI/2,6.95,6.2);    // banyo (odaya açılır)
ws(7.2,6.2,0.55,Ti);
ws(8.0,6.2,1.0,Ti);
doorH(8.5,6.2,0.9,0,PI/2,9.4,6.2);      // çocuk1 (odaya açılır)
ws(9.85,6.2,0.80,Ti);
ws(10.6,6.2,0.80,Ti);
doorH(11.0,6.2,0.9,0,PI/2,11.9,6.2);    // çocuk2 (odaya açılır)
ws(12.2,6.2,0.60,Ti);

// z=8.2 (giyinme|ebeveyn)
ws(0.6,8.2,1.2,Ti);
bx(G.walls,0.9,0.04,Ti,M.wall,1.65,H+0.02,8.2,false);

// z=8.7 (banyo arası)
ws(6.5,8.7,2.0,Ti);

// Balkon sürgülü camlar
slidH(15.2,2.1,5.0);
slidH(15.2,9.2,5.0);

/* ── GİRİŞ / ÇIKIŞ İŞARETLEYİCİLERİ ── */
(function(){
  const threshMat=mt(0xc4a040,0.15,0.75); // Pirinç eşik
  const mainMat=mt(0xbb2222,0.25,0.5);    // Ana giriş kırmızı

  // Ana giriş – kırmızı eşik + etiket
  bx(G.doors,1.0,0.025,0.35,mainMat,8.5,0.015,0);
  label('ANA GİRİŞ',8.5,-0.8,{scale:0.6,w:360,h:50,size:24,weight:800,color:'#cc2222',y:0.06});

  // İç kapı eşikleri (pirinç)
  // Koridor kuzey (z=5.0) – mutfak kapısı
  bx(G.doors,0.9,0.02,0.22,threshMat,3.55,0.012,5.0);
  // Koridor güney (z=6.2) – giyinme, banyo, çocuk1, çocuk2
  bx(G.doors,0.85,0.02,0.22,threshMat,4.925,0.012,6.2);
  bx(G.doors,0.75,0.02,0.22,threshMat,6.575,0.012,6.2);
  bx(G.doors,0.9,0.02,0.22,threshMat,8.95,0.012,6.2);
  bx(G.doors,0.9,0.02,0.22,threshMat,11.45,0.012,6.2);
  // Dikey kapılar
  bx(G.doors,0.22,0.02,0.7,threshMat,1.5,0.012,0.65);     // kiler
  bx(G.doors,0.22,0.02,0.7,threshMat,7.5,0.012,0.65);     // WC1
  bx(G.doors,0.22,0.02,0.7,threshMat,7.5,0.012,3.35);     // WC2
  bx(G.doors,0.22,0.02,0.85,threshMat,5.5,0.012,10.025);  // ebeveyn banyo
  bx(G.doors,0.22,0.02,1.1,threshMat,12.5,0.012,4.45);    // salon girişi

  // Sürgülü cam eşikleri
  bx(G.doors,0.22,0.02,2.5,threshMat,1.5,0.012,3.75);     // batı balkon (x=1.5, z:2.5→5.0)
  bx(G.doors,5.0,0.02,0.22,threshMat,15.2,0.012,2.1);     // kuzey balkon
  bx(G.doors,5.0,0.02,0.22,threshMat,15.2,0.012,9.2);     // güney balkon

  // Antre→Koridor açık geçiş
  bx(G.doors,2.0,0.02,0.22,threshMat,10.0,0.012,5.0);
  // Giyinme odası açık geçiş
  bx(G.doors,0.9,0.02,0.22,threshMat,1.65,0.012,8.2);
})();

// x=2.5 (giyinme doğu)
ws(2.5,7.2,Ti,2.0);

/* ═══════════════════════════════════════════════════════════════
   BALKON KORKULUKLARI
   ═══════════════════════════════════════════════════════════════ */
function railing(x1,z1,x2,z2){
  const dx=x2-x1,dz=z2-z1,len=Math.sqrt(dx*dx+dz*dz),ang=Math.atan2(dx,dz),rH=1.10;
  // Üst profil (kare boru)
  const topR=bx(G.furn,0.05,0.05,len,M.railing,(x1+x2)/2,rH,(z1+z2)/2,false);
  topR.rotation.y=ang;
  // Alt profil
  const botR=bx(G.furn,0.04,0.04,len,M.railing,(x1+x2)/2,0.15,(z1+z2)/2,false);
  botR.rotation.y=ang;
  // Dikme
  const cnt=Math.max(2,Math.floor(len/0.35));
  for(let i=0;i<=cnt;i++){
    const f=i/cnt;
    cy(G.furn,0.015,0.015,rH,M.railing,x1+dx*f,rH/2,z1+dz*f,6);
  }
  // Cam panel
  const p=bx(G.furn,0.012,rH*0.6,len-0.06,M.railGlass,(x1+x2)/2,rH*0.45,(z1+z2)/2,false);
  p.rotation.y=ang;
}
railing(0,1.5,0,5.0);
railing(12.5,0,17.9,0);railing(17.9,0,17.9,2.1);
railing(12.5,D,17.9,D);railing(17.9,9.2,17.9,D);

/* ═══════════════════════════════════════════════════════════════
   3D MOBİLYA – Detaylı
   ═══════════════════════════════════════════════════════════════ */

// ── MUTFAK ──
(function(){
  const g=G.furn,f=G.fix;
  // Alt dolaplar – kuzey duvar (L şekli)
  for(let i=0;i<6;i++){
    const dx=1.85+i*0.60;
    if(dx>5.05)break;
    bx(g,0.56,0.72,0.58,M.cab,dx,0.36,0.40,true);
    // Kulp
    bx(g,0.08,0.015,0.02,M.handle,dx,0.55,0.12,false);
  }
  // Alt dolaplar – batı duvar
  for(let i=0;i<2;i++){
    bx(g,0.56,0.72,0.56,M.cab,1.80,0.36,1.55+i*0.60,true);
    bx(g,0.015,0.08,0.02,M.handle,1.52,0.55,1.55+i*0.60,false);
  }
  // Tezgah (mermer)
  bx(g,3.60,0.04,0.62,M.cntTop,3.45,0.74,0.40,true);
  bx(g,0.62,0.04,1.20,M.cntTop,1.80,0.74,1.80,true);    // kısaltıldı – kiler kapısı serbest
  // Tezgah arası fayans
  bx(g,3.50,0.60,0.025,mt(0xeae6de,0.25),3.45,1.08,0.14,false);
  bx(g,0.025,0.60,1.10,mt(0xeae6de,0.25),1.52,1.08,1.75,false);  // kısaltıldı
  // Üst dolaplar
  for(let i=0;i<5;i++){
    const dx=1.85+i*0.65;
    if(dx>4.95)break;
    bx(g,0.60,0.50,0.32,M.cab,dx,1.92,0.28,true);
    bx(g,0.08,0.015,0.02,M.handle,dx,1.70,0.14,false);
  }
  bx(g,0.32,0.50,0.80,M.cab,1.78,1.92,1.70,true);       // kısaltıldı
  // Evye
  bx(g,0.62,0.06,0.45,M.steel,3.0,0.77,0.40);
  bx(g,0.25,0.10,0.35,M.steel,2.88,0.72,0.40,false);
  bx(g,0.25,0.10,0.35,M.steel,3.15,0.72,0.40,false);
  // Musluk
  cy(f,0.015,0.015,0.30,M.chrome,3.0,0.92,0.18,8);
  bx(f,0.16,0.015,0.015,M.chrome,3.0,1.08,0.28,false);
  cy(f,0.008,0.012,0.06,M.chrome,3.0,1.05,0.28,8);
  // Ocak
  bx(f,0.58,0.02,0.50,M.steel,4.3,0.76,0.40);
  [[-.14,-.12],[.14,-.12],[-.14,.12],[.14,.12]].forEach(([dx,dz])=>{
    cy(f,0.10,0.10,0.012,mt(0x2a2a2a,0.35,0.3),4.3+dx,0.78,0.40+dz,16);
    cy(f,0.08,0.08,0.008,mt(0x444,0.3,0.4),4.3+dx,0.785,0.40+dz,16);
  });
  // Davlumbaz (modern cam)
  bx(f,0.60,0.04,0.45,M.steel,4.3,2.40,0.28);
  bx(f,0.55,0.25,0.40,M.glass,4.3,2.15,0.28);
  bx(f,0.50,0.03,0.35,M.steel,4.3,2.0,0.28,false);
  // Buzdolabı
  bx(g,0.70,1.88,0.65,M.appli,5.15,0.94,0.44,true);
  bx(g,0.72,0.02,0.67,M.steel,5.15,1.25,0.44,false); // bölme çizgi
  cy(g,0.008,0.008,0.12,M.handle,4.82,1.50,0.44,6);
  cy(g,0.008,0.008,0.08,M.handle,4.82,0.80,0.44,6);

  // Yemek masası + sandalyeler
  bx(g,1.15,0.04,0.70,M.desk,3.5,0.76,3.55);
  [[-.48,-.26],[.48,-.26],[-.48,.26],[.48,.26]].forEach(([dx,dz])=>
    cy(g,0.02,0.02,0.72,M.metal,3.5+dx,0.38,3.55+dz,6)
  );
  // 4 sandalye
  function chair(cx,cz,rot){
    bx(g,0.38,0.03,0.38,M.cush,cx,0.46,cz,false);
    [[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]].forEach(([dx,dz])=>
      cy(g,0.012,0.012,0.44,M.metal,cx+dx,0.23,cz+dz,6)
    );
    const bkX=cx+Math.sin(rot)*0.20,bkZ=cz+Math.cos(rot)*0.20;
    bx(g,0.36,0.35,0.025,M.cabDark,bkX,0.68,bkZ,false);
  }
  chair(3.0,3.22,0);chair(4.0,3.22,0);
  chair(3.0,3.88,PI);chair(4.0,3.88,PI);
})();

// ── WC'LER ──
function makeWC(zOff){
  const f=G.fix;
  // Klozet
  bx(f,0.38,0.38,0.58,M.porc,6.85,0.19,zOff+0.30);
  cy(f,0.16,0.17,0.04,M.porc,6.85,0.40,zOff+0.22,20);
  bx(f,0.36,0.30,0.18,M.porc,6.85,0.15,zOff+0.60);
  // Kapak
  cy(f,0.15,0.16,0.015,mt(0xf8f8f5,0.12),6.85,0.42,zOff+0.28,20);
  // Sifon butonu
  cy(f,0.03,0.03,0.01,M.chrome,6.85,0.46,zOff+0.60,10);
  // Lavabo (duvara montaj)
  bx(f,0.50,0.08,0.40,M.porc,6.15,0.82,zOff+0.10);
  cy(f,0.14,0.15,0.06,M.porc,6.15,0.78,zOff+0.10,20);
  // Lavabo ayağı
  cy(f,0.04,0.05,0.72,M.porc,6.15,0.42,zOff+0.10,8);
  // Musluk
  cy(f,0.012,0.012,0.18,M.chrome,6.15,0.96,zOff-0.05,8);
  bx(f,0.10,0.012,0.012,M.chrome,6.15,1.04,zOff+0.01,false);
  // Ayna (çerçeveli)
  bx(f,0.42,0.58,0.015,M.mirror,6.15,1.42,zOff-0.09);
  bx(f,0.46,0.62,0.012,M.chrome,6.15,1.42,zOff-0.095,false);
  // Havluluk
  bx(f,0.30,0.015,0.08,M.chrome,5.75,1.10,zOff+0.55,false);
}
makeWC(1.0);makeWC(3.5);

// ── ORTAK BANYO ── (x:5.5-7.5, z:6.2-8.7, kapı z=6.2 x=6.2-6.95)
(function(){
  const f=G.fix;
  // Duş kabini (güneybatı köşe – kapıdan uzak)
  bx(f,0.85,2.0,0.015,M.glass,6.15,1.0,8.02);
  bx(f,0.015,2.0,0.85,M.glass,5.74,1.0,8.02);
  bx(f,0.83,0.06,0.83,M.porc,6.14,0.03,8.02,false);
  // Duş başlığı
  cy(f,0.015,0.015,1.60,M.chrome,5.82,0.80,7.65,8);
  cy(f,0.08,0.08,0.012,M.chrome,5.82,1.62,7.65,16);
  // El duşu
  cy(f,0.012,0.012,0.30,M.chrome,5.82,1.20,7.65,6);
  // Lavabo + dolap (doğu duvar yanı – kapı açılımından uzak)
  bx(f,0.58,0.50,0.44,M.cab,6.90,0.25,7.40);
  bx(f,0.60,0.035,0.46,M.cntTop,6.90,0.52,7.40,false);
  cy(f,0.16,0.17,0.05,M.porc,6.90,0.55,7.40,20);
  cy(f,0.012,0.012,0.16,M.chrome,6.90,0.70,7.22,8);
  bx(f,0.08,0.012,0.012,M.chrome,6.90,0.78,7.28,false);
  // Ayna (doğu duvar)
  bx(f,0.015,0.58,0.45,M.mirror,7.35,1.38,7.40);
  bx(f,0.012,0.62,0.49,M.chrome,7.355,1.38,7.40,false);
  // Klozet (güneydoğu)
  bx(f,0.38,0.38,0.58,M.porc,6.90,0.19,8.30);
  cy(f,0.16,0.17,0.04,M.porc,6.90,0.40,8.20,20);
  bx(f,0.36,0.30,0.18,M.porc,6.90,0.15,8.55);
  cy(f,0.15,0.16,0.015,mt(0xf8f8f5,0.12),6.90,0.42,8.27,20);
  // Havluluk
  bx(f,0.30,0.015,0.08,M.chrome,5.75,1.10,7.50,false);
})();

// ── EBEVEYN BANYOSU ──
(function(){
  const f=G.fix;
  bx(f,0.85,2.0,0.015,M.glass,6.15,1.0,9.28);
  bx(f,0.015,2.0,0.85,M.glass,5.74,1.0,9.28);
  bx(f,0.83,0.06,0.83,M.porc,6.14,0.03,9.28,false);
  cy(f,0.015,0.015,1.60,M.chrome,5.82,0.80,9.00,8);
  cy(f,0.08,0.08,0.012,M.chrome,5.82,1.62,9.00,16);
  bx(f,0.58,0.50,0.44,M.cab,6.85,0.25,9.18);
  bx(f,0.60,0.035,0.46,M.cntTop,6.85,0.52,9.18,false);
  cy(f,0.16,0.17,0.05,M.porc,6.85,0.55,9.18,20);
  cy(f,0.012,0.012,0.16,M.chrome,6.85,0.70,9.00,8);
  bx(f,0.45,0.58,0.015,M.mirror,6.85,1.38,8.98);
  bx(f,0.49,0.62,0.012,M.chrome,6.85,1.38,8.975,false);
  bx(f,0.38,0.38,0.58,M.porc,6.20,0.19,10.68);
  cy(f,0.16,0.17,0.04,M.porc,6.20,0.40,10.58,20);
  bx(f,0.36,0.30,0.18,M.porc,6.20,0.15,10.98);
  bx(f,0.62,0.48,1.20,M.porc,6.90,0.24,10.58);
  bx(f,0.54,0.44,1.12,mt(0xffffff,0.06),6.90,0.26,10.58,false);
})();

// ── GİYİNME ODASI ──
(function(){
  const g=G.furn;
  // Sol duvar gardırop (ankastre)
  bx(g,0.55,2.20,1.50,M.cab,0.38,1.10,7.20,true);
  // Çekmece kulplar
  for(let i=0;i<3;i++) bx(g,0.08,0.015,0.02,M.handle,0.12,0.30+i*0.30,7.20,false);
  // Sağ duvar raf sistemi
  bx(g,0.50,2.20,0.85,M.cab,2.20,1.10,7.20,true);
  for(let i=0;i<4;i++) bx(g,0.48,0.015,0.83,M.crown,2.20,0.40+i*0.50,7.20,false);
  // Alt çekmeceli ünite
  bx(g,1.0,0.80,0.42,M.cab,1.25,0.40,6.52,true);
  bx(g,0.08,0.015,0.02,M.handle,1.25,0.55,6.33,false);
  bx(g,0.08,0.015,0.02,M.handle,1.25,0.30,6.33,false);
  // Boy aynası
  bx(g,0.65,1.50,0.015,M.mirror,1.25,1.40,6.36);
  bx(g,0.69,1.54,0.012,M.metalGold,1.25,1.40,6.355,false);
})();

// ── EBEVEYN YATAK ODASI ── (x:0-5.5, z:8.2-11.3)
(function(){
  const g=G.furn;
  // Yatak (king size) – başlık batı duvarına dayalı
  bx(g,2.15,0.14,1.80,M.bedFr,1.28,0.07,9.75);
  // Şilte
  bx(g,2.05,0.25,1.70,M.matt,1.30,0.265,9.75);
  // Yorgan/Pike
  bx(g,1.55,0.06,1.65,M.cush,1.48,0.42,9.75,false);
  // Kumaş başlık (batı duvar x=0)
  bx(g,0.12,1.10,1.85,M.hboardFab,0.18,0.65,9.75);
  // Yastıklar
  bx(g,0.35,0.16,0.55,M.pill,0.45,0.48,9.35);
  bx(g,0.35,0.16,0.55,M.pill,0.45,0.48,10.15);
  // Accent yastıklar
  bx(g,0.25,0.14,0.35,M.cushAcc,0.65,0.50,9.40,false);
  bx(g,0.25,0.14,0.35,M.cushAcc,0.65,0.50,10.10,false);
  // Komodinler – yatak iki yanında
  bx(g,0.48,0.42,0.38,M.deskWht,1.20,0.21,8.60,true);
  bx(g,0.10,0.015,0.02,M.metalGold,1.20,0.30,8.42,false);
  bx(g,0.48,0.42,0.38,M.deskWht,1.20,0.21,10.90,true);
  bx(g,0.10,0.015,0.02,M.metalGold,1.20,0.30,10.72,false);
  // Abajurlar
  cy(g,0.05,0.06,0.03,M.metalGold,1.20,0.46,8.60,8);
  cy(g,0.012,0.012,0.22,M.metalGold,1.20,0.59,8.60,6);
  cy(g,0.10,0.06,0.20,M.cush,1.20,0.82,8.60,14);
  cy(g,0.05,0.06,0.03,M.metalGold,1.20,0.46,10.90,8);
  cy(g,0.012,0.012,0.22,M.metalGold,1.20,0.59,10.90,6);
  cy(g,0.10,0.06,0.20,M.cush,1.20,0.82,10.90,14);
  // TV ünitesi (doğu duvar x=5.5 karşısında, kuzey duvar z=8.2 yanında)
  bx(g,0.42,0.48,1.40,M.cab,4.85,0.24,8.65,true);
  bx(g,0.44,0.025,1.44,M.cntTop,4.85,0.49,8.65,false);
  // TV (doğu duvarında)
  bx(g,0.04,0.55,0.95,M.tvBod,5.28,0.98,8.65);
  bx(g,0.02,0.50,0.90,M.tvScr,5.28,0.98,8.65);
  // Şifonyer (güney duvar)
  bx(g,1.20,0.80,0.45,M.cab,3.80,0.40,10.95,true);
  bx(g,1.24,0.025,0.47,M.cntTop,3.80,0.82,10.95,false);
  bx(g,0.08,0.015,0.02,M.handle,3.80,0.60,10.73,false);
  // Halı (yatak önü)
  bx(g,1.20,0.015,2.20,M.rug,2.80,0.008,9.75,false);
  // Saksı bitki (güneydoğu köşe)
  cy(g,0.12,0.10,0.28,M.plantPot,4.80,0.14,10.90,10);
  cy(g,0.08,0.04,0.10,M.plant,4.80,0.35,10.90,6);
  cy(g,0.15,0.08,0.25,M.plant,4.80,0.52,10.90,5);
  cy(g,0.10,0.12,0.20,M.plant,4.80,0.60,10.88,4);
})();

// ── ÇOCUK ODASI 1 ── (x:7.5-10.0, z:6.2-11.3, kapı z=6.2 x=8.5-9.4)
(function(){
  const g=G.furn;
  // Yatak – güney duvara dayalı (başlık güneyde)
  bx(g,1.0,0.12,1.95,M.bedFr,8.10,0.06,10.10);
  bx(g,0.92,0.20,1.88,M.matt,8.10,0.22,10.08);
  bx(g,0.90,0.04,1.55,M.cush,8.10,0.34,9.95,false);
  bx(g,1.02,0.72,0.06,M.cabDark,8.10,0.42,11.08);  // başlık
  bx(g,0.40,0.14,0.28,M.pill,8.10,0.38,10.80);
  // Çalışma masası (doğu duvar x=10.0 yanında)
  bx(g,0.58,0.035,1.10,M.deskWht,9.60,0.74,7.50);
  [[-.22,-.46],[.22,-.46],[-.22,.46],[.22,.46]].forEach(([dx,dz])=>
    cy(g,0.015,0.015,0.72,M.metal,9.60+dx,0.37,7.50+dz,6)
  );
  // Çekmeceli ünite (masa yanı)
  bx(g,0.42,0.52,0.42,M.cab,9.60,0.26,8.35,true);
  bx(g,0.08,0.015,0.02,M.handle,9.60,0.40,8.15,false);
  // Sandalye
  cy(g,0.20,0.22,0.03,M.fab,9.05,0.44,7.50,8);
  cy(g,0.22,0.22,0.40,M.metal,9.05,0.22,7.50,5);
  bx(g,0.38,0.30,0.025,M.fab,8.80,0.63,7.50,false);
  // Gardırop – kuzey duvar yanı (kapıdan uzakta, z=6.75)
  bx(g,0.55,2.05,0.90,M.cab,7.88,1.025,6.75,true);
  bx(g,0.02,0.015,0.08,M.handle,7.88,1.10,6.37,false);
  bx(g,0.02,0.015,0.08,M.handle,7.88,1.10,7.13,false);
  // Kitaplık (güneydoğu köşe)
  bx(g,0.25,1.20,0.35,M.cabDark,9.72,0.60,10.30,true);
  for(let i=0;i<3;i++) bx(g,0.23,0.015,0.33,M.desk,9.72,0.30+i*0.35,10.30,false);
})();

// ── ÇOCUK ODASI 2 ── (x:10.0-12.5, z:6.2-11.3, kapı z=6.2 x=11.0-11.9)
(function(){
  const g=G.furn;
  // Yatak – güney duvara dayalı
  bx(g,1.0,0.12,1.95,M.bedFr,11.60,0.06,10.10);
  bx(g,0.92,0.20,1.88,M.matt,11.60,0.22,10.08);
  bx(g,0.90,0.04,1.55,M.cush,11.60,0.34,9.95,false);
  bx(g,1.02,0.72,0.06,M.cabDark,11.60,0.42,11.08);  // başlık
  bx(g,0.40,0.14,0.28,M.pill,11.60,0.38,10.80);
  // Çalışma masası (batı duvar x=10.0 yanında)
  bx(g,0.58,0.035,1.10,M.deskWht,10.40,0.74,7.50);
  [[-.22,-.46],[.22,-.46],[-.22,.46],[.22,.46]].forEach(([dx,dz])=>
    cy(g,0.015,0.015,0.72,M.metal,10.40+dx,0.37,7.50+dz,6)
  );
  // Çekmeceli ünite
  bx(g,0.42,0.52,0.42,M.cab,10.40,0.26,8.35,true);
  // Sandalye
  cy(g,0.20,0.22,0.03,M.fab,10.95,0.44,7.50,8);
  cy(g,0.22,0.22,0.40,M.metal,10.95,0.22,7.50,5);
  bx(g,0.38,0.30,0.025,M.fab,11.20,0.63,7.50,false);
  // Gardırop – kuzey duvar yanı (kapıdan uzakta, z=6.75)
  bx(g,0.55,2.05,0.90,M.cab,12.12,1.025,6.75,true);
  bx(g,0.02,0.015,0.08,M.handle,12.12,1.10,6.37,false);
  bx(g,0.02,0.015,0.08,M.handle,12.12,1.10,7.13,false);
})();

// ── SALON + YEMEK ──
(function(){
  const g=G.furn;
  // Yemek masası (ahşap, 6 kişilik) – duvardan 1m+ mesafe
  bx(g,1.60,0.04,0.95,M.desk,14.80,0.76,3.60);
  [[-.65,-.35],[.65,-.35],[-.65,.35],[.65,.35]].forEach(([dx,dz])=>
    bx(g,0.06,0.72,0.06,M.cabDark,14.80+dx,0.38,3.60+dz,false)
  );
  // 6 sandalye
  function dchair(cx,cz,rot){
    bx(g,0.40,0.03,0.38,M.cush,cx,0.46,cz,false);
    [[-.15,-.14],[.15,-.14],[-.15,.14],[.15,.14]].forEach(([dx,dz])=>
      cy(g,0.012,0.012,0.44,M.cabDark,cx+dx,0.23,cz+dz,6)
    );
    const bkX=cx+Math.sin(rot)*0.22,bkZ=cz+Math.cos(rot)*0.22;
    bx(g,0.38,0.38,0.02,M.cabDark,bkX,0.70,bkZ,false);
  }
  dchair(13.85,3.15,0);dchair(13.85,3.60,0);dchair(13.85,4.05,0);
  dchair(15.75,3.15,PI);dchair(15.75,3.60,PI);dchair(15.75,4.05,PI);

  // L-Koltuk (modern, modüler)
  // Ana bölüm (yatay)
  bx(g,2.20,0.32,0.85,M.fab,16.0,0.16,6.30);    // Gövde
  bx(g,2.20,0.50,0.18,M.fabDk,16.0,0.42,5.88);   // Sırt
  bx(g,0.16,0.28,0.85,M.fabDk,14.86,0.34,6.30);  // Kol sol
  // Oturma minderleri
  bx(g,0.68,0.10,0.62,M.cush,15.45,0.38,6.35,false);
  bx(g,0.68,0.10,0.62,M.cush,16.18,0.38,6.35,false);
  // Accent yastıklar
  bx(g,0.30,0.22,0.08,M.cushAcc,15.10,0.48,6.05,false);
  bx(g,0.25,0.18,0.08,M.pill,16.60,0.48,6.05,false);
  // Köşe bölüm (dikey)
  bx(g,0.85,0.32,1.35,M.fab,16.85,0.16,7.20);
  bx(g,0.18,0.50,1.35,M.fabDk,17.28,0.42,7.20);
  bx(g,0.85,0.28,0.18,M.fabDk,16.85,0.34,7.92);
  bx(g,0.62,0.10,0.68,M.cush,16.88,0.38,7.18,false);

  // Tekli koltuk
  bx(g,0.82,0.32,0.78,M.fab,14.55,0.16,7.35);
  bx(g,0.82,0.50,0.16,M.fabDk,14.55,0.42,7.78);
  bx(g,0.16,0.28,0.78,M.fabDk,14.10,0.34,7.35);
  bx(g,0.16,0.28,0.78,M.fabDk,15.00,0.34,7.35);
  bx(g,0.58,0.08,0.55,M.cush,14.55,0.38,7.35,false);

  // Sehpa (cam üstlü)
  bx(g,0.95,0.035,0.55,M.glass,15.75,0.40,7.10);
  bx(g,0.90,0.015,0.50,M.deskWht,15.75,0.22,7.10,false);
  [[-.38,-.20],[.38,-.20],[-.38,.20],[.38,.20]].forEach(([dx,dz])=>
    cy(g,0.015,0.015,0.38,M.metalGold,15.75+dx,0.20,7.10+dz,6)
  );

  // Halı (büyük)
  bx(g,3.0,0.015,2.40,M.rug,15.80,0.008,6.95,false);

  // TV ünitesi (düşük, uzun)
  bx(g,0.42,0.45,2.40,M.cab,17.58,0.225,5.65,true);
  bx(g,0.44,0.025,2.44,M.cntTop,17.58,0.46,5.65,false);
  // TV
  bx(g,0.04,0.68,1.20,M.tvBod,17.72,1.10,5.65);
  bx(g,0.02,0.62,1.15,M.tvScr,17.71,1.10,5.65);
  // TV standı
  bx(g,0.15,0.03,0.30,M.metal,17.65,0.49,5.65,false);

  // Dekoratif objeler (TV ünitesi üstü)
  // Vazo
  cy(g,0.05,0.06,0.22,M.porc,17.58,0.58,5.00,10);
  cy(g,0.03,0.02,0.08,M.plant,17.58,0.72,5.00,5);
  // Kitaplar
  bx(g,0.08,0.14,0.10,M.cushAcc,17.55,0.54,6.20,false);
  bx(g,0.07,0.16,0.10,M.fabDk,17.56,0.55,6.32,false);
  // Mum
  cy(g,0.03,0.03,0.12,M.cush,17.58,0.53,6.50,8);

  // Perdeler
  for(const pz of [2.1,9.2]){
    // Sol perde
    bx(g,0.04,2.35,0.50,M.curtain,12.85,1.25,pz,false);
    // Sağ perde
    bx(g,0.04,2.35,0.50,M.curtain,17.55,1.25,pz,false);
    // Perde rayı
    bx(g,5.20,0.02,0.04,M.chrome,15.20,2.48,pz,false);
    // Tül (ortada, şeffaf)
    bx(g,4.80,2.30,0.015,mt(0xfaf8f2,0.6,0,{transparent:true,opacity:0.25,side:THREE.DoubleSide}),15.20,1.22,pz,false);
  }

  // Saksı bitki (köşe)
  cy(g,0.14,0.12,0.30,M.plantPot,13.10,0.15,5.00,10);
  cy(g,0.10,0.05,0.12,M.plant,13.10,0.38,5.00,6);
  cy(g,0.18,0.10,0.30,M.plant,13.10,0.58,4.98,5);
  cy(g,0.12,0.15,0.25,M.plant,13.10,0.68,5.02,4);
})();

// ── ANTRE + HOL ──
(function(){
  const g=G.furn;
  // Ayakkabılık – kapı açılım alanından uzakta (x=10.5, kuzey duvar)
  bx(g,1.30,0.85,0.35,M.cab,10.50,0.425,0.38,true);
  bx(g,1.34,0.025,0.37,M.cntTop,10.50,0.48,0.38,false);
  // Dekoratif obje
  cy(g,0.06,0.07,0.15,M.plantPot,10.50,0.56,0.38,8);
  cy(g,0.04,0.02,0.08,M.plant,10.50,0.66,0.38,5);
  // Vestiyer aynası – giriş karşısı (doğu duvar x=12.5)
  bx(g,0.015,1.40,0.80,M.mirror,12.35,1.40,2.50);
  bx(g,0.012,1.44,0.84,M.metalGold,12.345,1.40,2.50,false);
  // Portmanto / askılık – giriş yanı
  bx(g,0.55,1.80,0.30,M.cab,11.90,0.90,0.35,true);
  // Konsol masa – giriş sağı
  bx(g,0.80,0.035,0.30,M.deskWht,8.20,0.78,1.60);
  bx(g,0.03,0.74,0.03,M.metalGold,7.82,0.39,1.60,false);
  bx(g,0.03,0.74,0.03,M.metalGold,8.58,0.39,1.60,false);
  // Anahtar tabağı
  cy(g,0.08,0.10,0.02,M.metalGold,8.20,0.81,1.60,12);
  // Puf / oturak (giriş bölgesi)
  bx(g,0.45,0.40,0.40,M.cush,8.20,0.20,2.80);
})();

// ── KİLER ── (x:0-1.5, z:0-1.5, kapı x=1.5 z=0.3-1.0 açılır -X)
(function(){
  const g=G.furn;
  // Raf sistemi – batı duvar (x=0) boyunca, kapı yolunu engellemiyor
  for(let i=0;i<5;i++){
    bx(g,0.36,0.025,1.15,M.cab,0.25,0.30+i*0.40,0.75);
  }
  // Dikmeler
  bx(g,0.36,2.0,0.03,M.cab,0.25,1.0,0.18,false);
  bx(g,0.36,2.0,0.03,M.cab,0.25,1.0,1.32,false);
})();

/* ═══════════════════════════════════════════════════════════════
   TAVAN + AYDINLATMA
   ═══════════════════════════════════════════════════════════════ */
// Tavan düzlemi (hafif transparan – kesit görünümü bozmamak için)
const ceilMat=mt(0xfaf9f7,0.85,0,{transparent:true,opacity:0.15,side:THREE.DoubleSide});
bx(G.ceil,W,0.02,D,ceilMat,W/2,H,D/2,false);

function cLight(x,z,type,intensity){
  const g=G.light;
  const int=intensity||1;
  if(type==='round'){
    // Gömme spot (yuvarlak)
    cy(g,0.12,0.12,0.03,M.chrome,x,H-0.015,z,20);
    cy(g,0.09,0.09,0.015,mt(0xfffff0,0.1),x,H-0.025,z,16);
    const l=new THREE.PointLight(0xfff5e0,0.6*int,6);l.position.set(x,H-0.05,z);g.add(l);
  }
  if(type==='spot'){
    // Küçük spot
    cy(g,0.06,0.06,0.04,M.chrome,x,H-0.02,z,12);
    const l=new THREE.PointLight(0xfff0d0,0.35*int,4);l.position.set(x,H-0.04,z);g.add(l);
  }
  if(type==='pendant'){
    // Sarkıt (modern)
    cy(g,0.015,0.015,0.35,M.metal,x,H-0.175,z,6);
    cy(g,0.04,0.04,0.02,M.chrome,x,H-0.01,z,10);
    // Abajur (cam küre benzeri)
    const sphere=new THREE.Mesh(
      new THREE.SphereGeometry(0.14,20,20),
      mt(0xfff8e8,0.3,0,{transparent:true,opacity:0.65})
    );
    sphere.position.set(x,H-0.40,z);g.add(sphere);
    const l=new THREE.PointLight(0xfff0d0,0.8*int,7);l.position.set(x,H-0.40,z);g.add(l);
  }
  if(type==='linear'){
    // Lineer LED
    bx(g,0.08,0.03,0.65,M.chrome,x,H-0.015,z,false);
    bx(g,0.04,0.01,0.60,mt(0xfffff5,0.05),x,H-0.03,z,false);
    const l=new THREE.PointLight(0xfff5e0,0.3*int,4.5);l.position.set(x,H-0.04,z);g.add(l);
  }
  if(type==='chandelier'){
    // Avize (salon)
    cy(g,0.015,0.015,0.40,M.metalGold,x,H-0.20,z,6);
    cy(g,0.04,0.04,0.02,M.metalGold,x,H-0.01,z,10);
    for(let i=0;i<5;i++){
      const a=i*PI*2/5;
      const ax=x+Math.cos(a)*0.22,az=z+Math.sin(a)*0.22;
      cy(g,0.008,0.008,0.12,M.metalGold,ax,H-0.46,az,6);
      const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.05,12,12),mt(0xfff8e0,0.2,0,{transparent:true,opacity:0.8}));
      bulb.position.set(ax,H-0.54,az);g.add(bulb);
    }
    cy(g,0.25,0.25,0.015,M.metalGold,x,H-0.42,z,24);
    const l=new THREE.PointLight(0xfff0cc,1.2*int,9);l.position.set(x,H-0.50,z);g.add(l);
  }
}

// Her odada ışık
cLight(3.5,2.5,'pendant',1.2);        // Mutfak
cLight(6.5,1.25,'spot');               // WC1
cLight(6.5,3.75,'spot');               // WC2
cLight(10.0,2.5,'pendant');            // Antre
cLight(1.25,7.2,'spot');               // Giyinme
cLight(2.75,9.75,'round',1.5);        // Ebeveyn yatak
cLight(1.5,9.75,'spot',0.6);          // Ebeveyn ek spot
cLight(4.0,9.75,'spot',0.6);          // Ebeveyn ek spot
cLight(6.5,7.45,'round');              // Ortak banyo
cLight(6.5,10.0,'round');              // Ebeveyn banyo
cLight(8.75,8.75,'round');             // Çocuk 1
cLight(11.25,8.75,'round');            // Çocuk 2
cLight(15.2,3.6,'pendant');            // Yemek
cLight(15.8,6.8,'chandelier',1.3);    // Salon (avize)
cLight(0.75,0.75,'spot',0.5);         // Kiler
// Koridor lineer aydınlatma
cLight(3.0,5.6,'linear');
cLight(6.0,5.6,'linear');
cLight(9.0,5.6,'linear');
cLight(12.0,5.6,'linear');

/* ═══════════════════════════════════════════════════════════════
   TEKNİK DETAYLAR – Strüktürel akslar, kesit işaretleri, kot, tesisat
   ═══════════════════════════════════════════════════════════════ */
(function(){
  const g=G.dims; // dims grubuna ekle – ölçülerle birlikte açılıp kapanır

  // ── STRÜKTÜREL AKSLAR (daire-nokta uçlu) ──
  const axisMat=new THREE.LineBasicMaterial({color:0x1155aa,transparent:true,opacity:0.25});
  const axisLabelCol='#1155aa';

  // Yatay akslar (A–G) – sabit z değerleri
  const hAxes=[
    {id:'A',z:0},{id:'B',z:1.5},{id:'C',z:5.0},{id:'D',z:6.2},
    {id:'E',z:8.2},{id:'F',z:D}
  ];
  hAxes.forEach(a=>{
    // Aks çizgisi
    const pts=[new V3(-4.5,0.03,a.z),new V3(W+1,0.03,a.z)];
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),axisMat));
    // Sol daire + harf
    cy(g,0.30,0.30,0.005,new THREE.MeshBasicMaterial({color:0x1155aa,transparent:true,opacity:0.15}),-4.5,0.035,a.z,24);
    const ring=new THREE.Mesh(new THREE.RingGeometry(0.27,0.30,24),new THREE.MeshBasicMaterial({color:0x1155aa,transparent:true,opacity:0.6,side:THREE.DoubleSide}));
    ring.rotation.x=-PI/2;ring.position.set(-4.5,0.04,a.z);g.add(ring);
    label(a.id,-4.5,a.z,{group:g,scale:0.38,w:50,h:50,size:28,weight:800,color:axisLabelCol,y:0.06});
  });

  // Dikey akslar (1–8) – sabit x değerleri
  const vAxes=[
    {id:'1',x:0},{id:'2',x:1.5},{id:'3',x:5.5},{id:'4',x:7.5},
    {id:'5',x:10.0},{id:'6',x:12.5},{id:'7',x:W}
  ];
  vAxes.forEach(a=>{
    const pts=[new V3(a.x,0.03,-4.5),new V3(a.x,0.03,D+1)];
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),axisMat));
    cy(g,0.30,0.30,0.005,new THREE.MeshBasicMaterial({color:0x1155aa,transparent:true,opacity:0.15}),a.x,0.035,-4.5,24);
    const ring=new THREE.Mesh(new THREE.RingGeometry(0.27,0.30,24),new THREE.MeshBasicMaterial({color:0x1155aa,transparent:true,opacity:0.6,side:THREE.DoubleSide}));
    ring.rotation.x=-PI/2;ring.position.set(a.x,0.04,-4.5);g.add(ring);
    label(a.id,a.x,-4.5,{group:g,scale:0.38,w:50,h:50,size:28,weight:800,color:axisLabelCol,y:0.06});
  });

  // ── KOT NOKTALARI (±0.00 seviye işaretleri) ──
  const kotMat=new THREE.MeshBasicMaterial({color:0x228833,transparent:true,opacity:0.7,side:THREE.DoubleSide});
  function kotMarker(x,z,text){
    // Artı işareti
    bx(g,0.18,0.005,0.02,kotMat,x,0.04,z,false);
    bx(g,0.02,0.005,0.18,kotMat,x,0.04,z,false);
    // Daire
    const ring=new THREE.Mesh(new THREE.RingGeometry(0.10,0.12,16),kotMat);
    ring.rotation.x=-PI/2;ring.position.set(x,0.045,z);g.add(ring);
    label(text,x,z+0.3,{group:g,scale:0.28,w:180,h:26,size:14,weight:600,color:'#228833',y:0.06});
  }
  kotMarker(0.5,0.5,'±0.00');
  kotMarker(15.2,1.0,'-0.05 BALKON');
  kotMarker(0.75,3.25,'-0.05 BALKON');
  kotMarker(6.5,7.45,'-0.02 ISLAK HACİM');
  kotMarker(10.0,2.5,'±0.00 ANTRE');

  // ── KESİT İŞARETLERİ (A-A, B-B) ──
  const cutCol=0x992222;
  const cutMat=new THREE.LineBasicMaterial({color:cutCol,transparent:true,opacity:0.6});
  function sectionCut(id,x1,z1,x2,z2){
    // Kalın kesit çizgisi
    const pts=[new V3(x1,0.05,z1),new V3(x2,0.05,z2)];
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),cutMat));
    // Uç daireleri + yön okları
    [0,1].forEach(i=>{
      const px=i===0?x1:x2, pz=i===0?z1:z2;
      cy(g,0.22,0.22,0.005,new THREE.MeshBasicMaterial({color:cutCol,transparent:true,opacity:0.2}),px,0.055,pz,20);
      const ring=new THREE.Mesh(new THREE.RingGeometry(0.19,0.22,20),new THREE.MeshBasicMaterial({color:cutCol,transparent:true,opacity:0.7,side:THREE.DoubleSide}));
      ring.rotation.x=-PI/2;ring.position.set(px,0.06,pz);g.add(ring);
      label(id,px,pz,{group:g,scale:0.30,w:60,h:40,size:22,weight:800,color:'#992222',y:0.08});
    });
  }
  sectionCut('A-A',-3.0,5.65,W+2,5.65);  // Yatay kesit (koridor hizası)
  sectionCut('B-B',6.5,-3.0,6.5,D+2);     // Dikey kesit (banyolar hizası)

  // ── ELEKTRİK TESİSATI İŞARETLERİ ──
  const elecSwitch=new THREE.MeshBasicMaterial({color:0xdd8800,transparent:true,opacity:0.65,side:THREE.DoubleSide});
  const elecSocket=new THREE.MeshBasicMaterial({color:0x0066cc,transparent:true,opacity:0.55,side:THREE.DoubleSide});

  // Anahtar noktaları (kapı yanları – turuncu daire)
  function sw(x,z){
    cy(g,0.08,0.08,0.005,elecSwitch,x,0.05,z,12);
    label('A',x,z,{group:g,scale:0.18,w:30,h:26,size:16,weight:700,color:'#dd8800',y:0.07});
  }
  // Her kapı yanında anahtar
  sw(9.2,0.25);      // ana giriş
  sw(4.2,5.20);      // mutfak
  sw(5.15,6.40);     // giyinme
  sw(6.75,6.40);     // banyo
  sw(9.20,6.40);     // çocuk1
  sw(11.70,6.40);    // çocuk2
  sw(1.7,0.85);      // kiler
  sw(7.7,0.85);      // WC1
  sw(7.7,3.55);      // WC2
  sw(5.7,10.30);     // ebeveyn banyo
  sw(12.7,4.70);     // salon

  // Priz noktaları (mavi kare)
  function prz(x,z){
    bx(g,0.10,0.005,0.10,elecSocket,x,0.05,z,false);
    label('P',x,z,{group:g,scale:0.18,w:30,h:26,size:16,weight:700,color:'#0066cc',y:0.07});
  }
  // Salon prizleri
  prz(17.5,5.65);prz(14.0,5.88);prz(16.8,7.90);
  // Yatak odası prizleri
  prz(1.25,10.0);prz(3.75,10.0);prz(4.75,8.55);
  // Mutfak tezgah prizleri
  prz(2.5,0.20);prz(3.8,0.20);prz(4.8,0.20);
  // Çocuk odaları
  prz(9.25,6.80);prz(12.05,6.80);
  // Antre
  prz(10.60,0.25);

  // ── DUVAR KALINLIĞI ETİKETLERİ ──
  label('t=22cm',1.25,0,{group:g,scale:0.22,w:140,h:22,size:13,weight:500,color:'#666',y:0.08});
  label('t=15cm',5.5,4.0,{group:g,scale:0.22,w:140,h:22,size:13,weight:500,color:'#666',y:0.08});

  // ── PENCERE DENİZLİK KOT ETİKETLERİ ──
  label('h=90cm',3.50,-0.40,{group:g,scale:0.22,w:140,h:22,size:13,weight:500,color:'#555',y:0.06});
  label('h=90cm',2.75,D+0.40,{group:g,scale:0.22,w:140,h:22,size:13,weight:500,color:'#555',y:0.06});

  // ── KAPI YÜKSEKLİK ETİKETLERİ ──
  label('K:220cm',8.5,-0.40,{group:g,scale:0.22,w:160,h:22,size:13,weight:500,color:'#993333',y:0.06});
})();

/* ═══════════════════════════════════════════════════════════════
   ÖLÇÜ ÇİZGİLERİ – Profesyonel stil
   ═══════════════════════════════════════════════════════════════ */
function dim(s,e,off,text){
  const p1=s.clone().add(off),p2=e.clone().add(off);
  // Ana çizgi
  ln(G.dims,[p1,p2],0x2266aa,0.7);
  // Uzantı çizgileri
  ln(G.dims,[s.clone().add(off.clone().multiplyScalar(0.3)),p1],0x2266aa,0.25);
  ln(G.dims,[e.clone().add(off.clone().multiplyScalar(0.3)),p2],0x2266aa,0.25);
  // Tick (uç işaretleri – 45° çizgi)
  const dir=p2.clone().sub(p1).normalize();
  const perp=dir.clone().cross(new V3(0,1,0)).multiplyScalar(0.10);
  const diag1=dir.clone().multiplyScalar(0.10).add(perp);
  const diag2=dir.clone().multiplyScalar(-0.10).sub(perp);
  ln(G.dims,[p1.clone().add(diag2),p1.clone().add(diag1)],0x2266aa,0.7);
  ln(G.dims,[p2.clone().add(diag2),p2.clone().add(diag1)],0x2266aa,0.7);
  // Ölçü yazısı
  label(text,(p1.x+p2.x)/2,(p1.z+p2.z)/2,{
    group:G.dims,scale:0.34,w:180,h:34,size:16,
    color:'#2268aa',weight:600,y:0.07
  });
}

// Dış ölçüler
dim(new V3(0,0,0),new V3(W,0,0),new V3(0,0,-2.8),'21.48 m');
dim(new V3(0,0,D),new V3(W,0,D),new V3(0,0,2.8),'21.48 m');
dim(new V3(0,0,0),new V3(0,0,D),new V3(-2.8,0,0),'13.56 m');
// Detay ölçüler – kuzey
[[0,2.5,'3.00'],[2.5,4.5,'2.40'],[4.5,8.0,'4.20'],[8.0,9.0,'1.20'],[9.0,12.5,'4.20'],[12.5,W,'6.48']].forEach(a=>
  dim(new V3(a[0],0,0),new V3(a[1],0,0),new V3(0,0,-1.6),a[2])
);
// Detay ölçüler – güney
[[0,1.25,'1.50'],[1.25,4.25,'3.60'],[4.25,5.5,'1.50'],[5.5,7.5,'2.40'],[7.5,12.5,'6.00'],[12.5,W,'6.48']].forEach(a=>
  dim(new V3(a[0],0,D),new V3(a[1],0,D),new V3(0,0,1.6),a[2])
);
// Detay ölçüler – doğu
[[0,2.1,'2.52'],[2.1,9.2,'8.52'],[9.2,D,'2.52']].forEach(a=>
  dim(new V3(W,0,a[0]),new V3(W,0,a[1]),new V3(1.6,0,0),a[2])
);

/* ═══════════════════════════════════════════════════════════════
   BAŞLIK BLOĞU (pafta)
   ═══════════════════════════════════════════════════════════════ */
(function(){
  const x=21,z=1.5,w=4.2,h=10;
  // Beyaz arka plan
  pl(G.sheet,x+w/2,z+h/2,w,h,M.sheet,-0.005);
  // Çerçeve
  ln(G.sheet,[new V3(x,0.03,z),new V3(x+w,0.03,z),new V3(x+w,0.03,z+h),new V3(x,0.03,z+h),new V3(x,0.03,z)],0x222222);
  // Bölme çizgileri
  [1.4,2.6,3.6,6.2,7.0,8.5].forEach(v=>
    ln(G.sheet,[new V3(x,0.03,z+v),new V3(x+w,0.03,z+v)],0x333333,0.5)
  );
  // Başlık
  label('MODERN 3+1|DAİRE PLANI',x+w/2,z+0.70,{group:G.sheet,scale:1.0,w:520,h:90,size:28,weight:800,y:0.05,color:'#111'});
  label('209 m² BRÜT',x+w/2,z+1.15,{group:G.sheet,scale:0.65,w:300,h:40,size:22,weight:600,y:0.05,color:'#333'});
  // Detaylar
  label('NET ALAN: 174 m²|BALKON: 23 m²|KAT YÜKSEKLİĞİ: 2.80 m',x+w/2,z+2.0,{group:G.sheet,scale:0.65,w:420,h:95,size:19,weight:500,y:0.05,color:'#444'});
  // Malzeme lejantı
  label('MALZEME LEJANTI',x+w/2,z+3.1,{group:G.sheet,scale:0.6,w:350,h:35,size:20,weight:700,y:0.05,color:'#222'});
  const mats=[
    ['CAM / DOĞRAMA',0xa8d4ef],['LAMİNAT PARKE',0xc4a46c],['SERAMİK KARO',0xe5e2dc],
    ['ISLAK ZEMİN',0xb8cdd8],['BALKON DECK',0xb8a080],['MERMER TEZGAH',0xf2ede5]
  ];
  mats.forEach((it,i)=>{
    pl(G.sheet,x+0.45,z+3.9+i*0.35,0.45,0.18,new THREE.MeshBasicMaterial({color:it[1]}),0.04);
    label(it[0],x+2.0,z+3.9+i*0.35,{group:G.sheet,scale:0.40,w:380,h:28,size:16,weight:500,y:0.05,color:'#444'});
  });
  // Ölçek
  label('ÖLÇEK: 1/100',x+w/2,z+6.6,{group:G.sheet,scale:0.72,w:280,h:40,size:24,weight:800,y:0.05,color:'#111'});
  // Kuzey oku
  const nx=x+3.3,nz=z+6.5;
  ln(G.sheet,[new V3(nx,0.05,nz-0.45),new V3(nx-0.15,0.05,nz),new V3(nx,0.05,nz-0.10),new V3(nx+0.15,0.05,nz),new V3(nx,0.05,nz-0.45)],0x222222);
  label('K',nx,nz-0.6,{group:G.sheet,scale:0.45,w:40,h:32,size:20,weight:800,y:0.05,color:'#111'});
  // Tarih ve revizyon
  label('TARİH: MAYIS 2025|ÇİZİM NO: A-101|REVİZYON: R0',x+w/2,z+7.7,{group:G.sheet,scale:0.55,w:400,h:90,size:18,weight:500,y:0.05,color:'#555'});
  // Proje adı
  label('STUDIO DAİRE|3D MİMARİ|GÖRSELLEŞTİRME',x+w/2,z+9.2,{group:G.sheet,scale:0.70,w:400,h:100,size:22,weight:700,y:0.05,color:'#222'});
})();

/* ═══════════════════════════════════════════════════════════════
   PROSEDÜREL ORTAM HARİTASI (Environment Map)
   ═══════════════════════════════════════════════════════════════ */
const envScene=new THREE.Scene();
const envCam=new THREE.CubeCamera(0.1,100,new THREE.WebGLCubeRenderTarget(256,{
  format:THREE.RGBFormat,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter
}));
// Basit gradient gökyüzü
(function(){
  const cv=document.createElement('canvas');cv.width=512;cv.height=512;
  const c=cv.getContext('2d');
  const gr=c.createLinearGradient(0,0,0,512);
  gr.addColorStop(0,'#b8d4e8');gr.addColorStop(0.4,'#d4e4f0');gr.addColorStop(1,'#f0eeea');
  c.fillStyle=gr;c.fillRect(0,0,512,512);
  const tex=new THREE.CanvasTexture(cv);
  tex.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=tex;
})();

/* ═══════════════════════════════════════════════════════════════
   SİS / DERİNLİK EFEKTİ
   ═══════════════════════════════════════════════════════════════ */
scene.fog=new THREE.FogExp2(0xf0eeea,0.008);

/* ═══════════════════════════════════════════════════════════════
   ODA BİLGİ VERİLERİ
   ═══════════════════════════════════════════════════════════════ */
const roomData={
  over:{name:'GENEL GÖRÜNÜM',area:'174 m² Net',floor:'-',height:'2.80 m',desc:'16 odalı modern 3+1 daire planı. Güneybatı cepheli, çift balkonlu.'},
  plan:{name:'PLAN GÖRÜNÜM',area:'209 m² Brüt',floor:'-',height:'2.80 m',desc:'Kuşbakışı plan görünümü. Tüm oda oranları ve bağlantıları.'},
  iso:{name:'3D İZOMETRİK',area:'174 m² Net',floor:'-',height:'2.80 m',desc:'İzometrik perspektiften daire genel görünümü.'},
  salon:{name:'SALON + YEMEK',area:'55.4 m²',floor:'Laminat Parke',height:'2.80 m',desc:'L-koltuk, 6 kişilik yemek masası, TV ünitesi. Çift balkon erişimli.'},
  yatak:{name:'EBEVEYN YATAK ODASI',area:'25.9 m²',floor:'Laminat Parke',height:'2.80 m',desc:'King-size yatak, giyinme odası bağlantılı. Güney cephe, Fransız pencere.'},
  mutfak:{name:'MUTFAK',area:'21.3 m²',floor:'Laminat Parke',height:'2.80 m',desc:'L tezgah düzeni, ankastre set, 4 kişilik yemek alanı.'},
  cocuk:{name:'ÇOCUK ODALARI',area:'18.1 + 17.1 m²',floor:'Laminat Parke',height:'2.80 m',desc:'İki ayrı çocuk odası. Çalışma masası, gardırop, kitaplık.'},
  banyo:{name:'BANYO',area:'9.2 m²',floor:'Islak Zemin Seramik',height:'2.80 m',desc:'Duş kabini, küvet, lavabo dolabı. Tam donanımlı.'},
};

/* ═══════════════════════════════════════════════════════════════
   KAMERA GÖRÜNÜMLERİ
   ═══════════════════════════════════════════════════════════════ */
let flyAnim=null;
function fly(pos,tgt,dur=1400){
  if(flyAnim) cancelAnimationFrame(flyAnim);
  const sp=cam.position.clone(),st=ctrl.target.clone();
  const ep=pos.clone(),et=tgt.clone(),t0=performance.now();
  (function step(now){
    const p=Math.min((now-t0)/dur,1);
    // Smooth ease in-out (cubic)
    const e=p<0.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
    cam.position.lerpVectors(sp,ep,e);
    ctrl.target.lerpVectors(st,et,e);
    ctrl.update();
    if(p<1) flyAnim=requestAnimationFrame(step);
    else flyAnim=null;
  })(t0);
}

let currentView='over';
window.setView=function(v){
  currentView=v;
  autoRotating=false;
  const arBtn=document.querySelector('.tools button:nth-child(4)');
  if(arBtn) arBtn.classList.remove('active');

  const views={
    over:   [[-7.2,20,31.2],[10.8,0,6.78]],
    plan:   [[10.8,38,6.79],[10.8,0,6.78]],
    iso:    [[-9.6,15,26.4],[10.8,0,6.78]],
    salon:  [[13.2,6,1.2],[18.6,0,7.2]],
    yatak:  [[-3.6,6,16.8],[3.24,0,11.64]],
    mutfak: [[-1.2,7,-2.4],[4.2,0,3.0]],
    cocuk:  [[7.2,7,16.8],[12.0,0,10.5]],
    banyo:  [[4.8,7,7.2],[7.8,0,10.2]],
  };
  const vw=views[v]||views.over;
  fly(new V3(...vw[0]),new V3(...vw[1]));

  // Room info panel
  const info=roomData[v];
  const panel=document.getElementById('roomInfo');
  if(info && v!=='over' && v!=='plan' && v!=='iso'){
    panel.innerHTML=`
      <h3>${info.name}</h3>
      <div class="ri-row"><span class="ri-label">Alan</span><span class="ri-val">${info.area}</span></div>
      <div class="ri-row"><span class="ri-label">Zemin</span><span class="ri-val">${info.floor}</span></div>
      <div class="ri-row"><span class="ri-label">Yükseklik</span><span class="ri-val">${info.height}</span></div>
      <div class="ri-desc">${info.desc}</div>
    `;
    panel.classList.add('show');
  } else {
    panel.classList.remove('show');
  }
};

/* ═══════════════════════════════════════════════════════════════
   GECE / GÜNDÜZ MODU
   ═══════════════════════════════════════════════════════════════ */
let nightMode=false;
const dayBg=0xf0eeea, nightBg=0x0a0a12;
const dayFog=0xf0eeea, nightFog=0x0a0a12;

window.toggleNight=function(btn){
  nightMode=!nightMode;
  btn.classList.toggle('active',nightMode);
  btn.innerHTML=(nightMode?'&#9788;':'&#9790;')+'<span class="tip">Gece / Gündüz</span>';

  const dur=800,t0=performance.now();
  const fromBg=new THREE.Color(nightMode?dayBg:nightBg);
  const toBg=new THREE.Color(nightMode?nightBg:dayBg);
  const fromFog=new THREE.Color(nightMode?dayFog:nightFog);
  const toFog=new THREE.Color(nightMode?nightFog:dayFog);

  // Işık yoğunlukları
  const sunTarget=nightMode?0.10:2.2;
  const fillTarget=nightMode?0.03:0.6;
  const hemiTarget=nightMode?0.15:1.0;
  const sunFrom=sun.intensity, fillFrom=fill.intensity, hemiFrom=hemi.intensity;

  // Nokta ışıklar – gece parlasın
  const pointLights=[];
  scene.traverse(o=>{if(o.isPointLight) pointLights.push({l:o,orig:o.intensity});});
  const pointMul=nightMode?2.5:1;

  (function anim(now){
    const p=Math.min((now-t0)/dur,1);
    const e=p*p*(3-2*p); // smoothstep
    scene.background.copy(fromBg).lerp(toBg,e);
    scene.fog.color.copy(fromFog).lerp(toFog,e);
    sun.intensity=sunFrom+(sunTarget-sunFrom)*e;
    fill.intensity=fillFrom+(fillTarget-fillFrom)*e;
    hemi.intensity=hemiFrom+(hemiTarget-hemiFrom)*e;
    R.toneMappingExposure=nightMode?(0.85-0.50*e):(0.35+0.50*e);
    pointLights.forEach(pl=>{
      pl.l.intensity=pl.orig*(1+(pointMul-1)*e);
    });
    if(p<1) requestAnimationFrame(anim);
  })(t0);
};

/* ═══════════════════════════════════════════════════════════════
   TAVAN AÇMA / KAPAMA
   ═══════════════════════════════════════════════════════════════ */
let ceilVisible=true;
window.toggleCeil=function(btn){
  ceilVisible=!ceilVisible;
  btn.classList.toggle('active',!ceilVisible);
  G.ceil.visible=ceilVisible;
  G.light.visible=ceilVisible;
};

/* ═══════════════════════════════════════════════════════════════
   ÖLÇÜ ÇİZGİLERİ AÇMA / KAPAMA
   ═══════════════════════════════════════════════════════════════ */
let dimsVisible=true;
window.toggleDims=function(btn){
  dimsVisible=!dimsVisible;
  btn.classList.toggle('active',!dimsVisible);
  G.dims.visible=dimsVisible;
  G.sheet.visible=dimsVisible;
};

/* ═══════════════════════════════════════════════════════════════
   OTOMATİK DÖNÜŞ
   ═══════════════════════════════════════════════════════════════ */
let autoRotating=false;
window.toggleAutoRotate=function(btn){
  autoRotating=!autoRotating;
  btn.classList.toggle('active',autoRotating);
};

/* ═══════════════════════════════════════════════════════════════
   EKRAN GÖRÜNTÜSÜ
   ═══════════════════════════════════════════════════════════════ */
window.takeScreenshot=function(){
  R.render(scene,cam);
  const link=document.createElement('a');
  link.download='daire-3d-'+Date.now()+'.png';
  link.href=R.domElement.toDataURL('image/png');
  link.click();
};

/* ── RENDER LOOP ── */
function resize(){
  R.setSize(cn.clientWidth,cn.clientHeight);
  cam.aspect=cn.clientWidth/cn.clientHeight;
  cam.updateProjectionMatrix();
}
addEventListener('resize',resize);
resize();

// Idle detection for auto-rotate
let lastInteract=performance.now();
['mousedown','mousemove','touchstart','wheel','keydown'].forEach(ev=>
  addEventListener(ev,()=>{lastInteract=performance.now();},{passive:true})
);

// Compass rotation
const compassEl=document.getElementById('compass');

(function loop(){
  requestAnimationFrame(loop);

  // Auto-rotate
  if(autoRotating){
    const t=performance.now()*0.0001;
    const radius=cam.position.distanceTo(ctrl.target);
    const theta=t*2;
    cam.position.x=ctrl.target.x+Math.cos(theta)*radius*0.7;
    cam.position.z=ctrl.target.z+Math.sin(theta)*radius*0.7;
    cam.lookAt(ctrl.target);
  }

  ctrl.update();
  R.render(scene,cam);

  // Compass sync
  if(compassEl){
    const dir=new V3();
    cam.getWorldDirection(dir);
    const angle=Math.atan2(dir.x,dir.z)*180/PI;
    compassEl.querySelector('svg').style.transform='rotate('+angle+'deg)';
  }
})();

/* ═══════════════════════════════════════════════════════════════
   YÜKLEME EKRANI
   ═══════════════════════════════════════════════════════════════ */
(function(){
  const fill=document.getElementById('ld-fill');
  const loader=document.getElementById('loader');
  let progress=0;
  const steps=[10,25,40,55,70,82,90,95,100];
  let si=0;
  function advance(){
    if(si>=steps.length){
      fill.style.width='100%';
      setTimeout(()=>{
        loader.classList.add('done');
        // Show UI elements
        document.querySelector('.tb').classList.add('show');
        document.getElementById('tools').classList.add('show');
        document.getElementById('status').classList.add('show');
        document.getElementById('legend').classList.add('show');
        document.getElementById('compass').classList.add('show');
        setTimeout(()=>loader.remove(),700);
      },300);
      return;
    }
    fill.style.width=steps[si]+'%';
    si++;
    setTimeout(advance,80+Math.random()*120);
  }
  setTimeout(advance,200);
})();

/* ═══════════════════════════════════════════════════════════════
   MOBİL DOKUNMA İYİLEŞTİRMELERİ
   ═══════════════════════════════════════════════════════════════ */
(function(){
  let lastTap=0;
  cn.addEventListener('touchend',function(e){
    const now=Date.now();
    if(now-lastTap<300){
      // Double tap = reset view
      window.setView(currentView);
      e.preventDefault();
    }
    lastTap=now;
  },{passive:false});

  // Pinch-to-zoom sensitivity tuning
  let initDist=0;
  cn.addEventListener('touchstart',function(e){
    if(e.touches.length===2){
      const dx=e.touches[0].clientX-e.touches[1].clientX;
      const dy=e.touches[0].clientY-e.touches[1].clientY;
      initDist=Math.sqrt(dx*dx+dy*dy);
    }
  },{passive:true});
})();

/* ═══════════════════════════════════════════════════════════════
   3D BASKI EXPORT SİSTEMİ
   ═══════════════════════════════════════════════════════════════ */
window._printScale=100;
window._printFmt='stl-bin';

window.openPrintModal=function(){
  document.getElementById('printOverlay').classList.add('show');
  // Toggle check click handlers
  document.querySelectorAll('.pm-chk').forEach(el=>{
    el.onclick=function(){this.classList.toggle('on');};
  });
  updatePrintInfo();
};
window.closePrintModal=function(){
  document.getElementById('printOverlay').classList.remove('show');
};
window.pmScale=function(s,btn){
  window._printScale=s;
  document.querySelectorAll('.pm-sc').forEach(x=>x.classList.remove('on'));
  btn.classList.add('on');
  updatePrintInfo();
};
window.pmFmt=function(f,btn){
  window._printFmt=f;
  document.querySelectorAll('.pm-fmt').forEach(x=>x.classList.remove('on'));
  btn.classList.add('on');
};
function updatePrintInfo(){
  const s=window._printScale;
  const W=17.9,D=11.3,H=2.8; // original model dims in meters
  const Sc=1.2; // buildingRoot scale
  // At 1:S scale, 1m -> (100/S) cm -> that many cm in print
  const factor=Sc*100/s; // cm per model unit
  document.getElementById('piW').textContent=(W*factor).toFixed(1);
  document.getElementById('piD').textContent=(D*factor).toFixed(1);
  document.getElementById('piH').textContent=(H*factor).toFixed(1);
}

window.exportSTL=function(){
  const G=window._printGroups;
  const btn=document.getElementById('pmExportBtn');
  btn.textContent='Hazırlanıyor...';
  btn.style.opacity='0.6';

  setTimeout(function(){
    try{
      // Build a temporary export scene with only selected groups
      const exportScene=new THREE.Scene();
      const selected=[];
      document.querySelectorAll('.pm-chk.on').forEach(el=>selected.push(el.dataset.g));

      // Clone selected groups into export scene
      const container=new THREE.Group();
      container.scale.copy(window._printRoot.scale);

      selected.forEach(name=>{
        if(G[name] && G[name].children.length>0){
          // Only include Mesh objects (skip Lines, Sprites for STL)
          G[name].traverse(obj=>{
            if(obj.isMesh){
              const clone=obj.clone();
              // Preserve world position
              obj.updateMatrixWorld(true);
              clone.applyMatrix4(obj.matrixWorld);
              // Reset to identity since we already applied world matrix
              clone.position.set(0,0,0);
              clone.rotation.set(0,0,0);
              clone.scale.set(1,1,1);
              // For export, recompute matrix
              clone.updateMatrix();
              exportScene.add(clone);
            }
          });
        }
      });

      const s=window._printScale;
      // Scale: model is in meters, we want cm output at 1:scale
      // buildingRoot already has scale 1.2
      // At 1:100, 1 model unit * 1.2 = 1.2m real -> export as 1.2cm
      // scale factor for STL = 100/scale (to get cm)
      // But since we already applied worldMatrix which includes the 1.2x scale,
      // we just need: 100/scale to convert meters to cm at that scale
      const scaleFactor = 100.0 / s;

      const fmt=window._printFmt;
      const exporter=new THREE.STLExporter();
      let result, blob, ext;

      if(fmt==='obj'){
        const objExp=new THREE.OBJExporter();
        result=objExp.parse(exportScene,{scale:scaleFactor});
        blob=new Blob([result],{type:'text/plain'});
        ext='obj';
      } else if(fmt==='stl-ascii'){
        result=exporter.parse(exportScene,{binary:false,scale:scaleFactor});
        blob=new Blob([result],{type:'text/plain'});
        ext='stl';
      } else {
        result=exporter.parse(exportScene,{binary:true,scale:scaleFactor});
        blob=new Blob([new Uint8Array(result)],{type:'application/octet-stream'});
        ext='stl';
      }

      // Download
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download='daire-3d-1_'+s+'.'+ext;
      a.click();
      URL.revokeObjectURL(url);

      // Cleanup export scene
      exportScene.traverse(obj=>{
        if(obj.geometry) obj.geometry.dispose();
      });

      // Toast
      const toast=document.getElementById('pmToast');
      toast.classList.add('show');
      setTimeout(()=>toast.classList.remove('show'),2500);
      closePrintModal();
    } catch(e){
      console.error('Export error:',e);
      alert('Export hatası: '+e.message);
    }
    btn.textContent='⬇ İNDİR';
    btn.style.opacity='1';
  },100);
};

})();

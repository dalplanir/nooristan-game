import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root = document.querySelector('#game-root');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ab8c3);
scene.fog = new THREE.Fog(0x9ab8c3, 24, 72);

const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, .1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
root.prepend(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xe7f4ff, 0x806344, 1.75);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0b0, 2.25);
sun.position.set(-12, 20, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -24; sun.shadow.camera.right = 24;
sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -24;
scene.add(sun);

const mat = (color, roughness=.85, metalness=0, extra={}) => new THREE.MeshStandardMaterial({color, roughness, metalness, ...extra});
const M = {
  sand: mat(0xc9ad7d), pale: mat(0xe0cfad), wall: mat(0xd5c09a),
  shadow: mat(0x385566), teal: mat(0x267d80,.48), deepTeal: mat(0x174e5b),
  gold: mat(0xe7b65f,.34,.45), leaf: mat(0x4f805a), leaf2: mat(0x78975d),
  water: new THREE.MeshStandardMaterial({color:0x50b7c0,roughness:.22,metalness:.18,transparent:true,opacity:.88}),
  player: mat(0x24465b), skin: mat(0xb97f5d), cloth: mat(0xd6a75e)
};

function addMesh(geo, material, x,y,z, cast=true, receive=true) {
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x,y,z); mesh.castShadow=cast; mesh.receiveShadow=receive; scene.add(mesh); return mesh;
}
function block(w,h,d,material,x,y,z) {
  return addMesh(new THREE.BoxGeometry(w,h,d),material,x,y,z);
}
function column(x,z,h=2.7,r=.17) {
  const c=addMesh(new THREE.CylinderGeometry(r*.9,r,h,10),M.pale,x,h/2,z);
  addMesh(new THREE.CylinderGeometry(r*1.35,r*1.35,.17,10),M.gold,x,h-.1,z);
  return c;
}
function dome(x,z,r=1.35,y=3.55,material=M.teal) {
  const d=addMesh(new THREE.SphereGeometry(r,20,14,0,Math.PI*2,0,Math.PI/2),material,x,y,z);
  addMesh(new THREE.CylinderGeometry(.07,.07,.45,8),M.gold,x,y+r*.98,z);
  return d;
}
function archFacade(x,z,w=5,h=3.4) {
  block(w,h,.6,M.wall,x,h/2,z);
  // Three recessed arched-looking dark panels
  for(let i=-1;i<=1;i++){
    block(.82,1.9,.08,M.shadow,x+i*1.35,1.18,z-.34);
    const top=addMesh(new THREE.SphereGeometry(.42,12,8,0,Math.PI*2,0,Math.PI/2),M.shadow,x+i*1.35,2.1,z-.34,false,false);
    top.scale.set(1,1,.25);
  }
  block(w+.3,.2,.9,M.gold,x,h+.02,z);
  dome(x,z,Math.min(w,4)*.3,h+.16);
}
function makeBuilding(x,z,w=5,d=4) {
  block(w,3,d,M.wall,x,1.5,z);
  block(w+.25,.22,d+.25,M.gold,x,3.05,z);
  for(let i=-1;i<=1;i++){
    const win=block(.62,1.25,.12,M.shadow,x+i*1.3,1.45,z-d/2-.08);
    win.position.z=z-d/2-.08;
  }
  dome(x,z,Math.min(w,d)*.28,3.17);
  // decorative geometric band
  for(let i=-2;i<=2;i++) block(.22,.22,.15,M.teal,x+i*.72,2.55,z-d/2-.12);
}

// Ground and paths
const ground=addMesh(new THREE.PlaneGeometry(90,90),M.sand,0,-.08,0,false,true);
ground.rotation.x=-Math.PI/2;
const pathMat=mat(0xe0c99b);
const path=addMesh(new THREE.PlaneGeometry(5.5,35),pathMat,0,.005,-1,false,true);path.rotation.x=-Math.PI/2;
const cross=addMesh(new THREE.PlaneGeometry(29,4),pathMat,0,.008,1,false,true);cross.rotation.x=-Math.PI/2;

// Main courtyard buildings and skyline
makeBuilding(-10,-8,6,5); makeBuilding(10,-9,6,5);
makeBuilding(-11,9,5,5); makeBuilding(11,9,5,5);
archFacade(-5,-5,2.5,3); archFacade(5,-5,2.5,3);
for(let x=-5;x<=5;x+=2.5){column(x,-3.3,2.8,.15);}
// arcade lintel
block(12,.25,.5,M.gold,0,2.95,-3.3);

// Fountain
const basin=addMesh(new THREE.CylinderGeometry(2.15,2.3,.42,32),M.pale,0,.2,0);
const water=addMesh(new THREE.CylinderGeometry(1.82,1.82,.08,32),M.water,0,.44,0,false,false);
addMesh(new THREE.CylinderGeometry(.27,.34,1.15,12),M.gold,0,1.02,0);
const fountainTop=addMesh(new THREE.SphereGeometry(.3,16,10),M.water,0,1.68,0,false,false);

// Planters and trees
function tree(x,z,s=1){
  const planter=addMesh(new THREE.CylinderGeometry(.78*s,.9*s,.38*s,8),M.pale,x,.19*s,z);
  addMesh(new THREE.CylinderGeometry(.16*s,.23*s,1.35*s,7),mat(0x785638),x,.95*s,z);
  const crown=addMesh(new THREE.IcosahedronGeometry(.95*s,1),M.leaf,x,2*s,z);
  crown.scale.set(1.05,1.15,.95);
  addMesh(new THREE.IcosahedronGeometry(.62*s,0),M.leaf2,x+.48*s,2.05*s,z-.12*s);
}
[[-6,5],[6,5],[-7,-9],[7,-9],[-14,1],[14,0]].forEach(p=>tree(p[0],p[1],.8+Math.random()*.25));

// Lanterns
const lanternLights=[];
for(const [x,z] of [[-3,4],[3,4],[-3,-7],[3,-7],[-13,-3],[13,-3]]){
  block(.12,1.55,.12,M.shadow,x,1,z);
  const lamp=addMesh(new THREE.OctahedronGeometry(.32),M.gold,x,2,z);
  const light=new THREE.PointLight(0xffca70,.5,5);light.position.set(x,2,z);scene.add(light);lanternLights.push(light);
}

// Gate at north end
block(7,4,.8,M.wall,0,2,-17);
block(2.5,2.7,.95,M.deepTeal,0,1.5,-16.5);
const gateRing=addMesh(new THREE.TorusGeometry(1.12,.13,12,36),M.gold,0,1.85,-15.9);
gateRing.rotation.y=0;
const gateGlow=new THREE.PointLight(0xffc96e,0,9);gateGlow.position.set(0,2,-15);scene.add(gateGlow);
for(let x of [-3.6,3.6]){column(x,-16.7,3.8,.22);dome(x,-16.7,.72,3.75);}

// Player rig
const player=new THREE.Group();scene.add(player);
const torso=addMesh(new THREE.CapsuleGeometry(.34,.62,4,8),M.player,0,.83,0);torso.position.set(0,.83,0);player.add(torso);scene.remove(torso);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.62,4,8),M.player);body.position.y=.83;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.245,16,12),M.skin);head.position.y=1.52;head.castShadow=true;player.add(head);
const turban=new THREE.Mesh(new THREE.SphereGeometry(.27,16,10,0,Math.PI*2,0,Math.PI/2),M.cloth);turban.position.y=1.68;player.add(turban);
const scarf=new THREE.Mesh(new THREE.TorusGeometry(.34,.075,8,16),M.gold);scarf.rotation.x=Math.PI/2;scarf.position.y=1.24;player.add(scarf);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.4,.48,.22),mat(0x9a7046));pack.position.set(0,.92,.3);pack.castShadow=true;player.add(pack);
player.position.set(0,0,7);

// Collectibles
const shardMaterial=new THREE.MeshStandardMaterial({color:0x9df6ff,emissive:0x28b9dc,emissiveIntensity:2.1,metalness:.35,roughness:.18});
const shards=[];
for(const [x,z] of [[-7,1],[7,1],[0,-10]]){
  const group=new THREE.Group();
  const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.48,0),shardMaterial);crystal.position.y=.95;crystal.castShadow=true;group.add(crystal);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.72,.035,8,28),M.gold);ring.rotation.x=Math.PI/2;ring.position.y=.35;group.add(ring);
  const glow=new THREE.PointLight(0x63eaff,1.05,4);glow.position.y=1;group.add(glow);
  group.position.set(x,0,z);scene.add(group);shards.push({group,got:false,phase:Math.random()*5});
}

// Simple distant hills for horizon
for(let i=0;i<16;i++){
  const a=(i/16)*Math.PI*2;
  const r=34+Math.random()*5;
  const hill=addMesh(new THREE.ConeGeometry(4+Math.random()*3,5+Math.random()*7,7),mat(i%2?0x879b8c:0x9eaa92),Math.cos(a)*r,2,Math.sin(a)*r,false,false);
  hill.rotation.z=(Math.random()-.5)*.15;
}

// UI / localization
const $=s=>document.querySelector(s);
let lang='fa', collected=0, paused=false, completed=false, running=false, soundOn=true;
const strings={
 fa:{brand:'نورستان',quest:'قطعات نور',chapter:'فصل اول · شهر نور',missionTitle:'راز سه قطعه نور',missionDescription:'سه قطعه نورانی را در محوطه پیدا کن تا دروازه دانایی بیدار شود.',tip:'به قطعات نور نزدیک شو تا آن‌ها را جمع کنی',jump:'پرش',run:'دویدن',paused:'بازی متوقف شد',pauseText:'هر وقت آماده بودی، ماجراجویی را ادامه بده.',resume:'ادامه بازی',chapterComplete:'مأموریت کامل شد',completeTitle:'دروازه دانایی بیدار شد!',completeText:'تو نخستین راز نورستان را کشف کردی. سرزمین‌های تازه در انتظار تو هستند.',points:'امتیاز اکتشاف',playAgain:'تکرار مرحله',footer:'یک جهان، هزار راز',found:'یک قطعه نور پیدا کردی!',welcome:'به نورستان خوش آمدی!'},
 en:{brand:'NOORISTAN',quest:'LIGHT SHARDS',chapter:'CHAPTER 1 · CITY OF LIGHT',missionTitle:'The Three Light Shards',missionDescription:'Find the three glowing shards in the courtyard to awaken the Gate of Knowledge.',tip:'Move close to a Light Shard to collect it',jump:'JUMP',run:'RUN',paused:'Game paused',pauseText:'Your adventure will be here when you are ready.',resume:'Resume',chapterComplete:'MISSION COMPLETE',completeTitle:'The Gate of Knowledge awakens!',completeText:'You discovered the first secret of Nooristan. New lands are waiting for you.',points:'Discovery points',playAgain:'Replay chapter',footer:'One world, a thousand secrets',found:'You found a Light Shard!',welcome:'Welcome to Nooristan!'},
 ar:{brand:'نورستان',quest:'شظايا النور',chapter:'الفصل الأول · مدينة النور',missionTitle:'سر شظايا النور الثلاث',missionDescription:'اعثر على الشظايا الثلاث في الساحة لإيقاظ بوابة المعرفة.',tip:'اقترب من شظية النور لجمعها',jump:'قفز',run:'ركض',paused:'اللعبة متوقفة',pauseText:'يمكنك متابعة مغامرتك متى أردت.',resume:'متابعة',chapterComplete:'اكتملت المهمة',completeTitle:'استيقظت بوابة المعرفة!',completeText:'اكتشفت السر الأول لنورستان. أراضٍ جديدة بانتظارك.',points:'نقاط الاستكشاف',playAgain:'إعادة المرحلة',footer:'عالم واحد، ألف سر',found:'وجدت شظية نور!',welcome:'مرحباً بك في نورستان!'}
};
function updateText(){
 const s=strings[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
 document.querySelectorAll('[data-i18n]').forEach(el=>{const k=el.dataset.i18n;if(s[k])el.textContent=s[k]});
 $('#language-toggle').textContent=lang==='fa'?'EN':lang==='en'?'عربي':'فا';
 $('#shard-count').textContent=lang==='fa'?`${['۰','۱','۲','۳'][collected]} / ۳`:lang==='ar'?`${['٠','١','٢','٣'][collected]} / ٣`:`${collected} / 3`;
}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),1550)}
updateText();toast(strings.fa.welcome);
$('#language-toggle').onclick=()=>{lang=lang==='fa'?'en':lang==='en'?'ar':'fa';updateText()};
$('#pause-toggle').onclick=()=>{paused=true;$('#pause-screen').classList.remove('hidden')};
$('#resume-button').onclick=()=>{paused=false;$('#pause-screen').classList.add('hidden')};
$('#restart-button').onclick=()=>location.reload();
$('#sound-toggle').onclick=()=>{soundOn=!soundOn;$('#sound-toggle').style.opacity=soundOn?'1':'.45'};

// Keyboard, joystick and touch buttons
const input={x:0,y:0,run:false,jump:false};
const keyState={};
addEventListener('keydown',e=>{keyState[e.key.toLowerCase()]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault()},{passive:false});
addEventListener('keyup',e=>keyState[e.key.toLowerCase()]=false);
const joy=$('#joystick'),knob=$('#joystick-knob');let joyPointer=null;
function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=31,l=Math.hypot(dx,dy);if(l>max){dx=dx/l*max;dy=dy/l*max}input.x=dx/max;input.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(joyPointer);joyMove(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)joyMove(e)});
function joyEnd(){joyPointer=null;input.x=0;input.y=0;knob.style.transform='translate(0,0)'}
joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
$('#run-button').addEventListener('pointerdown',e=>{e.preventDefault();input.run=true});
['pointerup','pointercancel','pointerleave'].forEach(ev=>$('#run-button').addEventListener(ev,()=>input.run=false));
$('#jump-button').addEventListener('pointerdown',e=>{e.preventDefault();input.jump=true;setTimeout(()=>input.jump=false,180)});

// Player movement
let verticalVelocity=0, onGround=true, walkPhase=0;
const clock=new THREE.Clock();
const cameraTarget=new THREE.Vector3();
const desiredCamera=new THREE.Vector3();
function updatePlayer(dt){
 if(paused||completed)return;
 let x=input.x,y=input.y;
 if(keyState.a||keyState.arrowleft)x-=1;if(keyState.d||keyState.arrowright)x+=1;
 if(keyState.w||keyState.arrowup)y-=1;if(keyState.s||keyState.arrowdown)y+=1;
 x=THREE.MathUtils.clamp(x,-1,1);y=THREE.MathUtils.clamp(y,-1,1);
 const moving=Math.hypot(x,y)>.08;
 const speed=(input.run||keyState.shift?6.4:3.8);
 const v=new THREE.Vector3(x,0,y);if(v.lengthSq()>1)v.normalize();
 // Camera-relative movement, projected onto the ground plane
 const forward=new THREE.Vector3();camera.getWorldDirection(forward);forward.y=0;forward.normalize();
 const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize().negate();
 const move=right.multiplyScalar(v.x).add(forward.multiplyScalar(-v.z));
 player.position.addScaledVector(move,speed*dt);
 player.position.x=THREE.MathUtils.clamp(player.position.x,-15,15);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-18,14);
 if(moving){const targetRot=Math.atan2(move.x,move.z);let diff=((targetRot-player.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;player.rotation.y+=diff*Math.min(1,dt*10);walkPhase+=dt*speed*2.2}
 body.position.y=.83+(moving?Math.abs(Math.sin(walkPhase))*.055:0);
 if(input.jump&&onGround){verticalVelocity=5.1;onGround=false;input.jump=false}
 if(!onGround){verticalVelocity-=13*dt;player.position.y+=verticalVelocity*dt;if(player.position.y<=0){player.position.y=0;verticalVelocity=0;onGround=true}}
}

// Camera follow with smooth damping
function updateCamera(dt){
 const follow=new THREE.Vector3(0,4.7,8.2).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y*.12);
 desiredCamera.copy(player.position).add(follow);
 camera.position.lerp(desiredCamera,1-Math.pow(.001,dt));
 cameraTarget.set(player.position.x,player.position.y+1.1,player.position.z);
 camera.lookAt(cameraTarget);
}

// Quest and world animation
function updateWorld(t,dt){
 shards.forEach(s=>{
  if(s.got)return;
  s.group.rotation.y+=dt*.75;
  s.group.position.y=.13+Math.sin(t*1.7+s.phase)*.12;
  const d=player.position.distanceTo(s.group.position);
  if(d<1.35){
   s.got=true;scene.remove(s.group);collected++;updateText();
   $('#progress-bar').style.width=`${collected/3*100}%`;
   toast(strings[lang].found);
   if(collected===3){
    completed=true;gateGlow.intensity=3.5;gateRing.material=mat(0xffdf8d,.2,.5,{emissive:0x9b5b16,emissiveIntensity:1.3});
    setTimeout(()=>$('#complete-screen').classList.remove('hidden'),650);
   }
  }
 });
 fountainTop.position.y=1.68+Math.sin(t*2)*.08;
 water.material.opacity=.78+Math.sin(t*1.3)*.08;
 lanternLights.forEach((l,i)=>l.intensity=.42+Math.sin(t*2+i)*.08);
}

// Render loop
let elapsed=0;
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.035);elapsed+=dt;
 updatePlayer(dt);updateCamera(dt);updateWorld(elapsed,dt);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(innerWidth,innerHeight);
});
setTimeout(()=>$('#loading').classList.add('done'),900);

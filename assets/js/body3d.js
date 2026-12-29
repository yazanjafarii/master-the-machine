import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

// Point-cloud figure built from simple anatomical primitives.
// Each point knows which body region it belongs to, so the figure can be clicked.
const REGIONS = ['Neck & head','Shoulder','Elbow','Wrist & hand','Upper back & ribs','Lower back','Hip, pelvis & thigh','Knee','Lower leg','Foot & ankle'];
const COL = { base:new THREE.Color('#C9AE72'), muscle:new THREE.Color('#B23A48'), neuron:new THREE.Color('#6FA3C7'), hi:new THREE.Color('#F2E3B8'), dim:new THREE.Color('#5E5540') };

function rnd(a,b){return a+Math.random()*(b-a)}
function capsule(out, a, b, r, n, region, rTaper=1){
  const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), len=d.length(); d.normalize();
  const up=Math.abs(d.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);
  const u=new THREE.Vector3().crossVectors(d,up).normalize(), v=new THREE.Vector3().crossVectors(d,u).normalize();
  for(let i=0;i<n;i++){
    const t=Math.random(), th=Math.random()*Math.PI*2, rr=r*(1+(rTaper-1)*t)*rnd(.96,1.04);
    const p=A.clone().addScaledVector(d,t*len).addScaledVector(u,Math.cos(th)*rr).addScaledVector(v,Math.sin(th)*rr);
    out.push([p.x,p.y,p.z,region]);
  }
}
function ellipsoid(out,c,rx,ry,rz,n,region,regionFn){
  for(let i=0;i<n;i++){
    const u=Math.random()*2-1, th=Math.random()*Math.PI*2, s=Math.sqrt(1-u*u);
    const x=c[0]+rx*s*Math.cos(th), y=c[1]+ry*u, z=c[2]+rz*s*Math.sin(th);
    out.push([x,y,z,regionFn?regionFn(x,y,z):region]);
  }
}

function lathe(out,y0,y1,prof,n,regionFn){
  // smooth body section: elliptical cross-section whose radii follow a profile along y
  const at=(y)=>{for(let i=0;i<prof.length-1;i++){const [ya,ra,za]=prof[i],[yb,rb,zb]=prof[i+1];if(y>=ya&&y<=yb){const t=(y-ya)/(yb-ya),e=t*t*(3-2*t);return [ra+(rb-ra)*e,za+(zb-za)*e]}}return [prof.at(-1)[1],prof.at(-1)[2]]};
  for(let i=0;i<n;i++){const y=y0+Math.random()*(y1-y0),[rx,rz]=at(y),th=Math.random()*Math.PI*2,j=rnd(.97,1.03);
    const x=Math.cos(th)*rx*j,z=Math.sin(th)*rz*j; out.push([x,y,z,regionFn(x,y,z)]);}
}
function limb(out,pts,radii,n,regions){
  // chain of tapered segments; regions[i] = region for segment i
  let total=0;const segs=[];for(let i=0;i<pts.length-1;i++){const L=Math.hypot(...pts[i+1].map((v,k)=>v-pts[i][k]));segs.push(L);total+=L}
  segs.forEach((L,i)=>capsuleR(out,pts[i],pts[i+1],radii[i],radii[i+1],Math.round(n*L/total),regions[i]));
}
function capsuleR(out,a,b,r0,r1,n,region){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),len=d.length();d.normalize();
  const up=Math.abs(d.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);
  const u=new THREE.Vector3().crossVectors(d,up).normalize(),v=new THREE.Vector3().crossVectors(d,u).normalize();
  for(let i=0;i<n;i++){const t=Math.random(),th=Math.random()*Math.PI*2,rr=(r0+(r1-r0)*t)*(1+.18*Math.sin(Math.PI*t))*rnd(.97,1.03);
    const p=A.clone().addScaledVector(d,t*len).addScaledVector(u,Math.cos(th)*rr).addScaledVector(v,Math.sin(th)*rr);out.push([p.x,p.y,p.z,typeof region==='function'?region(t):region]);}
}
function buildFigure(){
  const P=[];
  ellipsoid(P,[0,8.7,.02],.56,.72,.62,1500,0);                     // head
  lathe(P,7.55,8.1,[[7.55,.33,.3],[8.1,.27,.27]],380,()=>0);       // neck
  // torso: hips to shoulders in one smooth surface
  lathe(P,3.95,7.6,[[3.95,.92,.55],[4.6,1.02,.62],[5.2,.86,.5],[5.9,.92,.52],[6.8,1.12,.6],[7.3,1.18,.55],[7.6,.55,.36]],5200,
    (x,y)=>y<4.85?6:(y<5.9?5:4));
  for(const s of [-1,1]){
    ellipsoid(P,[s*1.25,7.32,0],.4,.34,.4,520,1);                    // deltoid
    limb(P,[[s*1.36,7.25,0],[s*1.62,5.75,.02],[s*1.8,4.25,.18],[s*1.88,3.75,.24]],[.31,.24,.2,.15],1700,
      [ (t)=>t<.85?1:2, (t)=>t<.12?2:3, 3 ]);
    ellipsoid(P,[s*1.9,3.55,.27],.14,.28,.09,300,3);                  // hand
    limb(P,[[s*.52,4.3,0],[s*.62,2.5,.04],[s*.66,.55,-.04]],[.44,.31,.21],2600,
      [ (t)=>t<.86?6:7, (t)=>t<.12?7:8 ]);
    ellipsoid(P,[s*.67,.3,.16],.19,.15,.42,420,9);                    // foot
  }
  return P;
}

export function createBody(canvas, opts={}){
  const interactive=!!opts.interactive, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(32,1,.1,100);
  cam.position.set(0,4.9,opts.distance||19);
  cam.lookAt(0,4.6,0);

  const pts=buildFigure();
  const n=pts.length, pos=new Float32Array(n*3), col=new Float32Array(n*3), reg=new Uint8Array(n);
  const baseCol=new Float32Array(n*3);
  pts.forEach((p,i)=>{
    pos.set([p[0],p[1],p[2]],i*3); reg[i]=p[3];
    const c=(p[3]===0)?COL.neuron.clone().lerp(COL.base,.35):(Math.random()<.22?COL.muscle:COL.base);
    baseCol.set([c.r,c.g,c.b],i*3);
  });
  col.set(baseCol);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  const mat=new THREE.PointsMaterial({size:opts.pointSize||.05,vertexColors:true,transparent:true,opacity:.95,depthWrite:false,sizeAttenuation:true});
  const cloud=new THREE.Points(geo,mat);
  const fig=new THREE.Group(); fig.add(cloud); scene.add(fig);

  // nervous system: spinal line + branching nerves
  const nerveMat=new THREE.LineBasicMaterial({color:'#6FA3C7',transparent:true,opacity:.55});
  const nerves=[];
  const path=(arr)=>{const g=new THREE.BufferGeometry().setFromPoints(arr.map(a=>new THREE.Vector3(...a)));const l=new THREE.Line(g,nerveMat);fig.add(l);nerves.push(arr.map(a=>new THREE.Vector3(...a)));};
  path([[0,8.6,-.05],[0,7.6,-.25],[0,6.6,-.38],[0,5.4,-.35],[0,4.5,-.3]]);
  for(const s of [-1,1]){
    path([[0,7.3,-.25],[s*.9,7.25,-.1],[s*1.45,7.0,0],[s*1.72,5.65,.05],[s*1.9,4.1,.25],[s*1.98,3.6,.3]]);
    path([[0,4.5,-.3],[s*.45,4.0,-.1],[s*.62,2.5,-.05],[s*.7,.6,-.1],[s*.75,.25,.3]]);
  }
  // signals travelling along nerves
  const sigGeo=new THREE.BufferGeometry(); const NS=14; const sigPos=new Float32Array(NS*3);
  sigGeo.setAttribute('position',new THREE.BufferAttribute(sigPos,3));
  const sig=new THREE.Points(sigGeo,new THREE.PointsMaterial({color:'#F2E3B8',size:.16,transparent:true,opacity:.95,depthWrite:false}));
  fig.add(sig);
  const sigState=[...Array(NS)].map(()=>({n:Math.floor(Math.random()*nerves.length),t:Math.random(),v:rnd(.25,.55)}));

  // interaction
  let target=0, rotY=0, drag=null, hovered=-1, selected=-1;
  const ray=new THREE.Raycaster(); ray.params.Points.threshold=.12;
  const mouse=new THREE.Vector2();
  function paint(){
    for(let i=0;i<n;i++){
      let r=baseCol[i*3],g=baseCol[i*3+1],b=baseCol[i*3+2];
      if(selected>=0||hovered>=0){
        if(reg[i]===selected){r=COL.hi.r;g=COL.hi.g;b=COL.hi.b}
        else if(reg[i]===hovered){r=r*.6+.4*COL.hi.r;g=g*.6+.4*COL.hi.g;b=b*.6+.4*COL.hi.b}
        else if(selected>=0){r*=.45;g*=.45;b*=.45}
      }
      col[i*3]=r;col[i*3+1]=g;col[i*3+2]=b;
    }
    geo.attributes.color.needsUpdate=true;
  }
  function pick(e){
    const rc=canvas.getBoundingClientRect();
    mouse.set(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1);
    ray.setFromCamera(mouse,cam);
    const hit=ray.intersectObject(cloud)[0];
    return hit?reg[hit.index]:-1;
  }
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,start:target,moved:false};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{
    if(drag){const dx=e.clientX-drag.x; if(Math.abs(dx)>4)drag.moved=true; target=drag.start+dx*.01; return;}
    if(!interactive){ const rc=canvas.getBoundingClientRect(); target=((e.clientX-rc.left)/rc.width-.5)*.9; return; }
    const h=pick(e); if(h!==hovered){hovered=h;paint();canvas.style.cursor=h>=0?'pointer':'grab'; opts.onHover&&opts.onHover(h>=0?REGIONS[h]:null)}
  });
  canvas.addEventListener('pointerup',e=>{
    const wasDrag=drag&&drag.moved; drag=null;
    if(interactive&&!wasDrag){const h=pick(e); if(h>=0){selected=(selected===h)?-1:h;paint();opts.onSelect&&opts.onSelect(selected>=0?REGIONS[selected]:null)}}
  });
  canvas.addEventListener('pointerleave',()=>{if(interactive&&hovered!==-1){hovered=-1;paint();opts.onHover&&opts.onHover(null)}});

  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight; if(!w||!h)return; renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix();}
  new ResizeObserver(resize).observe(canvas); resize();

  let visible=true;
  new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(canvas);
  const clock=new THREE.Clock();
  function tick(){
    requestAnimationFrame(tick);
    if(!visible)return;
    const dt=Math.min(clock.getDelta(),.05), t=clock.elapsedTime;
    if(!drag&&!reduce&&opts.autoRotate) target+=dt*.18;
    rotY+=(target-rotY)*.08; fig.rotation.y=rotY;
    if(!reduce) fig.position.y=Math.sin(t*.8)*.05;
    sigState.forEach((s,i)=>{
      s.t+=dt*s.v*(reduce?0:1); if(s.t>1){s.t=0;s.n=Math.floor(Math.random()*nerves.length)}
      const L=nerves[s.n], f=s.t*(L.length-1), k=Math.min(Math.floor(f),L.length-2), p=L[k].clone().lerp(L[k+1],f-k);
      sigPos.set([p.x,p.y,p.z],i*3);
    });
    sigGeo.attributes.position.needsUpdate=true;
    renderer.render(scene,cam);
  }
  tick();
  return {
    select(name){selected=name?REGIONS.indexOf(name):-1;paint()},
    highlight(name){selected=name?REGIONS.indexOf(name):-1;paint()},
    regions:REGIONS
  };
}

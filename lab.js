(() => {
'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),stage=canvas.parentElement,buttons=[...document.querySelectorAll('.scene-btn')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
const state={scene:0,az:.35,el:.27,zoom:1,wire:false,spin:false,lang:'en'};
const scenes=[
 {name:'Core',title:['CORE','CORE'],type:['Crystal','Cristal'],desc:['A faceted crystal suspended within three orbital rings. A study in light and structure.','Un cristal facetado suspendido entre tres anillos orbitales. Un estudio de luz y estructura.']},
 {name:'Flux',title:['FLUX','FLUX'],type:['Torus knot','Nudo toroide'],desc:['A continuous, intertwined tubular surface. Its looping silhouette changes with every angle.','Una superficie tubular continua y entrelazada. Su silueta cambia con cada ángulo.']},
 {name:'Terrain',title:['TERRAIN','TERRAIN'],type:['Height field','Campo de alturas'],desc:['A procedural landscape of stepped columns. A wave becomes a three-dimensional architectural relief.','Un paisaje procedural de columnas escalonadas. Una onda se convierte en un relieve arquitectónico tridimensional.']}
];
const translations=[...document.querySelectorAll('[data-es]')];translations.forEach(e=>e.dataset.en=e.textContent);
function updateLanguage(){
 const es=state.lang==='es';document.documentElement.lang=state.lang;translations.forEach(e=>e.textContent=e.dataset[state.lang]);
 $('language').textContent=es?'EN':'ES';$('language').setAttribute('aria-label',es?'Switch to English':'Cambiar idioma');
 document.querySelector('nav').setAttribute('aria-label',es?'Navegación':'Navigation');
 document.querySelector('.console').setAttribute('aria-label',es?'Laboratorio 3D':'3D laboratory');
 document.querySelector('.tools').setAttribute('aria-label',es?'Controles del visor':'Viewport controls');
 document.querySelector('.scene-list').setAttribute('aria-label',es?'Escenas':'Scenes');
 canvas.setAttribute('aria-label',es?'Visor 3D interactivo':'Interactive 3D viewport');
 const words={left:['Orbit left','Orbitar a la izquierda'],right:['Orbit right','Orbitar a la derecha'],up:['Orbit up','Orbitar arriba'],down:['Orbit down','Orbitar abajo']};
 document.querySelectorAll('[data-orbit]').forEach(b=>b.setAttribute('aria-label',words[b.dataset.orbit][+es]));
 $('in').setAttribute('aria-label',es?'Acercar':'Zoom in');$('out').setAttribute('aria-label',es?'Alejar':'Zoom out');updateDetail();
}
$('language').addEventListener('click',()=>{state.lang=state.lang==='en'?'es':'en';updateLanguage()});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),TAU=Math.PI*2;
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(v,k)=>v.map(x=>x*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>scale(v,1/(Math.hypot(...v)||1));
function geometry(){return {faces:[],edges:[],lines:[],triangles:0}}
function tri(g,a,b,c,normals){
 const n=unit(cross(sub(b,a),sub(c,a)));[a,b,c].forEach((p,i)=>g.faces.push(...p,...(normals?normals[i]:n)));
 g.edges.push(...a,...b,...b,...c,...c,...a);g.triangles++;
}
function quad(g,a,b,c,d){tri(g,a,b,c);tri(g,a,c,d)}
function line(g,a,b){g.lines.push(...a,...b)}
function circle(g,r,rotation){
 let prev;for(let i=0;i<=120;i++){const t=i/120*TAU,p=rotation([r*Math.cos(t),r*Math.sin(t),0]);if(prev)line(g,prev,p);prev=p}
}
function core(){
 const g=geometry(),a=[0,1.56,0],b=[0,-1.56,0],count=8,top=[],lower=[];
 for(let i=0;i<count;i++){let t=i/count*TAU;top.push([.79*Math.cos(t),.58,.79*Math.sin(t)]);t+=Math.PI/count;lower.push([.91*Math.cos(t),-.46,.91*Math.sin(t)])}
 for(let i=0;i<count;i++){let j=(i+1)%count;tri(g,a,top[j],top[i]);tri(g,b,lower[i],lower[j]);tri(g,top[i],top[j],lower[i]);tri(g,lower[i],top[j],lower[j])}
 circle(g,1.91,p=>[p[0],p[1]*.38,p[1]*.925]);circle(g,1.72,p=>[p[0]*.62,p[1],p[0]*.78]);circle(g,2.04,p=>[p[0],p[1]*.82,p[1]*-.57]);
 return g;
}
function flux(){
 const g=geometry(),M=144,N=14,points=[],normals=[],f=t=>[(1.04+.38*Math.cos(3*t))*Math.cos(2*t),.5*Math.sin(3*t),(1.04+.38*Math.cos(3*t))*Math.sin(2*t)];
 for(let i=0;i<M;i++){const t=i/M*TAU,p=f(t),tan=unit(sub(f(t+.001),f(t-.001))),n=unit(cross(tan,[0,1,0])),b=unit(cross(tan,n));points[i]=[];normals[i]=[];for(let j=0;j<N;j++){let h=j/N*TAU,normal=add(scale(n,Math.cos(h)),scale(b,Math.sin(h)));normals[i][j]=normal;points[i][j]=add(p,scale(normal,.235))}}
 for(let i=0;i<M;i++)for(let j=0;j<N;j++){const k=(i+1)%M,l=(j+1)%N,p=points,n=normals;tri(g,p[i][j],p[k][j],p[k][l],[n[i][j],n[k][j],n[k][l]]);tri(g,p[i][j],p[k][l],p[i][l],[n[i][j],n[k][l],n[i][l]])}
 circle(g,1.91,p=>[p[0],-1.25,p[1]]);return g;
}
function box(g,x,y,z,w,h,d){
 const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d],A=[x,y+h,z],B=[x+w,y+h,z],C=[x+w,y+h,z+d],E=[x,y+h,z+d];
 quad(g,a,e,c,b);quad(g,A,B,C,E);quad(g,a,b,B,A);quad(g,b,c,C,B);quad(g,c,e,E,C);quad(g,e,a,A,E);
}
function terrain(){
 const g=geometry(),N=11,s=.27;
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 const x=(i-(N-1)/2)*s,z=(j-(N-1)/2)*s,r=Math.hypot(x,z),h=.19+1.26*Math.pow(.5+.5*Math.cos(3.4*r-.95*x+1.2*z),1.7);
 box(g,x-.115,-.97,z-.115,.23,h,.23);
 }
 return g;
}
const objects=[core(),flux(),terrain()];
const grid=geometry();for(let i=-8;i<=8;i++){line(grid,[i*.36,-1.8,-2.9],[i*.36,-1.8,2.9]);line(grid,[-2.9,-1.8,i*.36],[2.9,-1.8,i*.36])}
let gl=null,program,buffers=[],gridBuffer,frame=0,last=0,ready=false;
const vertex=`attribute vec3 aPos;attribute vec3 aNormal;
uniform vec2 uRot;uniform float uDistance,uAspect;varying vec3 vNormal;varying vec3 vPos;
vec3 rotate(vec3 p){float c=cos(uRot.x),s=sin(uRot.x);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(uRot.y);s=sin(uRot.y);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
void main(){vec3 p=rotate(aPos);vNormal=rotate(aNormal);vPos=p;float d=uDistance-p.z;gl_Position=vec4(p.x*2.05/uAspect,p.y*2.05,1.005*d-.401,d);}`;
const fragment=`precision mediump float;uniform float uLine,uBrightness;varying vec3 vNormal,vPos;
void main(){if(uLine>.5){gl_FragColor=vec4(vec3(uBrightness),1.0);return;}
vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;vec3 light=normalize(vec3(-.45,.75,1.0));float diffuse=max(dot(n,light),0.0);float rim=pow(1.0-abs(n.z),2.0);float shine=pow(max(dot(reflect(-light,n),vec3(0.0,0.0,1.0)),0.0),24.0);
float col=.16+.54*diffuse+.19*rim+.24*shine;gl_FragColor=vec4(vec3(col),1.0);}`;
function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function setup(){
 gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:false});if(!gl)throw Error('No WebGL');
 const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Program failed');
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 function upload(arr){const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return buffer}
 buffers=objects.map(g=>({faces:upload(g.faces),edges:upload(g.edges),lines:upload(g.lines),n:g.faces.length/6,e:g.edges.length/3,l:g.lines.length/3}));
 gridBuffer=upload(grid.lines);ready=true;stage.classList.add('webgl-ready');$('engine').textContent='WEBGL / LIVE';$('fallback-note').hidden=true;setControls();schedule();
}
function setControls(){document.querySelectorAll('.tools button').forEach(b=>b.disabled=!ready);$('spin').disabled=!ready||reduced.matches;canvas.tabIndex=ready?0:-1;}
function fallback(){ready=false;stage.classList.remove('webgl-ready');$('engine').textContent='CSS / STATIC';$('fallback-note').hidden=false;state.spin=false;$('spin').setAttribute('aria-pressed','false');setControls();updateDetail()}
function draw(){
 const w=Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2))),h=Math.max(1,Math.round(canvas.clientHeight*Math.min(devicePixelRatio||1,2)));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
 const pos=gl.getAttribLocation(program,'aPos'),normal=gl.getAttribLocation(program,'aNormal');
 function u(key,val){gl.uniform1f(gl.getUniformLocation(program,key),val)}
 gl.uniform2f(gl.getUniformLocation(program,'uRot'),state.az,state.el);u('uDistance',6.1/state.zoom*Math.max(1,1/(w/h)));u('uAspect',w/h);
 function lines(buffer,count,value){if(!count)return;u('uLine',1);u('uBrightness',value);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,12,0);gl.disableVertexAttribArray(normal);gl.vertexAttrib3f(normal,0,0,1);gl.drawArrays(gl.LINES,0,count)}
 const b=buffers[state.scene];lines(gridBuffer,grid.lines.length/3,.20);
 if(!state.wire){u('uLine',0);gl.bindBuffer(gl.ARRAY_BUFFER,b.faces);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(normal);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,b.n)}
 if(state.wire||state.scene===0)lines(b.edges,b.e,state.wire?.76:.36);lines(b.lines,b.l,.62);
 $('view-info').textContent='AZ '+Math.round(state.az*180/Math.PI)+'° · EL '+Math.round(state.el*180/Math.PI)+'° · '+Math.round(state.zoom*100)+'%';
}
function schedule(){if(!ready||frame)return;frame=requestAnimationFrame(t=>{frame=0;if(!ready)return;if(state.spin&&!reduced.matches&&!document.hidden){state.az+=Math.min(t-(last||t),50)*.00035;state.az=(state.az+TAU)%TAU;}last=t;draw();if(state.spin&&!document.hidden&&!reduced.matches)schedule()})}
function updateDetail(){const s=scenes[state.scene],i=+(state.lang==='es');$('scene-code').textContent='0'+(state.scene+1)+' / 03';$('detail-code').textContent=(i?'ESCENA ':'SCENE ')+'0'+(state.scene+1)+' / '+s.title[i];$('scene-title').textContent=s.name;$('scene-description').textContent=s.desc[i];$('mesh').textContent=s.type[i];$('triangles').textContent=String(objects[state.scene].triangles);document.querySelector('.fallback').dataset.scene=state.scene;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===state.scene)))}
function reset(){state.az=.35;state.el=.27;state.zoom=1;schedule()}
function orbit(dx,dy){state.az=(state.az+dx)%(TAU);state.el=clamp(state.el+dy,-1.25,1.25);schedule()}
function zoom(f){state.zoom=clamp(state.zoom*f,.65,1.7);schedule()}
buttons.forEach((b,i)=>b.addEventListener('click',()=>{state.scene=i;reset();updateDetail()}));
document.querySelectorAll('[data-orbit]').forEach(b=>b.addEventListener('click',()=>{const d=b.dataset.orbit;orbit(d==='left'?-.18:d==='right'?.18:0,d==='up'?-.18:d==='down'?.18:0)}));
$('in').addEventListener('click',()=>zoom(1.13));$('out').addEventListener('click',()=>zoom(1/1.13));$('reset').addEventListener('click',reset);
$('wire').addEventListener('click',()=>{state.wire=!state.wire;$('wire').setAttribute('aria-pressed',String(state.wire));schedule()});
$('spin').addEventListener('click',()=>{state.spin=!state.spin;last=0;$('spin').setAttribute('aria-pressed',String(state.spin));schedule()});
canvas.addEventListener('keydown',e=>{const actions={ArrowLeft:()=>orbit(-.12,0),ArrowRight:()=>orbit(.12,0),ArrowUp:()=>orbit(0,-.12),ArrowDown:()=>orbit(0,.12),'+':()=>zoom(1.12),'=':()=>zoom(1.12),'-':()=>zoom(1/1.12),r:reset,R:reset};if(actions[e.key]){e.preventDefault();actions[e.key]()}});
canvas.addEventListener('wheel',e=>{if(ready){e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))}},{passive:false});
const pointers=new Map();
canvas.addEventListener('pointerdown',e=>{if(!ready)return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=pointers.get(e.pointerId),next=[e.clientX,e.clientY];if(pointers.size===1)orbit((next[0]-old[0])*.008,(next[1]-old[1])*.008);else if(pointers.size===2){const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];const before=Math.hypot(...sub(old,other)),after=Math.hypot(...sub(next,other));if(before>4)zoom(after/before)}pointers.set(e.pointerId,next)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>pointers.delete(e.pointerId));
reduced.addEventListener('change',()=>{if(reduced.matches){state.spin=false;$('spin').setAttribute('aria-pressed','false')}setControls();schedule()});
document.addEventListener('visibilitychange',()=>{last=0;schedule()});
if('ResizeObserver' in window)new ResizeObserver(schedule).observe(stage);else window.addEventListener('resize',schedule);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});canvas.addEventListener('webglcontextrestored',()=>{try{setup()}catch{fallback()}});
updateLanguage();try{setup()}catch{fallback()}
})();

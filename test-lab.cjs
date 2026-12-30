const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/lab.js','utf8'),html=fs.readFileSync(__dirname+'/lab.html','utf8');
function run({noGL=false,reduced=false}={}){
 let queue=[],draws=[],arrays=[],time=100,context=null;
 const make=(dataset={})=>({dataset,textContent:'',hidden:false,attrs:{},events:{},classList:{set:new Set(),add(v){this.set.add(v)},remove(v){this.set.delete(v)}},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.events[k]=v},fire(k,e={}){this.events[k]?.({preventDefault(){},...e})}});
 let ids={};for(const x of html.matchAll(/id="([^"]+)"/g))ids[x[1]]=make();
 const stage=make(),fallback=make(),nav=make(),panel=make(),tools=make(),list=make(),buttons=[make({scene:'0'}),make({scene:'1'}),make({scene:'2'})],orbit=['left','right','up','down'].map(s=>make({orbit:s})),control=[...orbit,...['in','out','reset','wire','spin'].map(s=>ids[s])];
 const gl={VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,ARRAY_BUFFER:5,STATIC_DRAW:6,FLOAT:7,DEPTH_TEST:8,LEQUAL:9,TRIANGLES:10,LINES:11,COLOR_BUFFER_BIT:16,DEPTH_BUFFER_BIT:32,
 createShader(){return {}},shaderSource(s,src){assert.ok(src.includes('void main'))},compileShader(){},getShaderParameter(){return true},createProgram(){return {}},attachShader(){},linkProgram(){},deleteShader(){},getProgramParameter(){return true},useProgram(){},enable(){},depthFunc(){},clearColor(){},createBuffer(){return {}},bindBuffer(){},bufferData(_,array){assert.ok([...array].every(Number.isFinite));arrays.push(array.length)},viewport(){},clear(){},getAttribLocation(){return 0},getUniformLocation(_,k){return k},uniform1f(_,v){assert.ok(Number.isFinite(v))},uniform2f(_,a,b){assert.ok(Number.isFinite(a)&&Number.isFinite(b))},enableVertexAttribArray(){},vertexAttribPointer(){},disableVertexAttribArray(){},vertexAttrib3f(){},drawArrays(mode,_,n){draws.push([mode,n])}};
 Object.assign(ids.scene,{parentElement:stage,clientWidth:780,clientHeight:480,getContext(){return noGL?null:gl},setPointerCapture(){}});
 const elements={nav,'.console':panel,'.tools':tools,'.scene-list':list,'.fallback':fallback};
 const doc=make();doc.documentElement=make();doc.getElementById=id=>ids[id];doc.querySelector=x=>elements[x];doc.querySelectorAll=x=>x==='.scene-btn'?buttons:x==='[data-orbit]'?orbit:x==='.tools button'?control:[];
 const mq=make();mq.matches=reduced;const win={addEventListener(){}};
 context={document:doc,window:win,matchMedia:()=>mq,requestAnimationFrame(fn){queue.push(fn);return queue.length},devicePixelRatio:2,ResizeObserver:class{observe(){}},console};vm.runInNewContext(source,context);
 function tick(){const q=queue;queue=[];q.forEach(fn=>fn(time+=16))}
 tick();
 return {ids,stage,fallback,buttons,orbit,control,draws,arrays,doc,mq,tick};
}
const a=run();assert.equal(a.ids.engine.textContent,'WEBGL / LIVE');assert.ok(a.stage.classList.set.has('webgl-ready'));assert.ok(a.draws.some(x=>x[0]===10&&x[1]===96));assert.equal(a.ids.triangles.textContent,'32');
assert.equal(a.ids['view-info'].textContent,'AZ 20° · EL 15° · 100%');
a.orbit[1].fire('click');a.tick();assert.notEqual(a.ids['view-info'].textContent,'AZ 20° · EL 15° · 100%');
a.ids.in.fire('click');a.tick();assert.match(a.ids['view-info'].textContent,/113%/);
a.ids.reset.fire('click');a.tick();assert.match(a.ids['view-info'].textContent,/100%/);
a.buttons[1].fire('click');a.tick();assert.equal(a.ids.triangles.textContent,'4032');assert.equal(a.buttons[1].attrs['aria-pressed'],'true');
a.buttons[2].fire('click');a.tick();assert.equal(a.ids.triangles.textContent,'1452');assert.equal(a.ids['scene-title'].textContent,'Terrain');
a.ids.wire.fire('click');a.draws.length=0;a.tick();assert.ok(a.draws.every(x=>x[0]===11));assert.equal(a.ids.wire.attrs['aria-pressed'],'true');
a.ids.scene.fire('keydown',{key:'ArrowLeft'});a.tick();assert.notEqual(a.ids['view-info'].textContent,'AZ 20° · EL 15° · 100%');
a.ids.scene.fire('pointerdown',{pointerId:1,clientX:100,clientY:100});a.ids.scene.fire('pointermove',{pointerId:1,clientX:120,clientY:110});a.tick();const before=a.ids['view-info'].textContent;a.ids.scene.fire('pointerdown',{pointerId:2,clientX:200,clientY:100});a.ids.scene.fire('pointermove',{pointerId:2,clientX:230,clientY:100});a.tick();assert.notEqual(a.ids['view-info'].textContent,before);
a.ids.scene.fire('pointerup',{pointerId:1});a.ids.scene.fire('pointerup',{pointerId:2});a.ids.scene.fire('keydown',{key:'R'});a.tick();assert.equal(a.ids['view-info'].textContent,'AZ 20° · EL 15° · 100%');
a.ids.language.fire('click');assert.equal(a.doc.documentElement.lang,'es');assert.match(a.ids['scene-description'].textContent,/paisaje/);a.ids.language.fire('click');assert.equal(a.doc.documentElement.lang,'en');
a.ids.spin.fire('click');a.tick();a.tick();assert.equal(a.ids.spin.attrs['aria-pressed'],'true');a.mq.matches=true;a.mq.fire('change');assert.equal(a.ids.spin.attrs['aria-pressed'],'false');assert.ok(a.ids.spin.disabled);
a.ids.scene.fire('webglcontextlost');assert.equal(a.ids.engine.textContent,'CSS / STATIC');assert.ok(a.control.every(b=>b.disabled));a.ids.scene.fire('webglcontextrestored');a.tick();assert.equal(a.ids.engine.textContent,'WEBGL / LIVE');
const b=run({noGL:true});assert.equal(b.ids.engine.textContent,'CSS / STATIC');assert.ok(!b.ids['fallback-note'].hidden);assert.ok(b.control.every(x=>x.disabled));b.buttons[1].fire('click');assert.equal(b.fallback.dataset.scene,1);
const c=run({reduced:true});assert.ok(c.ids.spin.disabled);assert.ok(!c.ids.in.disabled);
console.log('PASS: geometry (32 / 4032 / 1452 triangles), finite buffers, draws, scenes, orbit, zoom, reset, wireframe, keyboard, pointer/pinch, language, motion preference, context loss/restore and fallback (mock GL/DOM).');

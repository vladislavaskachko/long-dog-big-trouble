import './style.css';
const notify = new Set();
class CanvasShim {
  constructor(w,h,opt={}) { this.width=w; this.height=h; this.pixelRatio=opt.pixelRatio||1; this.el=document.createElement('canvas'); this.el.width=w*this.pixelRatio; this.el.height=h*this.pixelRatio; this.ctx=this.el.getContext('2d'); this.ctx.scale(this.pixelRatio,this.pixelRatio); this.ctx.imageSmoothingEnabled=false; this.fillStyle='#000'; }
  get fillStyle(){return this.ctx.fillStyle} set fillStyle(v){this.ctx.fillStyle=v}
  get font(){return this.ctx.font} set font(v){this.ctx.font=v}
  get textAlign(){return this.ctx.textAlign} set textAlign(v){this.ctx.textAlign=v}
  fillRect(...a){this.ctx.fillRect(...a)} fillText(...a){this.ctx.fillText(...a)} save(){this.ctx.save()} restore(){this.ctx.restore()} scale(...a){this.ctx.scale(...a)} translate(...a){this.ctx.translate(...a)}
  reset(){this.ctx.setTransform(this.pixelRatio,0,0,this.pixelRatio,0,0);this.ctx.clearRect(0,0,this.width,this.height);this.ctx.imageSmoothingEnabled=false}
  drawImage(img,...a){const source=img instanceof CanvasShim?img.el:(img?._canvas||img);if(img?._canvas && a.length===2)this.ctx.drawImage(source,a[0],a[1],img.width,img.height);else this.ctx.drawImage(source,...a)}
  toBitmap(){return {_canvas:this.el,width:this.width,height:this.height}}
  update(){for(const f of notify)f()}
}
class Sig { constructor(v,key){this._v=v;this.key=key; if(key){try{const x=localStorage.getItem(key);if(x!==null)this._v=JSON.parse(x)}catch{}}} get value(){return this._v} set value(v){this._v=v;if(this.key)try{localStorage.setItem(this.key,JSON.stringify(v))}catch{};refresh()} stored(k){this.key=k;try{const x=localStorage.getItem(k);if(x!==null)this._v=JSON.parse(x)}catch{};return this} }
const el=(tag,children=[])=>({tag,children:Array.isArray(children)?children:[children],styles:{},classes:{},click:null,touch:null,name:'',value:null});
const box=(...c)=>el('div',c.flat());
const text=(v)=>{const n=el('span');n.value=v;return n};
const image=(v)=>{const n=el('img');n.value=v;return n};
const button=(...c)=>el('button',c.flat());
for(const n of [box,text,image,button]){n}
function addMethods(n){n.style=(s)=>{n.styles={...n.styles,...s};return n};n.class=(s)=>{n.classes=s;return n};n.named=(s)=>{n.name=s;return n};n.onClick=(f)=>{n.click=f;return n};n.onTouchStart=(f)=>{n.touch=f;return n};return n}
const wrap=(n)=>addMethods(n);
globalThis.Canvas=CanvasShim; globalThis.UIBox=(...c)=>wrap(box(...c)); globalThis.UIText=(v)=>wrap(text(v)); globalThis.UIImage=(v)=>wrap(image(v)); globalThis.UIButton=(...c)=>wrap(button(...c)); globalThis.UIColumn=(...c)=>wrap(box(...c)).style({display:'flex',flexDirection:'column'}); globalThis.UIRow=(...c)=>wrap(box(...c)).style({display:'flex',flexDirection:'row'}); globalThis.UIScreen=(...c)=>wrap(box(...c)).style({position:'relative',width:'100vw',height:'100dvh',overflow:'hidden'}); globalThis.UISpacer=()=>wrap(box()).style({flexGrow:1});
globalThis.signal=(v)=>new Sig(v); globalThis.effect=(f)=>{f();setInterval(f,100)}; globalThis.computed=(f)=>({get value(){return f()}}); globalThis.theme=(x)=>x; globalThis.font=(x)=>'system-ui'; globalThis.app={setOrientation:()=>{}}; globalThis.Router={init:(tree)=>{rootTree=tree;mount(tree)}};
globalThis.toast=(message)=>{let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=message;t.classList.add('show');clearTimeout(t._timer);t._timer=setTimeout(()=>t.classList.remove('show'),2200)};
globalThis.device={get width(){return window.innerWidth},get height(){return window.innerHeight},addEventListener:(...a)=>window.addEventListener(...a)};
let rootTree=null, rootEl=null; const domMap=new WeakMap();
const cssMap={bgColor:'backgroundColor',borderRadius:'borderRadius',flexGrow:'flexGrow',flexShrink:'flexShrink',alignItems:'alignItems',justifyContent:'justifyContent',alignSelf:'alignSelf',flexDirection:'flexDirection',flexWrap:'flexWrap',textAlign:'textAlign',fontSize:'fontSize',fontWeight:'fontWeight',color:'color',opacity:'opacity',width:'width',height:'height',position:'position',left:'left',right:'right',top:'top',bottom:'bottom',gap:'gap',border:'border',transform:'transform',display:'display',zIndex:'zIndex'};
function pxVal(k,v){if(typeof v==='number'){if(['px','py','p','mt','mb','ml','mr','gap','fontSize','width','height','left','right','top','bottom','borderRadius'].includes(k))return v+'px';}return v}
function apply(n,d){if(!n||!d)return;let s={...n.styles};for(const k in s){let v=s[k];if(typeof v==='function')try{v=v()}catch{continue} if(k.startsWith('$'))continue;const prop=cssMap[k]||({px:null,py:null,p:null,mt:'marginTop',mb:'marginBottom',ml:'marginLeft',mr:'marginRight'}[k]);if(k==='px'){d.style.paddingLeft=pxVal(k,v);d.style.paddingRight=pxVal(k,v)}else if(k==='py'){d.style.paddingTop=pxVal(k,v);d.style.paddingBottom=pxVal(k,v)}else if(k==='p')d.style.padding=pxVal(k,v);else if(prop)d.style[prop]=pxVal(k,v);}
 for(const [cl,fn] of Object.entries(n.classes||{})){let yes=false;try{yes=!!fn()}catch{};d.classList.toggle(cl,yes)}
 if(n.tag==='span'){let v=n.value;try{v=typeof v==='function'?v():v}catch{};if(d.textContent!==String(v??''))d.textContent=String(v??'')}
 if(n.tag==='img'){let v=n.value;if(v instanceof CanvasShim){if(d.width!==v.width*2||d.height!==v.height*2){d.width=v.width*2;d.height=v.height*2}const ctx=d.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,d.width,d.height);ctx.drawImage(v.el,0,0,d.width,d.height)}else if(v?._canvas){if(d.width!==v.width*2||d.height!==v.height*2){d.width=v.width*2;d.height=v.height*2}const ctx=d.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,d.width,d.height);ctx.drawImage(v._canvas,0,0,d.width,d.height)}else if(v&&d.src!==v)d.src=v}
}
function mountNode(n){if(n==null)return document.createTextNode('');if(typeof n!=='object'||!n.tag)return document.createTextNode(String(n));const d=document.createElement(n.tag);if(n.tag==='button'){d.type='button';d.addEventListener('click',()=>n.click?.())}if(n.touch){d.addEventListener('pointerdown',e=>{e.preventDefault();const ev={clientX:e.clientX,clientY:e.clientY,track:(cfg)=>{d.setPointerCapture(e.pointerId);const move=p=>cfg.onMove?.(p);const end=p=>{d.removeEventListener('pointermove',move);d.removeEventListener('pointerup',end);d.removeEventListener('pointercancel',end);cfg.onEnd?.(p)};d.addEventListener('pointermove',move);d.addEventListener('pointerup',end);d.addEventListener('pointercancel',end)}};n.touch(ev)})}domMap.set(n,d);n.children.forEach(c=>d.appendChild(mountNode(c)));apply(n,d);notify.add(()=>apply(n,d));return d}
function mount(tree){const host=document.getElementById('app');host.replaceChildren();rootEl=mountNode(tree);host.appendChild(rootEl)}
function refresh(){for(const f of notify)f()}
window.addEventListener('resize',refresh);window.addEventListener('orientationchange',()=>setTimeout(refresh,200));
await import('../compiled/main.js');

if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

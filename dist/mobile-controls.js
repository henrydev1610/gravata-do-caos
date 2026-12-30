export function visibleControls(rect,viewport){
 const left=Math.max(rect.left,viewport.left),right=Math.min(rect.right,viewport.right);
 const top=Math.max(rect.top,viewport.top),bottom=Math.min(rect.bottom,viewport.bottom);
 if(bottom<=top||right<=left)return null;
 return {y:top-rect.top+(bottom-top)*.54,left:left-rect.left,right:rect.right-right};
}
if(typeof window!=='undefined'){
 const stage=document.getElementById('stage'),slide=document.getElementById('slide'),jump=document.getElementById('jump');
 const controls=slide?.closest('.touch-controls');
 if(stage&&slide&&jump&&controls){
  const home=controls.parentNode,next=controls.nextSibling;
  const items=[controls,slide,jump],initial=items.map(el=>el.getAttribute('style'));
  const hud=document.getElementById('hud'),pause=document.getElementById('pause-screen'),end=document.getElementById('end-screen'),rotate=document.getElementById('rotate-overlay');
  const query=window.matchMedia('(orientation: landscape) and (max-height: 650px) and (max-width: 1250px), (orientation: landscape) and (pointer: coarse)');
  let mounted=false,pending=false;
  function apply(el,styles){for(const [key,value] of Object.entries(styles))el.style.setProperty(key,value,'important')}
  function sync(){
   pending=false;
   if(!query.matches){
    if(mounted){
     home.insertBefore(controls,next);items.forEach((el,i)=>initial[i]===null?el.removeAttribute('style'):el.setAttribute('style',initial[i]));mounted=false;
    }
    return;
   }
   if(!mounted){stage.appendChild(controls);mounted=true;}
   const r=stage.getBoundingClientRect(),v=window.visualViewport;
   const top=v?.offsetTop??0,left=v?.offsetLeft??0;
   const pos=visibleControls(r,{top,left,bottom:top+(v?.height??window.innerHeight),right:left+(v?.width??window.innerWidth)});
   const playing=document.body.classList.contains('immersive')&&!hud?.hidden&&pause?.hidden!==false&&end?.hidden!==false&&rotate?.hidden!==false;
   apply(controls,{position:'absolute',inset:'0',width:'100%',height:'100%',display:playing&&pos?'block':'none','z-index':'15','pointer-events':'none',margin:'0',padding:'0',visibility:'visible'});
   if(!pos)return;
   for(const button of [slide,jump]){
    apply(button,{
     position:'absolute',top:pos.y+'px',bottom:'auto',transform:'translateY(-50%)',
     margin:'0',width:'clamp(60px,19vh,76px)',height:'clamp(60px,19vh,76px)',
     'min-width':'0','min-height':'0','max-width':'none','max-height':'none',
     visibility:playing?'visible':'hidden','pointer-events':playing?'auto':'none','touch-action':'none',
     'border-radius':'16px','font-size':'clamp(22px,7vh,30px)'
    });
   }
   apply(slide,{left:'calc('+Math.max(0,pos.left)+'px + max(10px, env(safe-area-inset-left, 0px)))',right:'auto'});
   apply(jump,{right:'calc('+Math.max(0,pos.right)+'px + max(10px, env(safe-area-inset-right, 0px)))',left:'auto'});
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(sync)}}
  const observer=new MutationObserver(schedule);
  for(const el of [document.body,hud,pause,end,rotate])if(el)observer.observe(el,{attributes:true,attributeFilter:['hidden','class']});
  if(typeof ResizeObserver==='function')new ResizeObserver(schedule).observe(stage);
  window.addEventListener('resize',schedule);window.addEventListener('orientationchange',schedule);
  window.visualViewport?.addEventListener('resize',schedule);window.visualViewport?.addEventListener('scroll',schedule);
  if(query.addEventListener)query.addEventListener('change',schedule);else query.addListener?.(schedule);
  schedule();
 }
}

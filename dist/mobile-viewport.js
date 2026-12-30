export const MOBILE_LANDSCAPE='(orientation: landscape) and (max-height: 600px) and (max-width: 1100px) and (min-aspect-ratio: 3/2), (orientation: landscape) and (max-height: 600px) and (pointer: coarse) and (min-aspect-ratio: 3/2)';
export function computeViewport(cssWidth,cssHeight,active){
 if(!active||!Number.isFinite(cssWidth)||!Number.isFinite(cssHeight)||cssWidth<=0||cssHeight<=0)return{width:1280,height:720};
 const ratio=cssWidth/cssHeight;
 if(ratio<1.45)return{width:1280,height:720};
 const height=Math.max(620,Math.min(720,Math.round(1280/ratio)));
 return{width:Math.round(height*ratio),height};
}

// My Heart post-capture enhancement adapter. No external image upload.
(function () {
  "use strict";
  const defaults = Object.freeze({soft:0,look:.45,vignette:.4,smooth:.7,wrinkle:.7,spot:1,bright:.24});
  function waitReady(ms) {
    let timer;
    return Promise.race([
      Promise.resolve(window.__segReady).then(Boolean,()=>false),
      new Promise(resolve=>{timer=setTimeout(()=>resolve(false),ms);})
    ]).finally(()=>clearTimeout(timer));
  }
  function canvas(w,h) {
    const c=document.createElement("canvas"); c.width=w; c.height=h; return c;
  }
  function ctx(c) {const x=c.getContext("2d",{willReadFrequently:true});if(!x)throw Error("Canvas unavailable");return x;}
  // Crop in sensor-pixel space, not the 1100px preview. Never upscale camera input.
  function captureCrop(video,aspect,mirror) {
    const vw=video.videoWidth,vh=video.videoHeight;
    if(!vw||!vh||!Number.isFinite(aspect)||aspect<=0)throw Error("Invalid capture");
    const w=Math.max(1,Math.min(vw,Math.round(vh*aspect)));
    const h=Math.max(1,Math.min(vh,Math.round(vw/aspect)));
    const c=canvas(w,h),x=ctx(c);
    if(mirror){x.translate(w,0);x.scale(-1,1);}
    x.drawImage(video,(vw-w)/2,(vh-h)/2,w,h,0,0,w,h);
    return c;
  }
  function rotate180(source) {
    const output=canvas(source.width,source.height),x=ctx(output);
    x.setTransform(-1,0,0,-1,source.width,source.height);
    x.drawImage(source,0,0);
    x.resetTransform();
    return output;
  }
  // Eye midpoint to chin gives the down direction regardless of front-camera mirroring.
  function faceDirection(face) {
    const [left,right,chin]=[face[33],face[263],face[152]];
    const dx=chin[0]-(left[0]+right[0])/2,dy=chin[1]-(left[1]+right[1])/2;
    return dy/(Math.hypot(dx,dy)||1);
  }
  function detectPhoto(analysis,autoOrient) {
    const faces=window.HeartFace.detect(analysis);
    if(!autoOrient||faces.some(face=>faceDirection(face)>=-.5))return {faces,rotationDegrees:0};

    // An inverted face can go entirely undetected until the image is upright.
    const rotated=rotate180(analysis);
    try{
      const upright=window.HeartFace.detect(rotated);
      if(upright.length>0&&upright.length>=faces.length&&upright.every(face=>faceDirection(face)>.5)){
        return {faces:upright,rotationDegrees:180};
      }
      return {faces,rotationDegrees:0};
    }finally{rotated.width=rotated.height=0;}
  }
  // The existing film implementation runs at a bounded analysis resolution.
  // Transfer the signed RGB correction to native resolution rather than
  // replacing the native image with the low-resolution result.
  function transfer(source,before,after) {
    const w=source.width,h=source.height,aw=before.width,ah=before.height;
    const a=ctx(before).getImageData(0,0,aw,ah).data;
    const b=ctx(after).getImageData(0,0,aw,ah).data;
    const delta=new Float32Array(aw*ah*3);
    for(let i=0,j=0;i<a.length;i+=4,j+=3)for(let k=0;k<3;k++)delta[j+k]=b[i+k]-a[i+k];
    const output=canvas(w,h),out=ctx(output);out.drawImage(source,0,0);
    const xmap=Array.from({length:w},(_,x)=>{const t=Math.max(0,Math.min(aw-1,(x+.5)*aw/w-.5)),i=Math.floor(t);return [i,Math.min(aw-1,i+1),t-i];});
    for(let top=0;top<h;top+=64){
      const rows=Math.min(64,h-top),im=out.getImageData(0,top,w,rows),d=im.data;
      for(let y=0;y<rows;y++){
        const sy=Math.max(0,Math.min(ah-1,(top+y+.5)*ah/h-.5)),y0=Math.floor(sy),y1=Math.min(ah-1,y0+1),ty=sy-y0;
        for(let x=0;x<w;x++){
          const [x0,x1,tx]=xmap[x],i=(y*w+x)*4,p=(y0*aw+x0)*3,q=(y0*aw+x1)*3,r=(y1*aw+x0)*3,s=(y1*aw+x1)*3;
          for(let k=0;k<3;k++){
            const v0=delta[p+k]+(delta[q+k]-delta[p+k])*tx,v1=delta[r+k]+(delta[s+k]-delta[r+k])*tx;
            d[i+k]+=v0+(v1-v0)*ty;
          }
        }
      }
      out.putImageData(im,0,top);
    }
    return output;
  }
  function applyFilm(source,aw,ah,film,faces) {
    const before=canvas(aw,ah),after=canvas(aw,ah);
    ctx(before).drawImage(source,0,0,aw,ah);ctx(after).drawImage(before,0,0);
    let result;
    try {
      window.__film(after,film,faces);
      result=aw===source.width&&ah===source.height?after:transfer(source,before,after);
      return result;
    } finally {
      before.width=before.height=0;
      if(result!==after)after.width=after.height=0;
    }
  }

  async function enhance(source,options={}) {
    const start=performance.now(),w=source.width,h=source.height;
    if(!w||!h)throw Error("Empty photo");
    const variant=options.variant??"combined";
    const max=Math.max(1,Math.min(1600,options.analysisMax??1100));
    const scale=Math.min(1,max/Math.max(w,h)),aw=Math.max(1,Math.round(w*scale)),ah=Math.max(1,Math.round(h*scale));
    const film={...defaults,...options.film},color={...film,wrinkle:0,smooth:0,spot:0,bright:0},skin={...film,wrinkle:0,smooth:.3,...options.skinFilm};
    let working=source,result=source,rotationDegrees=0,ready=false,faces=[],mode="original",retouchedFaces=0,inferenceMs=0,error=null,fallbackReason=null;
    try {
      if(variant!=="color"){
        ready=await waitReady(options.readyTimeoutMs??3500);
        if(ready){
          const analysis=canvas(aw,ah);
          try{
            ctx(analysis).drawImage(source,0,0,aw,ah);
            const detected=detectPhoto(analysis,options.autoOrient);
            if(detected.rotationDegrees){
              working=rotate180(source);
              result=working;
              rotationDegrees=detected.rotationDegrees;
            }
            faces=detected.faces;
          }catch(e){error=String(e);}
          finally{analysis.width=analysis.height=0;}
        }
      }
      let learned,modelFailed=false;
      if((variant==="combined"||variant==="learned")&&faces.length){
        const strength=Math.min(1,Math.max(0,options.skinStrength??.65));
        if(strength>0){
          const timeoutMs=options.skinTimeoutMs??9000;
          let timer;
          try{
            const nativeFaces=faces.map(face=>face.map(([x,y])=>[x*w/aw,y*h/ah]));
            const startSkin=performance.now();
            const {retouch,segment}=await Promise.race([
              import("./learned-retouch.mjs"),
              new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Skin adapter load timed out")),timeoutMs);})
            ]);
            learned=await retouch(working,nativeFaces,{strength,timeoutMs:Math.max(1,timeoutMs-(performance.now()-startSkin))});
            if(!learned.retouchedFaces)fallbackReason="No eligible face-skin region";
            try{skin.seg=await segment(learned.canvas);}catch(e){}
          }catch(e){modelFailed=true;error=String(e);fallbackReason="Skin model unavailable";}
          finally{clearTimeout(timer);}
        }
      }
      if(variant==="learned"){
        if(learned?.retouchedFaces){result=learned.canvas;mode="learned-only";}
      }else if(learned?.retouchedFaces){
        try{result=applyFilm(learned.canvas,aw,ah,skin,faces);}
        finally{learned.canvas.width=learned.canvas.height=0;}
        mode="learned+color";
      }else{
        const legacy=faces.length&&(variant==="legacy"||(variant==="combined"&&modelFailed));
        result=applyFilm(working,aw,ah,legacy?film:color,faces);
        mode=legacy?"landmark-retouch":"color-only";
      }
      retouchedFaces=learned?.retouchedFaces??0;
      inferenceMs=learned?.inferenceMs??0;
      if(variant!=="color"&&!ready)fallbackReason="Face landmarks unavailable";
    }catch(e){error=String(e);result=working;mode="original";}
    finally{if(working!==source&&working!==result)working.width=working.height=0;}
    return {canvas:result,width:w,height:h,rotationDegrees,faceModelReady:ready,faces:faces.length,mode,
      learnedRetouch:retouchedFaces>0,retouchedFaces,inferenceMs,fallbackReason,error,elapsedMs:Math.round(performance.now()-start)};
  }
  function encode(c,quality=.98) {return new Promise((resolve,reject)=>{c.toBlob(b=>b?resolve(b):reject(Error("JPEG encoding failed")),"image/jpeg",quality);});}
  window.HeartEnhancement=Object.freeze({captureCrop,enhance,encode});
})();

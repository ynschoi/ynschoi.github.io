// My Heart post-capture enhancement adapter. No external image upload.
(function () {
  "use strict";
  const defaults = Object.freeze({soft:0,look:.45,vignette:.4,smooth:.7,wrinkle:.7});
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
  async function enhance(source,options={}) {
    const start=performance.now(),w=source.width,h=source.height;
    if(!w||!h)throw Error("Empty photo");
    const timeout=options.readyTimeoutMs??3500,ready=await waitReady(timeout);
    const max=Math.max(1,Math.min(1600,options.analysisMax??1100));
    const scale=Math.min(1,max/Math.max(w,h)),aw=Math.max(1,Math.round(w*scale)),ah=Math.max(1,Math.round(h*scale));
    const before=canvas(aw,ah),after=canvas(aw,ah);
    ctx(before).drawImage(source,0,0,aw,ah);ctx(after).drawImage(before,0,0);
    let result=source,faces=0,mode="original",error=null;
    try {
      if(typeof window.__film!=="function")throw Error("Legacy film unavailable");
      window.__filmFaces=0;
      window.__film(after,{...defaults,...options.film,...(!ready?{wrinkle:0,smooth:0}:{})});
      faces=Number(window.__filmFaces)||0;
      result=(aw===w&&ah===h)?after:transfer(source,before,after);
      mode=faces?"landmark-retouch":"color-only";
    } catch(e){error=String(e);result=source;mode="original";}
    return {canvas:result,width:w,height:h,faceModelReady:ready,faces,mode,learnedRetouch:false,error,elapsedMs:Math.round(performance.now()-start)};
  }
  function encode(c,quality=.98) {return new Promise((resolve,reject)=>{c.toBlob(b=>b?resolve(b):reject(Error("JPEG encoding failed")),"image/jpeg",quality);});}
  window.HeartEnhancement=Object.freeze({captureCrop,enhance,encode});
})();

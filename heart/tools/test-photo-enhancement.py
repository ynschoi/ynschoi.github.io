"""Chromium smoke test with the public scikit-image NASA astronaut fixture."""
import argparse
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

DRIVE = """async () => {
  const source = document.querySelector('[data-variant=original] canvas');
  const large = document.createElement('canvas');
  large.width = large.height = 2048;
  large.getContext('2d').drawImage(source,0,0,2048,2048);
  const combined = await HeartEnhancement.enhance(large);
  const encoded = await createImageBitmap(await HeartEnhancement.encode(combined.canvas));
  const size = [encoded.width,encoded.height];
  encoded.close();
  const blank = document.createElement('canvas');
  blank.width = 2048; blank.height = 1024;
  const bctx = blank.getContext('2d');
  bctx.fillStyle = '#d69374'; bctx.fillRect(0,0,2048,1024);
  const noFace = await HeartEnhancement.enhance(blank,{autoOrient:true});
  bctx.drawImage(source,90,0,300,300,0,0,1024,1024);
  bctx.drawImage(source,90,0,300,300,1024,0,1024,1024);
  const group = await HeartEnhancement.enhance(blank,{autoOrient:true});
  const inverted = document.createElement('canvas');
  inverted.width = source.width; inverted.height = source.height;
  const ictx = inverted.getContext('2d');
  ictx.setTransform(-1,0,0,-1,source.width,source.height);
  ictx.drawImage(source,0,0);
  const corrected = await HeartEnhancement.enhance(inverted,{autoOrient:true});
  const upright = document.querySelector('[data-variant=combined] canvas');
  const samePixels = corrected.canvas.toDataURL() === upright.toDataURL();
  const before = source.getContext('2d').getImageData(0,0,512,512).data;
  const after = document.querySelector('[data-variant=learned] canvas').getContext('2d').getImageData(0,0,512,512).data;
  let changed = 0, boundary = 0, maxDelta = 0;
  for (let y=0;y<512;y++) for (let x=0;x<512;x++) {
    const i=4*(y*512+x);
    const delta=Math.max(...[0,1,2].map(c=>Math.abs(after[i+c]-before[i+c])));
    if(delta) {
      changed++;
      if(x<150 || x>=290 || y<55 || y>=195) boundary++;
      maxDelta=Math.max(maxDelta,delta);
    }
  }
  return {size,combined:combined.mode,retouched:combined.retouchedFaces,
    noFace:[noFace.mode,noFace.faces,noFace.learnedRetouch,noFace.rotationDegrees],
    group:[group.faces,group.retouchedFaces,group.mode,group.rotationDegrees],
    corrected:[corrected.rotationDegrees,corrected.learnedRetouch,samePixels],changed,boundary,maxDelta};
}"""

def camera(page, base, rotation, offline=False):
    page.goto(base)
    page.wait_for_function("document.querySelector('#cam').videoWidth > 0")
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    page.wait_for_function("navigator.serviceWorker.controller !== null")
    mirror_error = page.evaluate("""() => {
      const cam=document.querySelector('#cam');
      const a=HeartEnhancement.captureCrop(cam,1,false), b=HeartEnhancement.captureCrop(cam,1,true);
      const x=a.getContext('2d').getImageData(0,0,1,1).data;
      const y=b.getContext('2d').getImageData(b.width-1,0,1,1).data;
      return x.some((v,i)=>v!==y[i]);
    }""")
    assert not mirror_error
    for state in ("start","ask","done","shot"):
        page.evaluate("document.querySelector('#go').click()")
        page.wait_for_function("(state)=>window.__st()===state",arg=state)
    page.wait_for_function("window.__heartEnhancementStatus && window.__rec()?.photo",timeout=30000)
    status = page.evaluate("window.__heartEnhancementStatus")
    print("camera offline" if offline else "camera online",status,flush=True)
    assert status["mode"]=="learned+color" and status["height"]==1080
    assert status["rotationDegrees"] == rotation
    page.wait_for_function("document.querySelector('#bgv').srcObject && !document.querySelector('#cam').classList.contains('mirror')")
    page.wait_for_function("""() => {
      if (window.__st()==='shot') document.querySelector('#go').click();
      return window.__st()==='end' && window.__rec()?.bg;
    }""",polling=300)
    dims=page.evaluate("""async () => {
      const record=(await __db.all()).at(-1);
      const bitmap=await createImageBitmap(record.photo);
      const result=[bitmap.width, bitmap.height, record.photo.type];
      bitmap.close();return result;
    }""")
    assert dims==[status["width"],status["height"],"image/jpeg"],dims
    page.evaluate("document.querySelector('#bx').click()")
    page.wait_for_function("document.querySelector('#bxg .ps img')?.naturalHeight > 0")
    page.evaluate("document.querySelector('#bxc').click(); document.querySelector('#go').click()")
    page.wait_for_function("window.__st()==='idle' && document.querySelector('#cam').classList.contains('mirror')")

def check(base, fixture, chromium, video, rotation):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=chromium,args=[
            "--no-sandbox","--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream",
            f"--use-file-for-fake-video-capture={video}"
        ])
        context=browser.new_context(viewport={"width":390,"height":844},device_scale_factor=2,is_mobile=True,has_touch=True)
        context.add_init_script("localStorage.setItem('hs_setup','1'); window.SpeechRecognition=window.webkitSpeechRecognition=undefined;")
        page=context.new_page()
        page_errors=[]
        page.on("pageerror",lambda error: page_errors.append(str(error)))
        requests=[]
        page.on("request",lambda r: requests.append((r.method,r.url,r.post_data)))
        page.goto(base+"filter-compare.html")
        for selector in ("#original","#target"):
            page.locator(selector).set_input_files(fixture)
        page.get_by_role("button",name="비교 실행").click()
        page.wait_for_function("document.querySelector('#status').textContent.includes('완료')",timeout=90000)
        assert page.locator("figure").count()==6
        assert page.locator("[data-variant=combined]").get_attribute("data-learned")=="true"
        print(page.locator("figcaption").all_inner_texts(),flush=True)
        stats=page.evaluate(DRIVE)
        print("image assertions",stats,flush=True)
        assert stats["size"]==[2048,2048] and stats["retouched"]==1
        assert stats["noFace"]==["color-only",0,False,0]
        assert stats["group"]==[2,2,"learned+color",0]
        assert stats["corrected"]==[180,True,True]
        assert stats["changed"]>100 and stats["boundary"]==0 and stats["maxDelta"]<=10
        assert all(method=="GET" and data is None for method,url,data in requests),requests
        assert not page_errors,page_errors
        camera(page,base,rotation)
        model_cached = page.evaluate("""async () => {
          const cache = await caches.open('heart-v2');
          return Boolean(await cache.match(new URL('models/skin-v1/skin-blend.onnx', location.href)));
        }""")
        assert model_cached
        context.set_offline(True)
        camera(page,base,rotation,offline=True)
        context.close()

        context = browser.new_context(service_workers="block")
        page=context.new_page()
        page.route("**/skin-blend.onnx",lambda route: route.abort())
        page.goto(base+"filter-compare.html")
        page.locator("#original").set_input_files(fixture)
        page.get_by_role("button",name="비교 실행").click()
        page.wait_for_function("document.querySelector('#status').textContent.includes('완료')",timeout=90000)
        print("blocked model",page.locator("[data-variant=combined] figcaption").inner_text(),flush=True)
        assert page.locator("[data-variant=combined]").get_attribute("data-learned")=="false"
        assert "landmark-retouch" in page.locator("[data-variant=combined]").inner_text()
        assert "Skin model unavailable" in page.locator("[data-variant=combined]").inner_text()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("fixture", type=Path, help="Path to the 512x512 public astronaut.png fixture")
    parser.add_argument("--base", default="http://127.0.0.1:3000/heart/")
    parser.add_argument("--chromium", default=shutil.which("chromium"))
    parser.add_argument("--upside-down", action="store_true", help="Use a 180-degree fake camera feed")
    args = parser.parse_args()
    vf = "scale=1080:1080,pad=1920:1080:420:0:gray"
    if args.upside_down:
        vf += ",hflip,vflip"
    with TemporaryDirectory() as temp:
        video = Path(temp) / "camera.y4m"
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(args.fixture),
            "-vf", vf,
            "-pix_fmt", "yuv420p", "-frames:v", "1", str(video),
        ], check=True)
        check(args.base.rstrip("/") + "/", args.fixture, args.chromium, video, 180 if args.upside_down else 0)

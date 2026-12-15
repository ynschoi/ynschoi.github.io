(() => {
  const byId = id => document.getElementById(id);
  const form = byId("compare");
  const results = byId("results");
  const status = byId("status");
  const variants = [
    ["combined", "피부 보정 + 폴라로이드"],
    ["legacy", "기존 보정"],
    ["learned", "AI 피부 보정"],
    ["color", "폴라로이드 색감"]
  ];

  for (const id of ["skin", "color", "vignette", "soft"]) {
    byId(id).oninput = () => { byId(id + "-value").textContent = byId(id).value + "%"; };
  }
  byId("native").onchange = () => results.classList.toggle("native", byId("native").checked);

  async function readPhoto(file, degrees) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      const width = image.naturalWidth;
      const height = image.naturalHeight;
      const swapAxes = degrees % 180 !== 0;
      canvas.width = swapAxes ? height : width;
      canvas.height = swapAxes ? width : height;
      const ctx = canvas.getContext("2d", {willReadFrequently: true});
      if (degrees === 0) {
        ctx.drawImage(image, 0, 0);
      } else {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(degrees * Math.PI / 180);
        ctx.drawImage(image, -width / 2, -height / 2);
        ctx.resetTransform();
      }
      // Some browsers return an unusable context for oversized decoded images.
      ctx.getImageData(0, 0, 1, 1);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function addPhoto(name, canvas, variant, detail = "") {
    const figure = document.createElement("figure");
    figure.dataset.variant = variant;
    const view = document.createElement("div");
    // Fallback can return the input canvas, which is already in another panel.
    if (canvas.parentNode) {
      const copy = document.createElement("canvas");
      copy.width = canvas.width;
      copy.height = canvas.height;
      copy.getContext("2d").drawImage(canvas, 0, 0);
      canvas = copy;
    }
    view.append(canvas);
    const caption = document.createElement("figcaption");
    caption.textContent = name;
    const info = document.createElement("small");
    info.textContent = `${canvas.width} × ${canvas.height}${detail ? " · " + detail : ""}`;
    caption.append(info);
    figure.append(view, caption);
    results.append(figure);
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const original = byId("original").files[0];
    const target = byId("target").files[0];
    if (!original) return;
    const options = {
      readyTimeoutMs: 15000, skinTimeoutMs: 30000,
      skinStrength: Number(byId("skin").value) / 100,
      film: {
        look: Number(byId("color").value) / 100,
        vignette: Number(byId("vignette").value) / 100,
        soft: Number(byId("soft").value) / 100
      }
    };
    const controls = Array.from(form.elements).filter(element => element.matches("input, select, button"));
    controls.forEach(control => { control.disabled = true; });
    results.querySelectorAll("canvas").forEach(canvas => { canvas.width = canvas.height = 0; });
    results.replaceChildren();
    status.textContent = "사진을 여는 중…";
    try {
      const source = await readPhoto(original, Number(byId("original-rotation").value));
      addPhoto("원본", source, "original");
      if (target) addPhoto("목표", await readPhoto(target, Number(byId("target-rotation").value)), "target");
      for (const [variant, name] of variants) {
        status.textContent = name + " 처리 중…";
        await new Promise(resolve => setTimeout(resolve, 0));
        const result = await window.HeartEnhancement.enhance(source, {
          ...options, variant, film: variant === "legacy" ? undefined : options.film
        });
        const diagnostics = [
          result.mode, variant === "color" ? null : `얼굴 ${result.faces}개`, `${result.elapsedMs}ms`,
          result.learnedRetouch ? `실제 WASM 추론 ${result.retouchedFaces}개 / 로드·추론 ${result.inferenceMs}ms` : "AI 추론 결과 없음",
          result.fallbackReason, result.error
        ].filter(Boolean).join(" · ");
        addPhoto(name, result.canvas, variant, diagnostics);
        results.lastElementChild.dataset.learned = String(result.learnedRetouch);
      }
      status.textContent = "비교 완료";
    } catch (error) {
      status.textContent = "비교 실패 · " + error.message;
    } finally {
      controls.forEach(control => { control.disabled = false; });
    }
  };
})();

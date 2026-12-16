const size = 160;
const plane = size * size;
const maximumFaces = 4;
const skinModel = new URL("./models/skin-v1/selfie_multiclass.tflite", import.meta.url);
const hairModel = new URL("./models/skin-v1/hair_segmenter.tflite", import.meta.url);
const hairSize = 512;
let segmenter;
let hairSegmenter;
let lastHair = [];
let worker;
let active;

function releaseWorker() {
  worker?.terminate();
  worker = null;
}

function infer(crops, timeoutMs) {
  return new Promise((resolve, reject) => {
    worker ??= new Worker(new URL("./skin-worker.mjs", import.meta.url), {type: "module"});
    const finish = (error, maps) => {
      clearTimeout(timer);
      worker.onmessage = worker.onerror = worker.onmessageerror = null;
      if (error) {
        releaseWorker();
        reject(error);
      } else {
        resolve(maps);
      }
    };
    const timer = setTimeout(() => finish(new Error("Skin model inference timed out")), timeoutMs);
    worker.onmessage = ({data}) => finish(data.error ? new Error(data.error) : null, data.maps);
    worker.onerror = worker.onmessageerror = () => finish(new Error("Skin model worker unavailable"));
    try {
      worker.postMessage(crops, crops.map(crop => crop.buffer));
    } catch (error) {
      finish(error);
    }
  });
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Skin segmentation load timed out")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function loadSegmenter() {
  const [vision, files] = await window.HeartFace.loadVision();
  const model = await vision.ImageSegmenter.createFromOptions(files, {
    baseOptions: {modelAssetPath: skinModel.href, delegate: "CPU"},
    runningMode: "IMAGE",
    outputCategoryMask: false,
    outputConfidenceMasks: true
  });
  if (model.getLabels()[3] !== "face-skin") {
    model.close();
    throw new Error("Unexpected skin segmentation labels");
  }
  return model;
}

function canvas(width, height) {
  const result = document.createElement("canvas");
  result.width = width;
  result.height = height;
  return result;
}

function context(canvas) {
  return canvas.getContext("2d", {willReadFrequently: true});
}

function cropForFace(face, width, height) {
  const oval = window.HeartFace.oval.map(index => face[index]);
  const xs = oval.map(point => point[0]);
  const ys = oval.map(point => point[1]);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const faceWidth = right - left;
  if (!Number.isFinite(faceWidth) || faceWidth < 36) return null;
  const pad = Math.max(faceWidth, bottom - top) * .75;
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const x = Math.max(0, Math.floor(cx - pad));
  const y = Math.max(0, Math.floor(cy - pad));
  const w = Math.min(width, Math.ceil(cx + pad)) - x;
  const h = Math.min(height, Math.ceil(cy + pad)) - y;
  return w > 0 && h > 0 ? {x, y, w, h, face, oval, faceWidth} : null;
}

function path(ctx, points, crop) {
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    const u = (x - crop.x) * size / crop.w;
    const v = (y - crop.y) * size / crop.h;
    if (index === 0) ctx.moveTo(u, v);
    else ctx.lineTo(u, v);
  });
  ctx.closePath();
}

async function loadHair() {
  const [vision, files] = await window.HeartFace.loadVision();
  return vision.ImageSegmenter.createFromOptions(files, {
    baseOptions: {modelAssetPath: hairModel.href, delegate: "CPU"},
    runningMode: "IMAGE",
    outputCategoryMask: false,
    outputConfidenceMasks: true
  });
}

// MediaPipe hair segmenter on the face crop: fine enough to follow a fringe across the forehead.
function hairMap(model, source, crop) {
  const input = canvas(hairSize, hairSize);
  context(input).drawImage(source, crop.x, crop.y, crop.w, crop.h, 0, 0, hairSize, hairSize);
  let map = null;
  model.segment(input, result => {
    const hair = result.confidenceMasks[result.confidenceMasks.length - 1];
    if (hair.width === hairSize && hair.height === hairSize) map = hair.getAsFloat32Array().slice();
  });
  input.width = input.height = 0;
  if (!map) return null;
  // widen by a pixel or two so the soft edge of the hair is covered as well
  const wide = new Float32Array(map.length);
  for (let y = 0; y < hairSize; y++) for (let x = 0; x < hairSize; x++) {
    let m = 0;
    for (let v = Math.max(0, y - 2); v <= Math.min(hairSize - 1, y + 2); v++)
      for (let u = Math.max(0, x - 2); u <= Math.min(hairSize - 1, x + 2); u++) m = Math.max(m, map[v * hairSize + u]);
    wide[y * hairSize + x] = m;
  }
  return wide;
}

function skinMask(model, input, crop) {
  const ctx = context(canvas(size, size));
  path(ctx, crop.oval, crop);
  ctx.fill();
  ctx.globalCompositeOperation = "destination-out";
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.stroke();
  const {exclusions, hull} = window.HeartFace;
  const margins = [.07, .07, .04, .04, .055, .025];
  exclusions.forEach((indices, index) => {
    path(ctx, hull(indices.map(i => crop.face[i])), crop);
    ctx.lineWidth = Math.max(2, crop.faceWidth * size / crop.w * margins[index]);
    ctx.fill();
    ctx.stroke();
  });
  const geometry = ctx.getImageData(0, 0, size, size).data;
  const mask = new Float32Array(plane);
  let coverage = 0;
  model.segment(input, result => {
    const skin = result.confidenceMasks[3];
    if (skin.width !== size || skin.height !== size) throw new Error("Unexpected skin mask dimensions");
    const probabilities = skin.getAsFloat32Array();
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        // Keep edits inside the landmark boundary and high-confidence face skin.
        const a = geometry[4 * i + 3] / 255;
        const neighbors = (geometry[4 * (i - 1) + 3] + geometry[4 * (i + 1) + 3] +
          geometry[4 * (i - size) + 3] + geometry[4 * (i + size) + 3]) / 1020;
        const confidence = Math.max(0, Math.min(1, (probabilities[i] - .65) / .25));
        let keep = 1;
        if (crop.hair) {
          const hx = Math.min(hairSize - 1, Math.floor((x + .5) * hairSize / size));
          const hy = Math.min(hairSize - 1, Math.floor((y + .5) * hairSize / size));
          keep = 1 - Math.max(0, Math.min(1, (crop.hair[hy * hairSize + hx] - .15) / .3));
        }
        mask[i] = a * neighbors * confidence * keep;
        coverage += mask[i];
      }
    }
  });
  return coverage >= 50 ? mask : null;
}

function sample(values, offset, p, q, r, s, tx, ty) {
  const top = values[offset + p] + (values[offset + q] - values[offset + p]) * tx;
  const bottom = values[offset + r] + (values[offset + s] - values[offset + r]) * tx;
  return top + (bottom - top) * ty;
}

function axis(length) {
  return Array.from({length}, (_, index) => {
    const t = Math.min(size - 1, Math.max(0, (index + .5) * size / length - .5));
    const lo = Math.floor(t);
    return [lo, Math.min(size - 1, lo + 1), t - lo];
  });
}

function composite(ctx, crop, blend, strength) {
  const {x, y, w, h, mask} = crop;
  const columns = axis(w);
  const rows = axis(h);
  for (let top = 0; top < h; top += 64) {
    const strip = ctx.getImageData(x, y + top, w, Math.min(64, h - top));
    const data = strip.data;
    for (let j = 0; j < strip.height; j++) {
      const [y0, y1, ty] = rows[top + j];
      for (let i = 0; i < w; i++) {
        const [x0, x1, tx] = columns[i];
        const [p, q, r, s] = [y0 * size + x0, y0 * size + x1, y1 * size + x0, y1 * size + x1];
        const weight = sample(mask, 0, p, q, r, s, tx, ty) * strength;
        if (weight <= 0) continue;
        const at = (j * w + i) * 4;
        for (let c = 0; c < 3; c++) {
          const v = data[at + c] / 255;
          const m = sample(blend, c * plane, p, q, r, s, tx, ty);
          // ModelScope's pointwise blend curve evaluated at native resolution.
          const delta = 255 * (2 * m - 1) * v * (1 - v);
          data[at + c] += Math.max(-14, Math.min(14, delta)) * weight;
        }
      }
    }
    ctx.putImageData(strip, x, y + top);
  }
}

async function run(source, faces, strength, timeoutMs) {
  const crops = faces.map(face => cropForFace(face, source.width, source.height)).filter(Boolean)
    .sort((a, b) => b.faceWidth - a.faceWidth).slice(0, maximumFaces);
  if (!crops.length || strength <= 0) return {canvas: source, retouchedFaces: 0, inferenceMs: 0};

  const deadline = performance.now() + timeoutMs;
  segmenter ??= loadSegmenter().catch(error => { segmenter = null; throw error; });
  const model = await withTimeout(segmenter, timeoutMs);
  hairSegmenter ??= loadHair().catch(() => { hairSegmenter = null; return null; });
  const hair = await withTimeout(hairSegmenter, Math.min(4000, timeoutMs)).catch(() => null);
  lastHair = [];
  const valid = [];
  const pixels = [];
  const input = canvas(size, size);
  const ctx = context(input);
  for (const crop of crops) {
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(source, crop.x, crop.y, crop.w, crop.h, 0, 0, size, size);
    if (hair) { try { crop.hair = hairMap(hair, source, crop); } catch { crop.hair = null; } }
    crop.mask = skinMask(model, input, crop);
    if (crop.mask) {
      valid.push(crop);
      pixels.push(ctx.getImageData(0, 0, size, size).data);
    }
  }
  lastHair = crops.filter(crop => crop.hair).map(({x, y, w, h, hair}) => ({x, y, w, h, n: hairSize, map: hair}));
  if (!valid.length) return {canvas: source, retouchedFaces: 0, inferenceMs: 0};
  const start = performance.now();
  if (deadline <= start) throw new Error("Skin model time budget exhausted");
  const maps = await infer(pixels, deadline - start);
  const inferenceMs = Math.round(performance.now() - start);
  if (!Array.isArray(maps) || maps.length !== valid.length || maps.some(map => map.length !== 3 * plane)) {
    throw new Error("Incomplete skin blend output");
  }
  const output = canvas(source.width, source.height);
  const outputContext = context(output);
  outputContext.drawImage(source, 0, 0);
  valid.forEach((crop, index) => composite(outputContext, crop, maps[index], strength));
  return {canvas: output, retouchedFaces: valid.length, inferenceMs};
}

export async function retouch(source, faces, {strength, timeoutMs}) {
  if (active) throw new Error("Skin model already processing a photo");
  active = run(source, faces, strength, timeoutMs);
  try {
    return await active;
  } finally {
    active = null;
  }
}

// Whole-photo map of what is hair, body skin and face skin (MediaPipe selfie multiclass), for the tone pass.
export async function segment(source, timeoutMs = 4000) {
  segmenter ??= loadSegmenter().catch(error => { segmenter = null; throw error; });
  const model = await withTimeout(segmenter, timeoutMs);
  const scale = Math.min(1, 512 / Math.max(source.width, source.height));
  const input = canvas(Math.max(1, Math.round(source.width * scale)), Math.max(1, Math.round(source.height * scale)));
  context(input).drawImage(source, 0, 0, input.width, input.height);
  let maps;
  model.segment(input, result => {
    const [hair, body, face] = [1, 2, 3].map(index => result.confidenceMasks[index]);
    maps = {sw: source.width, hairCrops: lastHair, w: face.width, h: face.height, hair: hair.getAsFloat32Array().slice(),
      body: body.getAsFloat32Array().slice(), face: face.getAsFloat32Array().slice()};
  });
  input.width = input.height = 0;
  return maps;
}

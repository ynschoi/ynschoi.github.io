// Expected tensor contract for models/skin-v1/skin-blend.onnx.
import * as ort from "./models/skin-v1/runtime/ort.wasm.min.mjs";

const size = 160;
const plane = size * size;
let session;

// GitHub Pages and Safari do not require cross-origin isolation for this path.
ort.env.wasm.numThreads = 1;
ort.env.wasm.proxy = false;

self.onmessage = async ({data: crops}) => {
  try {
    session ??= await ort.InferenceSession.create(
      new URL("./models/skin-v1/skin-blend.onnx", import.meta.url).href,
      {executionProviders: ["wasm"]}
    );
    const maps = [];
    for (const pixels of crops) {
      const rgb = new Float32Array(3 * plane);
      for (let c = 0; c < 3; c++) {
        for (let i = 0; i < plane; i++) rgb[c * plane + i] = pixels[i * 4 + c] / 127.5 - 1;
      }
      const input = new ort.Tensor("float32", rgb, [1, 3, size, size]);
      try {
        const {blend} = await session.run({rgb: input});
        try {
          if (blend.dims.join(",") !== `1,3,${size},${size}` ||
              blend.data.some(value => !Number.isFinite(value) || value < 0 || value > 1)) {
            throw new Error("Invalid skin blend tensor");
          }
          maps.push(blend.data.slice());
        } finally {
          blend.dispose();
        }
      } finally {
        input.dispose();
      }
    }
    self.postMessage({maps}, maps.map(map => map.buffer));
  } catch (error) {
    self.postMessage({error: String(error)});
  }
};

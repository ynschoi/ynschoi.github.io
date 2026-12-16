# Heart photo enhancement

Work on `codex/heart-photo-enhancement`. The pre-integration branch head was
`215cba4ed0273ecbd0302490ef28ac126d42dfef`. Keep the branch out of main until the
reference-photo review and iPhone Safari/PWA checks are complete.

## Capture and comparison

- The existing camera crop stays in native sensor pixels, with front-camera mirroring.
  The existing 1100 px preview and print animation use the processed crop after capture.
  The saved crop is JPEG encoded once at quality 0.98. For camera portraits,
  the landmark detector tries a 180° view if faces are missing or all detected
  faces point up. It rotates the native crop only when the alternate view confirms
  upright faces. The preview and saved processed crop use the corrected orientation.
  The original download retains the capture orientation. The separate file
  comparison page uses each photo's decoded orientation.
- The camera adapter detects landmarks at up to 1100 px. It runs learned inference on
  up to four eligible face crops, largest first. It uses the original RGB pixels at
  full resolution when compositing the model's blend map. Skin strength defaults to 65%,
  with a maximum signed change of 14 RGB levels before mask and strength weighting.
- The mask combines the MediaPipe face-skin confidence map with a landmark boundary
  and exclusions for eyes, eyebrows, lips and nostrils. The segmentation model also
  distinguishes hair and accessories. Occlusion and small or oblique faces can limit
  coverage. The compositor applies a pointwise tone curve without resampling facial
  features or warping geometry.
- The existing 33³ Polaroid LUT, vignette and native detail transfer follow learned
  retouch. The successful learned path disables the legacy skin passes. A model
  error or timeout with usable landmarks runs the legacy filter. With no landmarks
  or eligible skin region, only the color filter runs. Camera inference has a
  9 s budget in addition to up to 3.5 s for landmark readiness.
- The capture diagnostics are available at `window.__heartEnhancementStatus`.
  `learnedRetouch` is true after successful inference and compositing.
  `rotationDegrees` reports 0 or 180. `inferenceMs` includes the worker's load
  and session creation on cold runs.
- Open `/heart/filter-compare.html` from the branch preview. Select the original
  and optional target. Compare the combined result, existing filter, learned skin
  only and color only. Adjust skin strength, color, vignette and soft focus
  independently. The legacy panel keeps its default settings as a baseline.
  Turn on 1:1 view to inspect the native pixels. The files stay in browser memory
  and the page is unlinked
  from the camera UI.

## Model sources and reproduction

| Asset | Source, version and license |
| --- | --- |
| `models/skin-v1/skin-blend.onnx` | ModelScope [cv_unet_skin-retouching](https://www.modelscope.cn/models/damo/cv_unet_skin-retouching), Apache 2.0. Global blend generator from `pytorch_model.pt` at `72b82f86fb9720b0e2adf05be0a0ea47cc6f329d`. Source SHA-256 `760d0c0b95c4e0a692165677fe2b82dbdf8fbbd4a3780ca966599c627b082993`. |
| `models/skin-v1/selfie_multiclass.tflite` | Google [MediaPipe Selfie Multiclass](https://huggingface.co/litert-community/MediaPipe-ImageSegmenter-Selfie-Multiclass), Float32 v1, Apache 2.0. SHA-256 `c6748b1253a99067ef71f7e26ca71096cd449baefa8f101900ea23016507e0e0`. |
| `models/skin-v1/hair_segmenter.tflite` | Google MediaPipe Hair Segmenter (`mediapipe-models/image_segmenter/hair_segmenter/float32/latest`), Apache 2.0. Run on each face crop at 512 px so skin edits stop at the fringe. |
| `models/skin-v1/runtime/` | Microsoft [ONNX Runtime Web 1.22.0](https://www.npmjs.com/package/onnxruntime-web/v/1.22.0), MIT and included third-party notices. WASM runs in a dedicated module worker with one thread. |

The ONNX export uses opset 17 with fixed float32 RGB input `rgb` in NCHW
`[1,3,160,160]`, normalized to [-1, 1]. Output `blend` has the same shape, with
values in [0, 1]. Convolution weights are stored as float16 and cast to float32.
The local blemish-removal and whitening stages in the upstream pipeline are omitted.
The model's curve is `(1−2m)v² + 2mv` for source channel `v` and blend value `m`.
The original pipeline uses 512 px model input. Heart uses 160 px for WASM
latency and evaluates the curve against the native image after interpolating the map.

For conversion, download `unet_deploy.py` and `weights_init.py` from the
[upstream ModelScope source](https://github.com/modelscope/modelscope/tree/60f17a49d694c4e0da62bf63bfd9945f18c085ec/modelscope/models/cv/skin_retouching)
into a directory named `upstream`. Use Python with PyTorch 2.7.1 CPU, ONNX 1.18.0
and ONNX Runtime 1.22.0.

```sh
python heart/tools/export-skin-model.py /path/to/upstream /path/to/pytorch_model.pt heart/models/skin-v1/skin-blend.onnx
```

The checked-in ONNX file has SHA-256
`dde9ec485939e14117ed66b7797ce977e2089ae58b49bdf667a343f0ac5a2f36`.
PyTorch and the compressed ONNX export differed by at most 0.000223 on the
conversion check. At 160 px versus the upstream 512 px on the public test
portrait, the pre-mask per-channel curve differences averaged 0.20 RGB levels
with a 95th percentile of 1.21 at 65% strength.

The new model and WASM assets total about 53 MiB and are lazy-loaded from the
same origin for the learned path. The existing MediaPipe landmark runtime is
still fetched from its pinned jsDelivr version on cold loads. The Heart service
worker caches the versioned assets after use. A device that has never loaded the
assets needs a connection for the first successful inference.

## Validation

The original and target can be seen in the chat. By visual inspection, the
target has softer under-eye
shadows, more even skin, cooler neutral tones, darker corners and softer fine
detail across the scene. Those observations guide the comparison controls. The
image files are unavailable in the workspace, so numerical comparisons and WASM
runs here used the public NASA fixture. Keep the camera defaults and LUT at the
tested settings until the two local files can be run and compared. Inspect pores,
hair, features and expression at 1:1 before adopting a soft-focus setting.

Browser results are recorded below. Real iPhone Safari/PWA, hardware cameras,
side pose and mobile memory limits still need device testing before merge.

- Chromium 156 on Linux, including a 390 × 844 emulated viewport. On the 512 × 512
  fixture, the AI-only path changed 463 pixels by at most 5 RGB levels. The tested
  area outside the face was pixel-identical. The two-face close-up fixture
  retouched both faces, and the synthetic no-face fixture used color only.
- Combined filter preserved a 2048 × 2048 test image through JPEG encoding.
  The 1920 × 1080 fake camera produced a 1169 × 1080 JPEG and preserved the
  front mirroring, transition to the rear stream, gallery read, and reset. The
  180° fake feed exercised the rotation and saved the same crop dimensions.
  A rotated fixture produced the same combined canvas pixels as the upright fixture.
- Cold comparison on the 512 × 512 fixture took 6.3 s total, including the
  existing landmark delay and 2.5 s for WASM load and inference. Warm AI-only
  processing took 2.0 s total, including 1.3 s for inference. Online and cached
  offline camera runs took 6.6 s and 6.9 s total in the same environment.
- Blocking the ONNX weight request displayed legacy fallback and
  `learnedRetouch: false`. The comparison page's observed requests were
  asset GETs with no image payload.

Repeat from the repository root using Python Playwright, Chromium and FFmpeg.
Keep the [scikit-image NASA fixture](https://raw.githubusercontent.com/scikit-image/scikit-image/v0.25.2/skimage/data/astronaut.png)
outside the checkout.

```sh
python -m http.server 3000
python heart/tools/test-photo-enhancement.py /path/to/astronaut.png
python heart/tools/test-photo-enhancement.py /path/to/astronaut.png --upside-down
```

# Heart photo enhancement — Codex handoff

## Current branch
`codex/heart-photo-enhancement` is based on main. Do not merge before testing.
Only the Heart post-capture path is changed. Existing frame, drawing, speech, location, card and export UI are out of scope.

## Implemented
- `enhancement.js`: native camera crop, bounded wait for the existing MediaPipe model, existing film filter at an analysis resolution, bilinear signed RGB correction transfer to the native crop, single JPEG encode.
- `index.html`: calls the adapter after capture, keeps 1100px preview, saves the native crop-sized processed JPEG, guards navigation during development.
- `window.__heartEnhancementStatus` reports mode, face count, readiness, dimensions, time and errors.
- Existing `filter.js` and its 33^3 LUT are unchanged. This is NOT learned skin retouch inference; MediaPipe is used for landmark detection only. Existing skin and wrinkle correction is heuristic.

## Remaining work (priority order)
1. Test current changes in a real browser, including iPhone Safari/PWA. Check mirrored and rear camera, no face, group, side pose, slow CDN, unavailable model, save/reset, camera switch, image dimensions, memory and latency. Add tests with non-personal synthetic fixtures. Verify no image requests leave the browser. Verify the crop and gallery appearance match main. The current patch has not been run in a browser.
2. Select and verify a pretrained portrait retouch model (e.g. ModelScope skin retouching as a candidate, not a confirmed browser-ready model). Confirm source, weights, license, exact preprocessing/postprocessing, model input/output tensor shapes and operator support. Convert and validate ONNX if needed; use ONNX Runtime Web WASM as baseline, optional WebGPU. No paid API, no image upload, no generative face replacement. No placeholder tensors or unverified model URLs.
3. Add a separate learned-retouch adapter before the existing film effect. Work on bounded face crops; mask skin and exclude eyes, eyebrows, lips, hair, accessories. Blend the model residual into the original crop, preserve high frequency texture, facial geometry and expression. Avoid double smoothing with legacy retouch; use legacy as explicit fallback. Report learnedRetouch=true ONLY after successful actual inference and compositing. No face -> color only.
4. Compare privately supplied original/target photos. Existing LUT was fitted from five before/after pairs per filter.js comment; retain it as baseline. Refit only if justified by aligned non-face pixels and validation across lighting conditions. Test soft youthful natural skin, under-eye shadow lift, restrained glow and color, no shape edits by default.
5. Add a developer-only local file-input comparison page (original, existing, learned only, color only, combined), sliders, dimensions, processing time, actual model/fallback status. Never commit user's portrait or reference photos to this public repo. Ask user to load them locally or attach privately to Codex.
6. Keep changes within heart/. Review service worker caching/versioning if adding model assets. Confirm first-load and offline behavior and resource disposal. Do not merge automatically.

## Acceptance
- Preserve crop resolution without artificial upscaling, face identity, background, expression, and existing camera/print flow.
- Compare output to original and reference; no claim of aesthetic match before visual review.
- Document exact tested devices, output dimensions, model license/weights, performance and remaining failures.

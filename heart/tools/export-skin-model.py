"""Export the published ModelScope global blend UNet for the Heart worker.

Usage: python export-skin-model.py UPSTREAM_PACKAGE WEIGHTS OUTPUT
UPSTREAM_PACKAGE is a local directory containing the original unet_deploy.py
and weights_init.py. Requires torch, onnx, numpy and onnxruntime.
"""

import hashlib
import importlib
from pathlib import Path
import sys

import numpy as np
import onnx
import onnxruntime as ort
import torch
from onnx import TensorProto, helper, numpy_helper


def main():
    upstream, weights, output = (Path(arg).resolve() for arg in sys.argv[1:])
    expected = "760d0c0b95c4e0a692165677fe2b82dbdf8fbbd4a3780ca966599c627b082993"
    with weights.open("rb") as checkpoint:
        if hashlib.file_digest(checkpoint, "sha256").hexdigest() != expected:
            raise ValueError("Unexpected source weights")

    sys.path.insert(0, str(upstream.parent))
    unet = importlib.import_module(f"{upstream.name}.unet_deploy")
    torch.set_num_threads(2)
    generator = unet.UNet(3, 3, init_weights=False).eval()
    generator.load_state_dict(torch.load(weights, map_location="cpu", weights_only=True)["generator"])
    rng = np.random.default_rng(2026)
    sample = rng.uniform(-1, 1, (1, 3, 160, 160)).astype(np.float32)
    with torch.inference_mode():
        reference = generator(torch.from_numpy(sample)).numpy()
        torch.onnx.export(
            generator, (torch.from_numpy(sample),), output, dynamo=False,
            opset_version=17, input_names=["rgb"], output_names=["blend"],
        )

    # Store FP16 convolution weights, cast to FP32 for portable WASM kernels.
    model = onnx.load(output)
    graph = model.graph
    casts = []
    for index, initializer in enumerate(graph.initializer):
        if initializer.data_type != TensorProto.FLOAT or len(initializer.dims) != 4:
            continue
        name = initializer.name
        packed = numpy_helper.from_array(numpy_helper.to_array(initializer).astype(np.float16), name + "_fp16")
        graph.initializer[index].CopyFrom(packed)
        casts.append(helper.make_node("Cast", [packed.name], [name], to=TensorProto.FLOAT))
    nodes = casts + list(graph.node)
    del graph.node[:]
    graph.node.extend(nodes)
    onnx.checker.check_model(model, full_check=True)
    onnx.save(model, output)

    settings = ort.SessionOptions()
    settings.intra_op_num_threads = 2
    session = ort.InferenceSession(output, sess_options=settings, providers=["CPUExecutionProvider"])
    blend = session.run(["blend"], {"rgb": sample})[0]
    np.testing.assert_allclose(reference, blend, atol=0.003, rtol=0)
    print(f"max absolute Torch/ONNX error: {np.abs(reference - blend).max():.6f}")


if __name__ == "__main__":
    main()

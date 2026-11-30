<!-- esasim: cover -->
![Image to Mesh Generation](assets/cover.jpg)
<!-- /esasim: cover -->

<div align="center">

<!-- Banner: upload a picture named banner.png under Data › Readme pictures (a mesh preview works well), then: ![Image to Mesh Generation](pictures/banner.png) -->

# Image to Mesh Generation

**Photos in, 3D meshes out: one photo per mesh, or up to four views of one object fused into a single mesh, made on your own NVIDIA GPU by open models.**

Drop pictures into the Mesh Studio, choose the detail and the files you need, and press **Generate meshes**. The worker runs TripoSR, TripoSG or Tencent's Hunyuan3D-2 on the machine's GPU. Each mesh comes back with a shaded preview and a turntable in the 3D view. **Your meshes** keeps every mesh across runs, with download buttons for GLB, OBJ, STL and PLY.

![type](https://img.shields.io/badge/type-Generative%20AI-blue) ![language](https://img.shields.io/badge/language-Python-3776AB) ![runs on](https://img.shields.io/badge/runs%20on-NVIDIA-6f42c1) ![models](https://img.shields.io/badge/models-Hugging%20Face-yellow) ![output](https://img.shields.io/badge/output-GLB%20%7C%20OBJ%20%7C%20STL%20%7C%20PLY-178c8c) [![made with](https://img.shields.io/badge/made%20with-EsaSim-0b7285)](https://esacode.com/)

</div>

## Overview

An image-to-3D model looks at a photo of an object and predicts its whole shape, including the sides the camera cannot see. Before that, the background is removed so only the object is left. The predicted shape is turned into a triangle mesh, cleaned (loose fragments and broken faces removed, the face count capped), stood on the ground and exported.

With **one photo**, the hidden sides are the model's best guess. With **several photos of the same object** from the front, left, back and right, Hunyuan3D-2 multi-view fuses them into one shape that follows what each side really looks like.

The models and their code are downloaded once onto the machine and run there. The pictures and the meshes stay on your machine until the results are uploaded to EsaSim.

## Flows

### 1 · Image to mesh studio

[**Open the blueprint →**](https://esacode.com/app/projects/18/flows/59)

| Block | What it does |
|---|---|
| **1 · Mesh Studio** | Three steps: the pictures, the detail (quality and variations), the files. Then **Generate meshes**. The gear holds the model, its quantization, the seed and the transfer. A run screen follows the progress. |
| **2 · Your meshes** | Every mesh the runs made, newest first, kept across runs. Each has its preview, its numbers (vertices, faces, colour) and download buttons per format. Click a preview to see it large. The trash hides a mesh, with **Undo**. |
| **3 · 3D view** | Turn, zoom and inspect each mesh, one at a time. |
| **Mesh generator** | Runs the chosen model on the GPU and writes the meshes, previews, table and metadata. |

## The models

| Model | Pictures | Result | Runs in | GPU | Licence |
|---|---|---|---|---|---|
| **Hunyuan3D-2 mini** (Tencent, 0.6B) · default | one per mesh | detailed shape, no colour | FP16, about 2 GB | 6 GB; about 1 min per object at High on an RTX 3070 | Tencent Hunyuan Community |
| **Hunyuan3D-2** (Tencent, 1.1B) | one per mesh | the finest Hunyuan shape, no colour | FP16, about 3 GB | 8 GB | Tencent Hunyuan Community |
| **TripoSG** (VAST AI, 1.5B) | one per mesh | sharp shape with crisp edges and thin parts, no colour | FP16, about 4 GB (a 7.9 GB FP32 download) | 8 GB, close to the limit: 8-bit weights leave room | MIT |
| **Hunyuan3D-2 multi-view** (Tencent, 1.1B) | 2 to 4 of one object: front, left, back, right | **one** shape fused from all the views, no colour | FP16, about 3 GB | 8 GB; a few minutes per object | Tencent Hunyuan Community |
| **TripoSR** (VAST AI and Stability AI, 0.4B) | one per mesh | softer shape with vertex colours | FP32, about 1.7 GB | 4 GB; a few seconds per object | MIT |

**Which one?** For the best shape of a single object, Hunyuan3D-2 or TripoSG (TripoSG is MIT, usable everywhere). For speed on a small GPU, Hunyuan3D-2 mini. If you have pictures of the same object from several sides, multi-view. For a quick coloured draft, TripoSR.

Newer open models such as Hunyuan3D-2.1, TRELLIS.2 and Pixal3D need 10 to 24 GB of GPU memory and are not offered for 8 GB cards. Stable Fast 3D needs a C++/CUDA build on Windows and a gated download, so it is not offered either.

**Several pictures of one object:** with Hunyuan3D-2 multi-view, each picture gets a side (front, left, back, right) and an object name. Pictures with the same object name are fused into one mesh, and every object needs a front. Multi-view takes **at most one picture per side**, so extra pictures are marked **not used** and greyed out. Pick which ones count with the drop-down under each picture. File names such as `chair_front.png` and `chair_left.png` fill in the side and the object by themselves. When you add two or more pictures named like that, the Studio switches to multi-view for you. With the other models, every picture becomes its own mesh.

## Where it runs

- **NVIDIA GPU** only, with at least 6 GB of memory: the generator goes only to machines that have one. On smaller GPUs, Hunyuan3D-2 decodes the shape in smaller chunks.
- The model code runs in its own process, with the library versions it was written for (Transformers 4.45), installed in the worker's cache. The rest of the worker is left untouched. TripoSG uses its standard surface extraction (scikit-image), so nothing needs compiling.

## What you need

- A machine with the EsaSim worker and an NVIDIA GPU (Project › Compute).
- Internet access the first time, for:
  - the model code from GitHub;
  - its libraries (a few minutes);
  - the weights from Hugging Face: TripoSR about 1.7 GB, Hunyuan3D-2 mini about 2 GB, Hunyuan3D-2 and multi-view about 4 GB each, TripoSG about 8 GB.

  Later runs reuse them.
- Git on the machine.
- No account or key: all the models are public on Hugging Face.

## How to run it

1. Under **Compute**, check that a machine with an NVIDIA GPU is available for this project.
2. Open [**1 · Image to mesh studio**](https://esacode.com/app/projects/18/flows/59) and press **Run** once. This run generates nothing; it opens the latest Mesh Studio. Then switch to **View**.
3. **Step 1, the pictures**: drop or choose PNG, JPEG or WebP images, with:
   - one object, centred and filling most of the picture;
   - a plain background.

   A PNG that is already cut out keeps its transparency.
4. **Step 2, the shape**: choose the **Quality** and, except for TripoSR, the **Variations per object**. **Change…** opens the gear to pick the model.
5. **Step 3, the files**: GLB is always made; add OBJ, STL or PLY. Press **Generate meshes**.
6. The run screen follows the progress. The first run with a model on a machine installs and downloads it first. The meshes appear in **2 · Your meshes** and in the 3D view.

After a run, the Studio offers three ways on:
- **Change the model**: opens the gear, to run the same pictures with another model or quantization.
- **New variations**: the same pictures and settings with the next seeds, for new shapes.
- **Other pictures**: clear the pictures; the model and the files stay.

Your pictures and choices stay in the Studio, and **Your meshes** keeps the meshes of earlier runs. A new run can start once the previous one has finished.

**How the pictures travel:** they go inside the run's own settings, so they reach the machine as soon as the run starts. You can close the View once the run has started. EsaSim limits how much a run's settings can hold, so all the pictures together are sent as at most about 48 kB:
- one or two pictures go at 512 px, which is about the size the models work at;
- four pictures go at roughly 350 to 450 px each.

The gear has an older **live transfer** at full size, which needs the View to stay open.

## Settings worth knowing

In the Mesh Studio's steps:

- **Quality**:

  | | Hunyuan3D-2 (all three) | TripoSG | TripoSR (surface grid) |
  |---|---|---|---|
  | **Fast** | turbo model, 5 steps, coarser grid, up to 40,000 faces | 25 steps, 256 grid | 192 |
  | **Balanced** | 30 steps, up to 80,000 faces | 50 steps, 512 grid | 256 |
  | **High** | 50 steps on a finer grid, up to 150,000 faces | 50 steps, 512 grid, up to 150,000 faces | 320 |

- **Variations per object** (Hunyuan3D-2 and TripoSG): extra shapes of the same object from different seeds, to choose the best.

Behind the gear:

- **Model**: each card shows what the model is good at, the precision it runs in and its size, the GPU it needs and its licence.
- **Quantization**: how the model's weights are held in GPU memory.

  | Option | What it does |
  |---|---|
  | **Original** (default) | The model's own precision: FP16 for Hunyuan3D-2 and TripoSG, FP32 for TripoSR. |
  | **8-bit dynamic** | Weights and activations in 8 bits. The parts that read the picture's features keep 8-bit weights only. |
  | **8-bit weights** | Only the weights in 8 bits. |

  The gear shows the size at each option for the chosen model, and says whether it is worth it: the small models are best left at **Original**, while TripoSG on an 8 GB GPU gains room with **8-bit weights**. Quantized shapes can differ a little. 4-bit is not offered for these models. Quantization needs the torchao library, which the worker installs the first time.
- **Seed**: the same seed, pictures and settings give the same shape again. **New variations** moves on to the next seeds.

On the **Mesh generator** block in the Blueprint:

- **Run without the View**, **Image links** (one link per line) and the **Images** input: for batch work. With Run without the View on, a normal Blueprint **Run** generates meshes from the links or the wired pictures. With it off, only the Studio's Generate button generates.

## What you get

- **Meshes**: `<object>.glb`, plus `.obj`, `.stl` and `.ply`. With variations, `<object>_v1.glb` and so on. Each mesh is centred and stands on the ground (y = 0), with Y up and the front facing +Z (the glTF convention). It is about one unit tall: the scale is arbitrary. A mesh without colours of its own (Hunyuan3D-2, TripoSG) gets a **grey satin-metal** material in the GLB, so its shape reads clearly in the 3D view and in Blender or Unity. A coloured mesh (TripoSR) keeps its colours.
- **Previews**: `<object>_preview.png`, a three-quarter view of the mesh, in satin metal or in the mesh's own colours.
- **Mesh inventory** (`models.csv`): for every mesh, the pictures and sides it came from, the variation, vertices, faces, whether it is watertight, colour, height, seconds and file names.
- **generation.json**: the model, quality, quantization, settings, seed, GPU, total time and licences, to make the same meshes again.

In **Your meshes**, every card has its preview, its numbers and **↓ GLB / OBJ / STL / PLY** buttons that save the file to your computer.

## Models and licences

- **TripoSR**, [huggingface.co/stabilityai/TripoSR](https://huggingface.co/stabilityai/TripoSR), code at [github.com/VAST-AI-Research/TripoSR](https://github.com/VAST-AI-Research/TripoSR): MIT.
- **TripoSG**, [huggingface.co/VAST-AI/TripoSG](https://huggingface.co/VAST-AI/TripoSG), code at [github.com/VAST-AI-Research/TripoSG](https://github.com/VAST-AI-Research/TripoSG): MIT.
- **Hunyuan3D-2 mini**, [huggingface.co/tencent/Hunyuan3D-2mini](https://huggingface.co/tencent/Hunyuan3D-2mini), **Hunyuan3D-2**, [huggingface.co/tencent/Hunyuan3D-2](https://huggingface.co/tencent/Hunyuan3D-2), and **Hunyuan3D-2 multi-view**, [huggingface.co/tencent/Hunyuan3D-2mv](https://huggingface.co/tencent/Hunyuan3D-2mv), code at [github.com/Tencent-Hunyuan/Hunyuan3D-2](https://github.com/Tencent-Hunyuan/Hunyuan3D-2): Tencent Hunyuan 3D 2.0 Community License. It **does not cover use in the European Union, the United Kingdom or South Korea**, and very large commercial users need a separate licence from Tencent. Read the licence on the model page before using the meshes.
- Background removal uses **rembg** (U²-Net): MIT.
- The code of the blocks is EsaSim's.

## Notes

- These are visual meshes, not measured CAD. They may not be watertight or manifold, so check them before 3D printing or simulation.
- Thin, open structures are the hardest case. Examples are frames, wires, chair legs and car body shells. From one photo they tend to come out thickened or partly closed. TripoSG, or several views with multi-view, at **High** quality help the most.
- Hidden sides are guessed. Hunyuan3D-2 and TripoSG make shape only. TripoSR adds colours, with a softer surface.
- The first run with a model on a machine takes several minutes longer: it installs the libraries and downloads the code and weights.

<!-- esasim: files of the project -->

---

An [EsaSim](https://esacode.com/) project of the workspace Gianluca De Novi's workspace (generative-ai).

### Blueprints in this repository

- [1 · Image to mesh studio](blueprints/1-image-to-mesh-studio.json) · 4 blocks · version 32

### Workspace blocks it uses

- [Image to mesh generator](blocks/ws-image-to-mesh-generator) · version 24
- [Mesh Studio](blocks/ws-mesh-studio) · version 5
- [Your meshes: see, download, delete](blocks/ws-your-meshes-see-download-delete) · version 4
- [3D view (mesh colours)](blocks/ws-3d-view-mesh-colours) · version 3

### Assets

The files the project's views draw with (3D models, textures, sounds), in [assets/](assets/):

- [textures/esacode-logo.png](assets/textures/esacode-logo.png) · 25 KB

Keys pasted in blocks (secret settings) are not saved here, nor are the team and the results of runs.

# Mesh Studio

Photos to 3D meshes in three steps (pictures, model and quality, files), a gear for quantization and seed, a run screen with rings around the logo

Wire the Image to mesh generator's telemetry to Status. 1: choose or drop pictures (several pictures named _front, _left, _back, _right of one object become one mesh with Hunyuan3D-2 multi-view; set each picture's side and object name). 2: the model (Hunyuan3D-2 mini, TripoSR, Hunyuan3D-2 multi-view), the quality and the variations per object. 3: the formats (GLB always, OBJ, STL, PLY), then Generate meshes. The pictures, re-encoded at up to 512 px, travel inside the run's own settings. The gear opens Quantization (with each model's format and size), the seed and the older live transfer. After a run: Change the model, New variations (next seeds), Other pictures. Settings go to the node named in Generator node (default generator).

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-mesh-studio` · version 1 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `status` Status | Stream | The Image to mesh generator's telemetry (mesh_status) Optional. |

## Settings

| Key | Type | Default | Description |
|---|---|---|---|
| `gen_node` Generator node | text | `"generator"` | The id of the Image to mesh generator node the Studio's settings go to |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.

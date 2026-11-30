# Your meshes: see, download, delete

Every mesh the runs made, kept across runs: a shaded preview, its size, downloads in each format, a large view, trash with Undo

Wire the Image to mesh generator's glb, exports, previews, table and telemetry. Each mesh shows its shaded preview, the model, vertices, faces and colour, and a download button per format made (GLB, OBJ, STL, PLY). Click a preview to see it large (arrows to move, Delete to trash, Esc to close). Trashed meshes stay hidden (Undo for a few seconds). While a run is building, a card follows its progress.

An [EsaSim](https://esacode.com/) blueprint block: a view that draws in the browser, in JavaScript (`frontend.js`, `function render(ctx)`).

| | |
|---|---|
| Block | `ws-your-meshes-see-download-delete` · version 3 |
| Workspace | Gianluca De Novi's workspace |
| Author | Gianluca De Novi |

## Inputs

| Port | Type | Description |
|---|---|---|
| `glb` GLB | Files (glb) | The meshes as GLB Optional. |
| `exports` Other formats | Files (obj, stl, ply) | OBJ, STL, PLY copies Optional. |
| `previews` Previews | Files (png) | <name>_preview.png Optional. |
| `table` Details | Table (csv) | models.csv Optional. |
| `live` Status | Stream | The generator's telemetry (mesh_status) Optional. |

## Use it in EsaSim

In a workspace, open **Projects > Blocks > New block**, choose this kind of block, copy the ports and settings above and paste the code; or ask an AI assistant connected to EsaSim (MCP) to create it from this folder.

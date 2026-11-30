# ── EsaSim block ──────────────────────────────────────────────────────
# Image to mesh generator (ws-image-to-mesh-generator) · version 24 · worker block, Python: def run(ctx)
# Photos to 3D meshes on an NVIDIA GPU or the CPU: TripoSR (coloured), TripoSG (sharp shape, MIT), Hunyuan3D-2 mini / Hunyuan3D-2 (detailed shape) or Hunyuan3D-2 multi-view; GLB/OBJ/STL/PLY, previews.
# Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
# Saved: 2026-11-30
#
# Inputs   ctx.inputs["id"] is a list of files: .path .name .size .read_text() .read_json()
#   images      Files (png, jpg, jpeg, webp) Images (optional) · several · optional · Pictures for a run started from the blueprint (with Run without the View on)
# Outputs  ctx.output("id", "name.ext") is the path to write; ctx.write_json / ctx.write_text
#   glb         Files (glb)               Meshes (GLB) · One GLB per object: for the 3D view and downloads
#   exports     Files (obj, stl, ply)     Other formats
#   previews    Files (png)               Previews
#   table       Table (csv)               Mesh inventory
#   metadata    Files (json)              Run metadata
#   telemetry   Live telemetry            ctx.telemetry("channel", data) while it runs
# Settings ctx.params["key"]
#   model       select    Model = "Hunyuan3D-2 mini" of TripoSR | TripoSG | Hunyuan3D-2 mini | Hunyuan3D-2 | Hunyuan3D-2 mult…
#   quality     select    Quality = "balanced" of fast | balanced | high
#   quant       select    Quantization = "Original (the model's own precision)" of Original (the model's own precision) | 8-b…
#   candidates  number    Variations per object (Hunyuan3D-2, TripoSG) = 1
#   seed        number    Seed = 1234
#   formats     text      Mesh formats = "glb,obj,stl,ply"
#   image_urls  textarea  Image links = ""
#   run_without_view bool      Run without the View = false
#   launch      bool      Requested by Mesh Studio (View only) = false
#   session     text      Upload session (View only) = ""
#   upload_manifest textarea  Upload manifest (View only) = ""
#   compact_count number    Compact upload pieces (View only) = 0
#   compact_len number    Compact upload length (View only) = 0
#   c00         textarea  Compact upload 1 (View only) = ""
#   c01         textarea  Compact upload 2 (View only) = ""
#   c02         textarea  Compact upload 3 (View only) = ""
#   c03         textarea  Compact upload 4 (View only) = ""
#   c04         textarea  Compact upload 5 (View only) = ""
#   c05         textarea  Compact upload 6 (View only) = ""
#   c06         textarea  Compact upload 7 (View only) = ""
#   c07         textarea  Compact upload 8 (View only) = ""
#   c08         textarea  Compact upload 9 (View only) = ""
#   c09         textarea  Compact upload 10 (View only) = ""
#   c10         textarea  Compact upload 11 (View only) = ""
#   c11         textarea  Compact upload 12 (View only) = ""
#   c12         textarea  Compact upload 13 (View only) = ""
#   c13         textarea  Compact upload 14 (View only) = ""
#   c14         textarea  Compact upload 15 (View only) = ""
#   c15         textarea  Compact upload 16 (View only) = ""
#   c16         textarea  Compact upload 17 (View only) = ""
#   c17         textarea  Compact upload 18 (View only) = ""
#   c18         textarea  Compact upload 19 (View only) = ""
#   c19         textarea  Compact upload 20 (View only) = ""
#   c20         textarea  Compact upload 21 (View only) = ""
#   c21         textarea  Compact upload 22 (View only) = ""
#   c22         textarea  Compact upload 23 (View only) = ""
#   c23         textarea  Compact upload 24 (View only) = ""
#   c24         textarea  Compact upload 25 (View only) = ""
#   c25         textarea  Compact upload 26 (View only) = ""
#   c26         textarea  Compact upload 27 (View only) = ""
#   c27         textarea  Compact upload 28 (View only) = ""
#   c28         textarea  Compact upload 29 (View only) = ""
#   c29         textarea  Compact upload 30 (View only) = ""
#   c30         textarea  Compact upload 31 (View only) = ""
#   c31         textarea  Compact upload 32 (View only) = ""
#   c32         textarea  Compact upload 33 (View only) = ""
#   c33         textarea  Compact upload 34 (View only) = ""
#   c34         textarea  Compact upload 35 (View only) = ""
#   c35         textarea  Compact upload 36 (View only) = ""
#   c36         textarea  Compact upload 37 (View only) = ""
#   c37         textarea  Compact upload 38 (View only) = ""
#   c38         textarea  Compact upload 39 (View only) = ""
#   c39         textarea  Compact upload 40 (View only) = ""
#   c40         textarea  Compact upload 41 (View only) = ""
#   c41         textarea  Compact upload 42 (View only) = ""
#   c42         textarea  Compact upload 43 (View only) = ""
#   c43         textarea  Compact upload 44 (View only) = ""
#   c44         textarea  Compact upload 45 (View only) = ""
#   c45         textarea  Compact upload 46 (View only) = ""
#   c46         textarea  Compact upload 47 (View only) = ""
# Runs on  Any worker, NVIDIA GPU. Return a dict to fill the "result" output.
# Packages torch, numpy, Pillow, trimesh, matplotlib (installed by the worker with pip when missing)
# EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
# ── end of EsaSim block header ────────────────────────────────────────

"""Image to mesh: photographs become 3D meshes on the machine's NVIDIA GPU, or on its CPU (slower).

Models
  TripoSR (VAST AI, MIT)                 one photo -> coloured mesh, a few seconds
  TripoSG (VAST AI, MIT, 1.5B)           one photo -> sharp shape (no colour)
  Hunyuan3D-2 mini (Tencent, 0.6B)       one photo -> detailed shape (no colour)
  Hunyuan3D-2 (Tencent, 1.1B)            one photo -> the finest Hunyuan shape (no colour)
  Hunyuan3D-2 mv (Tencent, 1.1B)         front/left/back/right photos of one object -> one shape

Pictures come from the Mesh Studio view (compactly in the run's own settings, or live in pieces as messages), from
links in Image links, or from files wired to the Images input. The model code is cloned once into the machine's cache
and run in a subprocess with the library versions it was written for (Transformers 4.45), so nothing else on the
worker changes."""
import base64
import csv
import hashlib
import io
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import threading
import time
import urllib.request

MODELS = {
    "TripoSR": {"kind": "triposr", "views": 1},
    "TripoSG": {"kind": "triposg_sg", "views": 1},
    "Hunyuan3D-2 mini": {"kind": "hunyuan", "views": 1, "repo": "tencent/Hunyuan3D-2mini",
                         "sub": "hunyuan3d-dit-v2-mini", "turbo": "hunyuan3d-dit-v2-mini-turbo"},
    "Hunyuan3D-2": {"kind": "hunyuan", "views": 1, "repo": "tencent/Hunyuan3D-2",
                    "sub": "hunyuan3d-dit-v2-0", "turbo": "hunyuan3d-dit-v2-0-turbo"},
    "Hunyuan3D-2 multi-view": {"kind": "hunyuan", "views": 4, "repo": "tencent/Hunyuan3D-2mv",
                               "sub": "hunyuan3d-dit-v2-mv", "turbo": "hunyuan3d-dit-v2-mv-turbo"},
}
ALIASES = {"Stable Fast 3D": "Hunyuan3D-2 mini"}            # removed: needs a C++/CUDA build on Windows, gated
VIEWS = ("front", "left", "back", "right")
QUALITY = {  # TripoSR marching-cubes resolution; Hunyuan steps, octree resolution, turbo; TripoSG steps, octree depth
    "fast": {"mc": 192, "steps": 5, "octree": 256, "turbo": True, "faces": 40000, "sg_steps": 25, "sg_depth": 8},
    "balanced": {"mc": 256, "steps": 30, "octree": 320, "turbo": False, "faces": 80000, "sg_steps": 50, "sg_depth": 9},
    "high": {"mc": 320, "steps": 50, "octree": 380, "turbo": False, "faces": 150000, "sg_steps": 50, "sg_depth": 9},
}
CHANNEL = "mesh_upload"
MAX_SIDE = 1024


def run(ctx):
    p = ctx.params
    hb = {"stage": "preparing", "message": "Preparing", "percent": 1}
    stop = threading.Event()

    def update(stage, msg, pct=None, **extra):
        if pct is not None:
            hb["percent"] = int(max(0, min(100, pct)))
            ctx.progress(hb["percent"], msg)
        hb.update(stage=stage, message=msg)
        ctx.log("[mesh] " + msg)
        ctx.telemetry("mesh_status", dict(stage=stage, message=msg, percent=hb["percent"], **extra))

    has_inputs = bool(ctx.inputs.get("images")) or str(p.get("image_urls") or "").strip()
    if not p.get("launch", False) and not (p.get("run_without_view") and has_inputs):
        update("idle", "Mesh Studio ready. Choose images in the View and click Generate meshes.", 100)
        return {"status": "idle"}

    def heartbeat():
        while not stop.wait(15):
            try:
                ctx.progress(hb["percent"], hb["message"])
                ctx.telemetry("mesh_status", {"stage": hb["stage"], "message": hb["message"], "percent": hb["percent"], "heartbeat": True})
            except Exception:
                pass
    threading.Thread(target=heartbeat, daemon=True).start()
    try:
        return generate(ctx, p, update)
    finally:
        stop.set()


# ------------------------------------------------------------------------------------------------ pictures
def receive_upload(ctx, p, update):
    """The View's pictures: in the run's own settings (compact upload), or a manifest in the settings and the bytes
    as messages in pieces, asking for what is missing until everything is here (the View answers each request)."""
    compact = int(p.get("compact_count") or 0)
    if compact:                                                    # the pictures came in the run's own settings
        pieces = [str(p.get("c%02d" % k) or "") for k in range(compact)]
        data, want = "".join(pieces), int(p.get("compact_len") or 0)
        if want and len(data) != want:
            sizes = sorted(set(len(x) for x in pieces[:-1])) if len(pieces) > 1 else [len(pieces[0])]
            raise RuntimeError("The compact upload arrived cut short: %d of %d characters (setting lengths seen: %s). EsaSim shortens "
                               "long run settings; tell us this number so the piece size can be lowered." % (len(data), want, sizes))
        items = json.loads(data)
        update("upload_complete", "%d picture%s received in the run's settings (compact upload)." % (len(items), "s" if len(items) != 1 else ""), 8)
        out = []
        for it in items:
            raw = str(it.get("data") or "")
            out.append({"name": str(it.get("name") or "image"), "bytes": base64.b64decode(raw.split(",", 1)[-1]),
                        "view": str(it.get("view") or ""), "object": str(it.get("object") or "")})
        return out
    session = str(p.get("session") or "")
    manifest = json.loads(str(p.get("upload_manifest") or "[]"))
    if not session or not manifest:
        return []
    total = sum(int(m["parts"]) for m in manifest)
    names = [str(m.get("name") or "") for m in manifest]
    got, stats = {}, {"messages": 0, "other_session": 0, "unreadable": 0, "kinds": set()}
    last_ask, last_diag, t0 = 0.0, time.time(), time.time()

    def fetch():
        """ctx.messages(channel) as documented; also the unfiltered queue, in case this worker names channels differently."""
        out = []
        for args in ((CHANNEL,), ()):
            try:
                r = ctx.messages(*args)
            except TypeError:
                continue
            except Exception as e:
                stats["kinds"].add("error: %s" % type(e).__name__)
                continue
            if r:
                out.extend(list(r))
        return out
    while True:
        for m in fetch():
            stats["messages"] += 1
            stats["kinds"].add(type(m).__name__)
            d = m
            if isinstance(d, dict) and isinstance(d.get("data"), dict):
                d = d["data"]
            if isinstance(d, str):
                try:
                    d = json.loads(d)
                except ValueError:
                    pass
            if not isinstance(d, dict) or "b64" not in d:
                stats["unreadable"] += 1
                continue
            if str(d.get("session")) != session:
                stats["other_session"] += 1
                continue
            try:
                got[(int(d["i"]), int(d["part"]))] = str(d["b64"])
            except (KeyError, TypeError, ValueError):
                stats["unreadable"] += 1
        missing = [[int(m["i"]), k] for m in manifest for k in range(int(m["parts"])) if (int(m["i"]), k) not in got]
        if not missing:
            break
        now = time.time()
        if now - last_ask > 3:
            last_ask = now
            update("awaiting_upload", "Waiting for the pictures from the View: %d of %d pieces" % (total - len(missing), total),
                   2 + 6 * (total - len(missing)) / max(1, total), session=session, names=names, piece=45000,
                   missing=missing[:300], received=total - len(missing), total=total)
        if now - last_diag > 30:
            last_diag = now
            ctx.log("[upload] %d message(s) seen so far (%s); %d for another upload, %d unreadable."
                    % (stats["messages"], ", ".join(sorted(stats["kinds"])) or "none", stats["other_session"], stats["unreadable"]))
        if stats["messages"] == 0 and now - t0 > 60:
            update("upload_failed", "No message from the View reached this run in 60 s. Press Generate meshes again (compact upload).", 2, session=session)
            raise RuntimeError("No message from the View reached this run in 60 s, so live transfer does not work here. Press "
                               "Generate meshes again: the View now sends the pictures in the run's own settings.")
        if now - t0 > 240:
            raise RuntimeError("The pictures did not reach this run from the View within 4 minutes (%d of %d pieces; %d message(s) "
                               "seen). Keep the View open after pressing Generate meshes." % (total - len(missing), total, stats["messages"]))
        time.sleep(0.4)
    update("upload_complete", "All %d picture%s received." % (len(manifest), "s" if len(manifest) != 1 else ""), 8, session=session)
    out = []
    for m in manifest:
        data = "".join(got[(int(m["i"]), k)] for k in range(int(m["parts"])))
        raw = base64.b64decode(data.split(",", 1)[1] if data.startswith("data:") else data)
        if m.get("sha256") and hashlib.sha256(raw).hexdigest() != m["sha256"]:
            raise RuntimeError("Picture %s arrived damaged (checksum mismatch): press Generate meshes again." % m.get("name"))
        out.append({"name": str(m.get("name") or "image_%d" % m["i"]), "bytes": raw, "view": str(m.get("view") or ""),
                    "object": str(m.get("object") or "")})
    return out


def other_pictures(ctx, p):
    out = []
    for f in ctx.inputs.get("images", []) or []:
        if re.search(r"\.(png|jpe?g|webp|bmp)$", f.name, re.I):
            with open(f.path, "rb") as fh:
                out.append({"name": f.name, "bytes": fh.read(), "view": "", "object": ""})
    for url in [u.strip() for u in str(p.get("image_urls") or "").splitlines() if u.strip()]:
        req = urllib.request.Request(url, headers={"User-Agent": "EsaSim-mesh/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            out.append({"name": url.rstrip("/").split("/")[-1].split("?")[0] or "image", "bytes": r.read(), "view": "", "object": ""})
    return out


def view_of(name):
    m = re.search(r"[_\-\s](front|left|back|right)$", pathlib.Path(name).stem, re.I)
    return m.group(1).lower() if m else ""


def object_of(name):
    stem = pathlib.Path(name).stem
    return re.sub(r"[_\-\s](front|left|back|right|side|top|bottom|view\d*)$", "", stem, flags=re.I) or stem


# ------------------------------------------------------------------------------------------------ main
def generate(ctx, p, update):
    from PIL import Image
    choice = ALIASES.get(str(p.get("model") or "TripoSR"), str(p.get("model") or "TripoSR"))
    if choice not in MODELS:
        raise ValueError("Model: one of %s." % ", ".join(MODELS))
    spec = MODELS[choice]
    quality = str(p.get("quality") or "balanced")
    q = QUALITY.get(quality, QUALITY["balanced"])
    variants = max(1, min(4, int(p.get("candidates") or 1))) if spec["kind"] in ("hunyuan", "triposg_sg") else 1
    seed0 = int(p.get("seed") or 1234)
    wanted = [x for x in (s.strip().lower() for s in str(p.get("formats") or "glb,obj,stl,ply").split(",")) if x in ("glb", "obj", "stl", "ply")] or ["glb"]
    formats = (["glb"] if "glb" not in wanted else []) + wanted          # GLB always made: the 3D view shows it; offered only if wanted

    update("preparing", "Collecting the pictures…", 2)
    pics = receive_upload(ctx, p, update) if p.get("launch") else []
    pics += other_pictures(ctx, p)
    if not pics:
        raise ValueError("No pictures: add images in the Mesh Studio view (or Image links / the Images input).")
    if len(pics) > 24:
        raise ValueError("At most 24 pictures per run.")

    work = pathlib.Path(ctx.folder) / "mesh_inputs"
    work.mkdir(parents=True, exist_ok=True)
    images = []
    for i, pic in enumerate(pics):
        im = Image.open(io.BytesIO(pic["bytes"]))
        im.load()
        im = im.convert("RGBA") if (im.mode in ("RGBA", "LA", "P") and "A" in im.convert("RGBA").getbands()) else im.convert("RGB")
        if max(im.size) > MAX_SIDE:
            s = MAX_SIDE / max(im.size)
            im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
        path = work / ("in_%02d.png" % i)
        im.save(path)
        images.append({"name": pic["name"], "path": path, "view": (pic["view"] or view_of(pic["name"])).lower(),
                       "object": pic["object"] or object_of(pic["name"]), "size": im.size})

    # objects: one per picture, or (multi-view) the pictures of one object by view
    objects = []
    if spec["views"] > 1:
        groups = {}
        for im in images:
            groups.setdefault(im["object"], []).append(im)
        for name, ims in groups.items():
            views, free = {}, [v for v in VIEWS]
            for im in ims:
                if im["view"] in VIEWS and im["view"] not in views:
                    views[im["view"]] = im
                    free.remove(im["view"])
            for im in ims:
                if im not in views.values() and free:
                    views[free.pop(0)] = im
            if "front" not in views:
                raise ValueError("Object %s has no front view: mark one of its pictures as front." % name)
            objects.append({"name": name, "views": views})
    else:
        for im in images:
            objects.append({"name": im["object"], "views": {"front": im}})
    seen = {}
    for o in objects:                                               # unique, file-safe names
        base = re.sub(r"[^A-Za-z0-9_-]+", "_", o["name"])[:40].strip("_") or "object"
        seen[base] = seen.get(base, 0) + 1
        o["safe"] = base if seen[base] == 1 else "%s_%d" % (base, seen[base])

    import torch
    if torch.cuda.is_available():
        gpu = torch.cuda.get_device_name(0)
        vram = torch.cuda.get_device_properties(0).total_memory / 1e9
        where = "%s, %.0f GB" % (gpu, vram)
    else:                                                           # no NVIDIA GPU: the CPU, in float32 (much slower)
        threads = max(1, (os.cpu_count() or 2) - 2)                 # two threads left to the worker, so it keeps answering
        torch.set_num_threads(threads)
        gpu = "CPU (%d threads)" % threads
        where = gpu + ": slower than a GPU, minutes per mesh"
        ctx.log("No NVIDIA GPU here: the model runs on the CPU in float32 (much slower; the result is the same kind of mesh).")
    update("preparing", "%d object%s with %s (%s quality) on %s." % (len(objects), "s" if len(objects) != 1 else "", choice, quality, where), 9)

    env = prepare_env(ctx, spec, update)
    out_root = pathlib.Path(ctx.folder) / "mesh_raw"
    out_root.mkdir(parents=True, exist_ok=True)
    q = dict(q)
    q["quant"] = quant_mode(p.get("quant"))
    if q["quant"] == "w4":
        ctx.log("Quantization: 4-bit is not offered for the mesh models (small, and computing in 16 or 32 bits): 8-bit weights instead.")
        q["quant"] = "w8"
    t_all = time.time()
    if spec["kind"] == "triposr":
        raw = run_triposr(ctx, env, objects, q, out_root, update)
    elif spec["kind"] == "triposg_sg":
        raw = run_triposg_sg(ctx, env, objects, q, variants, seed0, out_root, update)
    else:
        raw = run_hunyuan(ctx, env, spec, objects, q, variants, seed0, out_root, update)

    import trimesh
    rows = []
    for k, (obj, var, path, secs) in enumerate(raw):
        mesh = load_mesh(path)
        if spec["kind"] == "triposr":                               # TripoSR is Z-up, facing -X: stand it up facing +Z (glTF)
            import numpy as np
            mesh.fix_normals()
            mesh.apply_transform(trimesh.transformations.rotation_matrix(-np.pi / 2, [1, 0, 0]))
            mesh.apply_transform(trimesh.transformations.rotation_matrix(-np.pi / 2, [0, 1, 0]))
        lo, hi = mesh.bounds
        mesh.apply_translation([-(lo[0] + hi[0]) / 2, -lo[1], -(lo[2] + hi[2]) / 2])   # centred, standing on y = 0
        stem = obj["safe"] + ("_v%d" % (var + 1) if variants > 1 else "")
        files = []
        own_look = has_own_look(mesh)                               # its own colours or texture: kept; else grey satin metal
        for fmt in formats:
            target = ctx.output("glb" if fmt == "glb" else "exports", stem + "." + fmt)
            if fmt == "glb" and not own_look:
                satin_copy(mesh).export(target, file_type="glb", include_normals=True)
            else:
                mesh.export(target, file_type=fmt)
            if fmt in wanted:
                files.append(stem + "." + fmt)
        render_preview(mesh, ctx.output("previews", stem + "_preview.png"))
        row = {"object": stem, "model": choice, "views": ",".join(sorted(obj["views"])), "pictures": ";".join(v["name"] for v in obj["views"].values()),
               "variation": var + 1, "vertices": len(mesh.vertices), "faces": len(mesh.faces), "watertight": bool(mesh.is_watertight),
               "colour": "vertex colours" if getattr(mesh.visual, "kind", None) == "vertex" else "none",
               "height_units": round(float(mesh.extents[1]), 3), "seconds": round(secs, 1), "files": ";".join(files), "preview": stem + "_preview.png"}
        rows.append(row)
        ctx.telemetry("mesh_done", {"object": stem, "vertices": row["vertices"], "faces": row["faces"]})
        update("exported", "%s: %d vertices, %d faces, exported as %s." % (stem, row["vertices"], row["faces"], ", ".join(f.upper() for f in wanted)),
               90 + 9 * (k + 1) / len(raw))
    with open(ctx.output("table", "models.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    ctx.write_json("metadata", "generation.json", {"model": choice, "quality": quality, "settings": q, "variations": variants,
                                                    "seed": seed0, "gpu": gpu, "objects": rows, "total_s": round(time.time() - t_all, 1),
                                                    "licence": "TripoSR and TripoSG: MIT. Hunyuan3D-2: Tencent Hunyuan Community licence (not for use in the EU, UK or South Korea)."})
    update("done", "Finished: %d mesh%s from %d picture%s in %.0f s." % (len(rows), "es" if len(rows) != 1 else "", len(images),
                                                                        "s" if len(images) != 1 else "", time.time() - t_all), 100)
    return {"meshes": len(rows), "model": choice, "gpu": gpu}


def load_mesh(path):
    import trimesh
    asset = trimesh.load(str(path), force="scene", process=False)
    geoms = [g for g in asset.geometry.values() if isinstance(g, trimesh.Trimesh)] if hasattr(asset, "geometry") else [asset]
    if not geoms:
        raise RuntimeError("The model wrote an empty mesh (%s)." % path)
    if hasattr(asset, "dump"):
        geoms = [g for g in asset.dump() if isinstance(g, trimesh.Trimesh)] or geoms   # scene transforms applied
    return geoms[0] if len(geoms) == 1 else trimesh.util.concatenate(geoms)


# ------------------------------------------------------------------------------------------------ environments
def cache_root():
    return pathlib.Path(os.environ.get("ESASIM_MESH_REPOS", str(pathlib.Path.home() / ".cache" / "esasim-mesh")))


def short_temp(fallback):
    roots = [pathlib.Path(os.environ.get("SystemRoot", "C:/Windows")) / "Temp", pathlib.Path(os.environ.get("PUBLIC", "C:/Users/Public"))] if os.name == "nt" else [pathlib.Path("/tmp")]
    for root in roots:
        try:
            d = root / "em"
            d.mkdir(parents=True, exist_ok=True)
            probe = d / ("_probe_%d" % os.getpid())
            probe.write_text("ok")
            probe.unlink()
            return d
        except OSError:
            continue
    fallback.mkdir(parents=True, exist_ok=True)
    return fallback


def pip(ctx, args, env, cwd, timeout=1800):
    cmd = [sys.executable, "-m", "pip", "install", "--no-warn-script-location", "--disable-pip-version-check"] + args
    r = subprocess.run(cmd, cwd=str(cwd), env=env, capture_output=True, text=True, errors="replace", timeout=timeout)
    if r.returncode:
        ctx.log("[pip] " + (r.stdout[-2500:] + "\n" + r.stderr[-2500:]))
        raise RuntimeError("Installing %s failed (see the log above)." % " ".join(a for a in args if not a.startswith("-"))[:200])


def prepare_env(ctx, spec, update):
    cache = cache_root()
    cache.mkdir(parents=True, exist_ok=True)
    scratch = short_temp(cache / "tmp")
    env = dict(os.environ)
    env.update(TMP=str(scratch), TEMP=str(scratch), TMPDIR=str(scratch), PIP_USER="0", PYTHONNOUSERSITE="1",
               PYTHONIOENCODING="utf-8", HF_HUB_DISABLE_SYMLINKS_WARNING="1", PYTHONUNBUFFERED="1")
    # Transformers 4.45 for both models (their DINO/CLIP image encoders do not load with Transformers 5), isolated
    compat = cache / "hf-compat-4_45"
    if not (compat / ".ready").exists():
        update("installing", "Installing Transformers 4.45 for the mesh models (once per machine)…", 9)
        pip(ctx, ["--target", str(compat), "--no-deps", "--upgrade", "transformers==4.45.0", "tokenizers==0.20.3",
                  "huggingface-hub==0.34.0", "diffusers==0.32.2"], env, scratch, 900)
        (compat / ".ready").write_text("ok")
    deps = cache / "mesh-deps-v1"
    if not (deps / ".ready").exists():
        update("installing", "Installing the mesh libraries (once per machine, a few minutes)…", 9)
        # none of these depend on PyTorch, so pip --target does not pull a second copy of it
        pip(ctx, ["--target", str(deps), "--prefer-binary", "omegaconf==2.3.0", "einops>=0.7", "rembg", "onnxruntime",
                  "scikit-image", "trimesh", "pymeshlab", "opencv-python-headless", "pyyaml", "tqdm", "imageio", "xatlas",
                  "moderngl", "regex", "requests", "filelock", "fsspec", "packaging", "safetensors", "typing-extensions",
                  "importlib-metadata"], env, scratch)
        # accelerate declares PyTorch as a dependency: install it alone, without dependencies
        pip(ctx, ["--target", str(deps), "--no-deps", "accelerate", "psutil"], env, scratch, 600)
        (deps / ".ready").write_text("ok")
    env["PYTHONPATH"] = os.pathsep.join([str(compat), str(deps), env.get("PYTHONPATH", "")])
    env["U2NET_HOME"] = str(cache / "rembg")                       # background-removal model, kept with the rest

    if spec["kind"] == "triposr":
        repo = cache / "TripoSR"
        if not (repo / "run.py").exists():
            update("installing", "Downloading TripoSR's code…", 9)
            subprocess.run(["git", "clone", "--depth", "1", "https://github.com/VAST-AI-Research/TripoSR.git", str(repo)], check=True, timeout=300)
        patch_triposr(repo)
    elif spec["kind"] == "triposg_sg":
        repo = cache / "TripoSG"
        if not (repo / "triposg").exists():
            update("installing", "Downloading TripoSG's code…", 9)
            subprocess.run(["git", "clone", "--depth", "1", "https://github.com/VAST-AI-Research/TripoSG.git", str(repo)], check=True, timeout=300)
        patch_triposg(repo)
        extra = cache / "mesh-deps-tsg-v1"
        if not (extra / ".ready").exists():
            update("installing", "Installing TripoSG's libraries (once per machine)…", 9)
            pip(ctx, ["--target", str(extra), "--prefer-binary", "jaxtyping", "typeguard", "scipy"], env, scratch, 900)
            pip(ctx, ["--target", str(extra), "--no-deps", "peft==0.13.2"], env, scratch, 600)   # peft declares PyTorch: alone
            (extra / ".ready").write_text("ok")
        env["PYTHONPATH"] = os.pathsep.join([str(extra), env["PYTHONPATH"]])
    else:
        repo = cache / "Hunyuan3D-2"
        if not (repo / "hy3dgen").exists():
            update("installing", "Downloading Hunyuan3D-2's code…", 9)
            subprocess.run(["git", "clone", "--depth", "1", "https://github.com/Tencent-Hunyuan/Hunyuan3D-2.git", str(repo)], check=True, timeout=300)
        env["HY3DGEN_MODELS"] = str(cache / "hy3dgen-models")
    env["ESASIM_REPO"] = str(repo)
    check = "import skimage.measure, einops, omegaconf, rembg, trimesh, transformers; assert transformers.__version__ == '4.45.0', transformers.__version__"
    if spec["kind"] == "hunyuan":
        check = "import sys; sys.path.insert(0, %r); " % str(repo) + check + "; import pymeshlab, cv2, diffusers; from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline"
    elif spec["kind"] == "triposg_sg":
        check = "import sys; sys.path.insert(0, %r); " % str(repo) + check + "; import pymeshlab, scipy.ndimage, diffusers; from triposg.pipelines.pipeline_triposg import TripoSGPipeline"
    r = subprocess.run([sys.executable, "-c", check], cwd=str(repo), env=env, capture_output=True, text=True, errors="replace", timeout=300)
    if r.returncode:
        ctx.log("[setup] " + r.stderr[-2500:])
        raise RuntimeError("The %s environment does not import cleanly (see the log above)." % {"triposr": "TripoSR", "triposg_sg": "TripoSG"}.get(spec["kind"], "Hunyuan3D-2"))
    update("ready", "Model code and libraries ready.", 10)
    return env


def patch_triposg(repo):
    """TripoSG imports diso (a CUDA build) for its flash decoder only; the runner uses the hierarchical decoder
    (scikit-image's marching cubes), so the import becomes optional and nothing needs compiling on Windows."""
    f = repo / "triposg" / "inference_utils.py"
    src = f.read_text(encoding="utf-8")
    old = "from diso import DiffDMC\n"
    if old in src and "except Exception:\n    DiffDMC = None" not in src:
        f.write_text(src.replace(old, "try:\n    from diso import DiffDMC\nexcept Exception:\n    DiffDMC = None\n", 1), encoding="utf-8")


def patch_triposr(repo):
    """TripoSR's torchmcubes does not build on Windows: use scikit-image's marching cubes (same surface)."""
    iso = repo / "tsr" / "models" / "isosurface.py"
    src = iso.read_text(encoding="utf-8")
    if "from torchmcubes import marching_cubes" not in src:
        # an earlier patch kept torchmcubes' axis swap, which mirrors scikit-image's output: take it out
        swap = "        v_pos = v_pos[..., [2, 1, 0]]\n"
        if "density = level.detach()" in src and swap in src:
            iso.write_text(src.replace(swap, "", 1), encoding="utf-8")
        return
    src = src.replace("from torchmcubes import marching_cubes", "from skimage.measure import marching_cubes")
    old = """        try:
            v_pos, t_pos_idx = self.mc_func(level.detach(), 0.0)
        except AttributeError:
            print("torchmcubes was not compiled with CUDA support, use CPU version instead.")
            v_pos, t_pos_idx = self.mc_func(level.detach().cpu(), 0.0)
        v_pos = v_pos[..., [2, 1, 0]]
        v_pos = v_pos / (self.resolution - 1.0)
        return v_pos.to(level.device), t_pos_idx.to(level.device)"""
    new = """        density = level.detach().float().cpu().numpy()
        v_pos, t_pos_idx, _, _ = self.mc_func(density, level=0.0)
        v_pos = torch.as_tensor(v_pos.copy(), dtype=torch.float32, device=level.device)
        t_pos_idx = torch.as_tensor(t_pos_idx.copy(), dtype=torch.long, device=level.device)
        v_pos = v_pos / (self.resolution - 1.0)          # scikit-image already returns (i, j, k): no axis swap
        return v_pos, t_pos_idx"""
    if old not in src:
        raise RuntimeError("TripoSR's isosurface code changed upstream: the Windows patch cannot be applied.")
    iso.write_text(src.replace(old, new), encoding="utf-8")


def stream(ctx, cmd, env, cwd, on_line):
    proc = subprocess.Popen(cmd, cwd=str(cwd), env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace", bufsize=1)
    tail = []
    for line in proc.stdout:
        line = line.rstrip()
        if not line:
            continue
        tail = (tail + [line])[-15:]
        if line.startswith("ESASIM quant "):
            ctx.log(line[13:])
            continue
        on_line(line)
    rc = proc.wait()
    if rc:
        for t in tail:
            ctx.log("[model] " + t[:400])
        raise RuntimeError("The model stopped with exit code %d: %s" % (rc, tail[-1][:300] if tail else ""))


# ------------------------------------------------------------------------------------------------ TripoSR
def run_triposr(ctx, env, objects, q, out_root, update):
    repo = pathlib.Path(env["ESASIM_REPO"])
    paths = [str(o["views"]["front"]["path"]) for o in objects]
    cmd = [sys.executable, str(repo / "run.py")] + paths + ["--output-dir", str(out_root), "--model-save-format", "glb",
                                                            "--mc-resolution", str(q["mc"]), "--foreground-ratio", "0.85"]
    if q.get("quant"):                                                # the same run.py, its model quantized as it loads
        runner = out_root / "tsr_quant_run.py"
        runner.write_text(QUANT_SRC + TSR_RUNNER, encoding="utf-8")
        cmd = [sys.executable, str(runner), q["quant"], str(repo / "run.py")] + cmd[2:]
    update("generating", "TripoSR: %d picture%s (background removal, then reconstruction)…" % (len(paths), "s" if len(paths) != 1 else ""), 12)
    t0, state = time.time(), {"n": 0}

    def on_line(line):
        low = line.lower()
        if "exporting mesh" in low or "extracting mesh" in low:
            state["n"] += 1 if "exporting" in low else 0
            update("generating", "TripoSR: %s" % line.split(" - ")[-1][:120], 12 + 76 * state["n"] / max(1, len(paths)))
        elif "error" in low or "traceback" in low:
            ctx.log("[model] " + line[:400])
    stream(ctx, cmd, env, repo, on_line)
    secs = (time.time() - t0) / max(1, len(paths))
    out = []
    for i, o in enumerate(objects):
        f = out_root / str(i) / "mesh.glb"
        if not f.exists():
            raise RuntimeError("TripoSR produced no mesh for %s." % o["name"])
        out.append((o, 0, f, secs))
    return out


# ------------------------------------------------------------------------------------------------ Hunyuan3D-2
QUANT_SRC = r'''import os
# ---------------------------------------------------------------- quantization (shared by EsaSim's generative blocks)
# Original: the model as published. 8-bit dynamic: Linear layers with int8 weights, activations quantized on the fly
# (torchao; PyTorch's own on a CPU without it). 8-bit weights / 4-bit weights: weight-only (torchao; 4-bit on NVIDIA only).
# Small parts (under 30M parameters) and decoders (VAE, vocoder) stay as they are.
QUANT_ORIGINAL = "Original (the model's own precision)"
QUANT_OPTIONS = [QUANT_ORIGINAL, "8-bit dynamic (weights and activations)", "8-bit weights", "4-bit weights (NVIDIA GPU)"]


def quant_mode(value):
    s = str(value or "").strip().lower()
    if s.startswith("8-bit dyn") or s in ("dyn8", "int8 dynamic", "dynamic"):
        return "dyn8"
    if s.startswith("8") or s in ("w8", "int8"):
        return "w8"
    if s.startswith("4") or s in ("w4", "int4", "nf4"):
        return "w4"
    return None


QUANT_NAMES = {"dyn8": "8-bit dynamic", "w8": "8-bit weights", "w4": "4-bit weights"}


def quant_dtype(torch, mode, kind, dtype):
    """The dtype to load the model in: 4-bit weights on an NVIDIA GPU compute in bfloat16."""
    return torch.bfloat16 if mode == "w4" and kind == "nvidia" else dtype


def _torchao(ctx):
    """torchao in a folder of its own (no dependencies: it never changes this worker's torch), installed once."""
    import importlib
    import subprocess
    import sys
    try:
        import torchao  # noqa: F401
        from torchao.quantization import quantize_  # noqa: F401
        return True
    except Exception:
        pass
    try:
        from importlib.metadata import version
        tv = version("torch")
    except Exception:
        tv = "unknown"
    base = os.environ.get("ESASIM_DATA_DIR") or os.environ.get("HF_HOME") or os.path.expanduser("~")
    folder = os.path.join(base, "esasim-torchao", "torch-" + "".join(c if c.isalnum() or c == "." else "-" for c in tv))
    marker = os.path.join(folder, ".ready")
    if not os.path.exists(marker):
        ctx.log("Installing torchao for quantization (once per worker)...")
        os.makedirs(folder, exist_ok=True)
        r = subprocess.run([sys.executable, "-m", "pip", "install", "--upgrade", "--disable-pip-version-check", "--no-input",
                            "--prefer-binary", "--target", folder, "--no-deps", "torchao"], capture_output=True, text=True,
                           encoding="utf-8", errors="replace")
        if r.returncode != 0:
            ctx.log("torchao could not be installed: %s" % ((r.stderr or r.stdout).strip().splitlines() or ["?"])[-1][:300])
            return False
        open(marker, "w").close()
    if folder not in sys.path:
        sys.path.insert(0, folder)
    try:
        importlib.invalidate_caches()
        import torchao  # noqa: F401
        from torchao.quantization import quantize_  # noqa: F401
        return True
    except Exception as e:
        ctx.log("torchao does not load with this torch (%s): %s" % (tv, str(e).splitlines()[0][:300] if str(e) else type(e).__name__))
        return False


def _ao_config(mode):
    from torchao import quantization as q
    names = {"dyn8": ("Int8DynamicActivationInt8WeightConfig", "int8_dynamic_activation_int8_weight"),
             "w8": ("Int8WeightOnlyConfig", "int8_weight_only"), "w4": ("Int4WeightOnlyConfig", "int4_weight_only")}[mode]
    for n in names:
        f = getattr(q, n, None)
        if f is None:
            continue
        if mode != "w4":
            return f()
        try:                                                    # tinygemm: CUDA, bfloat16, no extra package
            return f(group_size=128, int4_packing_format="tile_packed_to_4d")
        except TypeError:
            return f(group_size=128)
    raise RuntimeError("this torchao has no %s" % names[0])


def _quantize_on_gpu(torch, m, cfg):
    """4-bit: each group of Linear layers brought to the GPU in bfloat16 and quantized there, one group at a time (no
    full-size copy of the model on the GPU); then the rest of the module follows."""
    from torchao.quantization import quantize_
    lin = torch.nn.Linear
    for parent in list(m.modules()):
        kids = [c for c in parent.children() if type(c) is lin]
        if not kids:
            continue
        for c in kids:
            c.to(device="cuda", dtype=torch.bfloat16)
        quantize_(parent, cfg, filter_fn=lambda mod, fqn: type(mod) is lin and "." not in fqn)
    m.to(device="cuda", dtype=torch.bfloat16)


def _tensor_bytes(t):
    """Bytes of a tensor; a quantized tensor subclass (torchao) counts the tensors it is made of."""
    flat = getattr(t, "__tensor_flatten__", None)
    if flat is not None and type(t).__name__ not in ("Tensor", "Parameter"):
        try:
            names = flat()[0]
            return sum(_tensor_bytes(getattr(t, a)) for a in names if getattr(t, a, None) is not None)
        except Exception:
            pass
    return t.numel() * t.element_size()


def module_bytes(m):
    """Memory of a module's weights as they are now (quantized weights count their packed size)."""
    total = sum(_tensor_bytes(t) for t in list(m.parameters()) + list(m.buffers()))
    for sub in m.modules():                                     # torch.ao dynamic Linear: packed int8 weights
        pk = getattr(sub, "_packed_params", None)
        if pk is not None:
            try:
                w, b = pk._weight_bias()
                total += w.numel() + (b.numel() * b.element_size() if b is not None else 0)
            except Exception:
                pass
    return total


def quantize_parts(ctx, torch, parts, mode, kind):
    """Quantize the large parts of a model in place. parts: [(name, module)]; kind: nvidia, cpu or tenstorrent.
    Returns (mode used or None, bytes before, bytes after). Everything that cannot be done is said in the log."""
    if not mode:
        return None, 0, 0
    if kind == "tenstorrent":
        ctx.log("Quantization: not on the Tenstorrent chip yet; the model runs as it is.")
        return None, 0, 0
    if mode == "w4" and kind != "nvidia":
        ctx.log("Quantization: 4-bit weights need an NVIDIA GPU; on this %s, 8-bit weights instead." % kind.upper())
        mode = "w8"
    big = [(n, m) for n, m in parts if m is not None and isinstance(m, torch.nn.Module)
           and sum(p.numel() for p in m.parameters()) >= 30e6]
    if not big:
        ctx.log("Quantization: no part of this model is large enough to be worth it; it runs as it is.")
        return None, 0, 0
    before = sum(module_bytes(m) for _, m in big)
    if mode == "w4":                                            # 4-bit weights must stay on the GPU: do they fit?
        try:
            free = torch.cuda.mem_get_info()[0]
            need = sum(sum(p.numel() for p in m.parameters()) for _, m in big) * 0.6
            if need > free * 0.85:
                ctx.log("Quantization: in 4-bit the model would take about %.1f GB of the GPU's %.1f GB free, and 4-bit weights cannot be "
                        "offloaded: 8-bit weights instead (they can take turns on the GPU)." % (need / 1e9, free / 1e9))
                mode = "w8"
        except Exception:
            pass
    use_ao = _torchao(ctx)
    if not use_ao:
        if kind == "cpu":
            if mode != "dyn8":
                ctx.log("Quantization: torchao is not available; 8-bit dynamic (PyTorch's own) instead.")
            mode, use_ao = "dyn8", False
        else:
            ctx.log("Quantization: torchao is not available on this worker; the model runs as it is.")
            return None, 0, 0
    import warnings
    warnings.filterwarnings("ignore", message=".*(quantiz|deprecat|tensor.detach).*")
    side = ("attn2.to_k", "attn2.to_v", "cross_attn", "cross_attention", "context", "cond", "text")
    reads = lambda fqn: any(k in fqn.lower() for k in side)                 # noqa: E731  layers that read the conditioning
    done = []
    for name, m in big:
        n = sum(p.numel() for p in m.parameters())
        try:
            if not use_ao:
                if any(p.dtype != torch.float32 for p in m.parameters()):
                    m.float()                                   # torch.ao dynamic quantization takes float32 Linear layers
                torch.ao.quantization.quantize_dynamic(m, {torch.nn.Linear}, dtype=torch.qint8, inplace=True)
            elif mode == "dyn8":                                # conditioning readers: weights only (int8 would clip its outliers)
                from torchao.quantization import quantize_
                quantize_(m, _ao_config("w8"), filter_fn=lambda mod, fqn: type(mod) is torch.nn.Linear and reads(fqn))
                quantize_(m, _ao_config("dyn8"), filter_fn=lambda mod, fqn: type(mod) is torch.nn.Linear and not reads(fqn))
            else:
                from torchao.quantization import quantize_
                if mode == "w4":
                    try:
                        _quantize_on_gpu(torch, m, _ao_config("w4"))
                    except Exception as e:
                        ctx.log("Quantization: 4-bit is not available here (%s): 8-bit weights for %s." % (str(e).splitlines()[0][:160] if str(e) else type(e).__name__, name))
                        quantize_(m, _ao_config("w8"))
                else:
                    quantize_(m, _ao_config(mode))
            done.append("%s %.2fB" % (name, n / 1e9))
        except Exception as e:
            ctx.log("Quantization: %s stays as it is (%s: %s)." % (name, type(e).__name__, str(e).splitlines()[0][:200] if str(e) else ""))
    after = sum(module_bytes(m) for _, m in big)
    if not done:
        return None, before, before
    ctx.log("Quantization: %s on %s: %.2f GB -> %.2f GB." % (QUANT_NAMES[mode], ", ".join(done), before / 1e9, after / 1e9))
    return mode, before, after
'''
exec(compile(QUANT_SRC, "quantization", "exec"), globals())   # quant_mode() and the rest, here too


TSR_RUNNER = r'''
import runpy, sys, torch
mode, script = sys.argv[1], sys.argv[2]
sys.argv = [script] + sys.argv[3:]
sys.path.insert(0, os.path.dirname(script))
from tsr.system import TSR
_orig = TSR.from_pretrained
class _Log:
    @staticmethod
    def log(t):
        print("ESASIM quant " + t, flush=True)
def _quantized(*a, **k):
    m = _orig(*a, **k)
    quantize_parts(_Log, torch, [("image encoder", getattr(m, "image_tokenizer", None)), ("backbone", getattr(m, "backbone", None))],
                   mode, "nvidia" if torch.cuda.is_available() else "cpu")
    return m
TSR.from_pretrained = _quantized
runpy.run_path(script, run_name="__main__")
'''


HY_RUNNER = r'''
import json, os, sys, time
cfg = json.load(open(sys.argv[1], encoding="utf-8"))
sys.path.insert(0, cfg["repo"])
import torch
from PIL import Image
from hy3dgen.rembg import BackgroundRemover
from hy3dgen.shapegen import Hunyuan3DDiTFlowMatchingPipeline, FloaterRemover, DegenerateFaceRemover, FaceReducer
print("ESASIM loading", cfg["model"], cfg["subfolder"], flush=True)
DEV = "cuda" if torch.cuda.is_available() else "cpu"
if DEV == "cpu":
    torch.set_num_threads(max(1, (os.cpu_count() or 2) - 2))
pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(cfg["model"], subfolder=cfg["subfolder"], use_safetensors=True, device=DEV,
                                                        dtype=torch.float16 if DEV == "cuda" else torch.float32)
if cfg.get("flashvdm") and DEV == "cuda":
    try:
        pipe.enable_flashvdm()
    except Exception as e:
        print("ESASIM note FlashVDM unavailable:", e, flush=True)
if cfg.get("quant"):
    class _Log:
        @staticmethod
        def log(t):
            print("ESASIM quant " + t, flush=True)
    quantize_parts(_Log, torch, [("shape model", getattr(pipe, "model", None)), ("image encoder", getattr(pipe, "conditioner", None))], cfg["quant"], "nvidia" if DEV == "cuda" else "cpu")
rembg = BackgroundRemover()
def prep(path):
    im = Image.open(path)
    if im.mode == "RGBA" and im.getchannel("A").getextrema()[0] < 250:
        return im                                # already cut out
    return rembg(im.convert("RGB"))
for n, job in enumerate(cfg["jobs"]):
    views = {k: prep(v) for k, v in job["views"].items()}
    image = views if cfg["multiview"] else views["front"]
    t0 = time.time()
    mesh = pipe(image=image, num_inference_steps=cfg["steps"], octree_resolution=cfg["octree"], num_chunks=cfg["chunks"],
                generator=torch.manual_seed(job["seed"]), output_type="trimesh")[0]
    mesh = FloaterRemover()(mesh)
    mesh = DegenerateFaceRemover()(mesh)
    mesh = FaceReducer()(mesh, max_facenum=cfg["faces"])
    mesh.export(job["out"])
    print("ESASIM done %d %.1f" % (n, time.time() - t0), flush=True)
    torch.cuda.empty_cache()
'''


def run_hunyuan(ctx, env, spec, objects, q, variants, seed0, out_root, update):
    repo = pathlib.Path(env["ESASIM_REPO"])
    jobs, index = [], []
    for o in objects:
        for v in range(variants):
            out = out_root / ("%s_%d.glb" % (o["safe"], v))
            jobs.append({"views": {k: str(im["path"]) for k, im in o["views"].items()}, "seed": seed0 + v, "out": str(out)})
            index.append((o, v, out))
    _t = __import__("torch")
    vram = _t.cuda.get_device_properties(0).total_memory / 1e9 if _t.cuda.is_available() else 0
    cfg = {"repo": str(repo), "model": spec["repo"], "subfolder": spec["turbo"] if q["turbo"] else spec["sub"], "flashvdm": q["turbo"],
           "multiview": spec["views"] > 1, "steps": q["steps"], "octree": q["octree"], "faces": q["faces"],
           "chunks": 20000 if vram >= 10 or not vram else 8000, "jobs": jobs, "quant": q.get("quant")}
    cfg_path = out_root / "hy3d_jobs.json"
    cfg_path.write_text(json.dumps(cfg), encoding="utf-8")
    script = out_root / "hy3d_run.py"
    script.write_text(QUANT_SRC + HY_RUNNER, encoding="utf-8")
    update("loading", "Loading %s (the first time downloads it from Hugging Face, a few GB)…" % spec["repo"], 12)
    times, state = {}, {"done": 0}

    def on_line(line):
        if line.startswith("ESASIM done"):
            _, _, n, secs = line.split()
            times[int(n)] = float(secs)
            state["done"] += 1
            update("generating", "Shape %d of %d done (%.0f s)." % (state["done"], len(jobs), float(secs)), 15 + 75 * state["done"] / len(jobs))
        elif line.startswith("ESASIM"):
            update("loading" if "loading" in line else "generating", line[7:][:160], None)
            if "loading" in line:
                update("generating", "Generating shape 1 of %d…" % len(jobs), 15)
        elif "Traceback" in line or "Error" in line:
            ctx.log("[model] " + line[:400])
    stream(ctx, [sys.executable, str(script), str(cfg_path)], env, repo, on_line)
    return [(o, v, out, times.get(i, 0.0)) for i, (o, v, out) in enumerate(index)]


# ------------------------------------------------------------------------------------------------ TripoSG
TSG_RUNNER = r'''
import json, os, sys, time
cfg = json.load(open(sys.argv[1], encoding="utf-8"))
sys.path.insert(0, cfg["repo"])
import numpy as np
import torch
import trimesh
from PIL import Image
from huggingface_hub import snapshot_download
from triposg.pipelines.pipeline_triposg import TripoSGPipeline
print("ESASIM loading VAST-AI/TripoSG", flush=True)
weights = snapshot_download(repo_id="VAST-AI/TripoSG", local_dir=cfg["weights"])
DEV = "cuda" if torch.cuda.is_available() else "cpu"
if DEV == "cpu":
    torch.set_num_threads(max(1, (os.cpu_count() or 2) - 2))
pipe = TripoSGPipeline.from_pretrained(weights).to(DEV, torch.float16 if DEV == "cuda" else torch.float32)
if cfg.get("quant"):
    class _Log:
        @staticmethod
        def log(t):
            print("ESASIM quant " + t, flush=True)
    quantize_parts(_Log, torch, [("shape model", getattr(pipe, "transformer", None)), ("image encoder", getattr(pipe, "image_encoder_dinov2", None))],
                   cfg["quant"], "nvidia" if DEV == "cuda" else "cpu")
_session = []
def cutout(path):
    im = Image.open(path)
    if im.mode == "RGBA" and im.getchannel("A").getextrema()[0] < 250:
        return im                                # already cut out
    from rembg import remove, new_session
    if not _session:
        _session.append(new_session("u2net"))
    return remove(im.convert("RGB"), session=_session[0])
def prep(path):
    """The object on white, centred in a square, filling about 90 percent of it (as TripoSG was trained)."""
    im = cutout(path).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox() or (0, 0, im.width, im.height)
    im = im.crop(box)
    side = int(max(im.size) / 0.9) + 2
    canvas = Image.new("RGBA", (side, side), (255, 255, 255, 255))
    canvas.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    return canvas.convert("RGB").resize((512, 512), Image.LANCZOS)
def tidy(mesh, faces):
    parts = mesh.split(only_watertight=False)
    if len(parts) > 1:                           # loose floaters: keep the parts with at least 1 percent of the faces
        big = [p for p in parts if len(p.faces) >= 0.01 * len(mesh.faces)]
        mesh = trimesh.util.concatenate(big or [max(parts, key=lambda p: len(p.faces))])
    if len(mesh.faces) > faces:
        import pymeshlab
        ms = pymeshlab.MeshSet()
        ms.add_mesh(pymeshlab.Mesh(vertex_matrix=np.asarray(mesh.vertices, dtype=np.float64), face_matrix=np.asarray(mesh.faces, dtype=np.int32)))
        ms.meshing_merge_close_vertices()
        ms.meshing_decimation_quadric_edge_collapse(targetfacenum=int(faces))
        cm = ms.current_mesh()
        mesh = trimesh.Trimesh(cm.vertex_matrix(), cm.face_matrix())
    return mesh
for n, job in enumerate(cfg["jobs"]):
    image = prep(job["views"]["front"])
    t0 = time.time()
    with torch.no_grad():
        out = pipe(image=image, generator=torch.Generator(device=DEV).manual_seed(job["seed"]), num_inference_steps=cfg["steps"],
                   guidance_scale=7.0, use_flash_decoder=False, dense_octree_depth=8, hierarchical_octree_depth=cfg["depth"]).samples[0]
    mesh = trimesh.Trimesh(np.asarray(out[0], dtype=np.float32), np.ascontiguousarray(out[1]))
    mesh = tidy(mesh, cfg["faces"])
    mesh.export(job["out"])
    print("ESASIM done %d %.1f" % (n, time.time() - t0), flush=True)
    torch.cuda.empty_cache()
'''


def run_triposg_sg(ctx, env, objects, q, variants, seed0, out_root, update):
    repo = pathlib.Path(env["ESASIM_REPO"])
    jobs, index = [], []
    for o in objects:
        for v in range(variants):
            out = out_root / ("%s_%d.glb" % (o["safe"], v))
            jobs.append({"views": {"front": str(o["views"]["front"]["path"])}, "seed": seed0 + v, "out": str(out)})
            index.append((o, v, out))
    cfg = {"repo": str(repo), "weights": str(cache_root() / "triposg-weights"), "steps": q["sg_steps"], "depth": q["sg_depth"],
           "faces": q["faces"], "jobs": jobs, "quant": q.get("quant")}
    cfg_path = out_root / "tsg_jobs.json"
    cfg_path.write_text(json.dumps(cfg), encoding="utf-8")
    script = out_root / "tsg_run.py"
    script.write_text(QUANT_SRC + TSG_RUNNER, encoding="utf-8")
    update("loading", "Loading TripoSG (the first time downloads it from Hugging Face, about 8 GB)…", 12)
    times, state = {}, {"done": 0}

    def on_line(line):
        if line.startswith("ESASIM done"):
            _, _, n, secs = line.split()
            times[int(n)] = float(secs)
            state["done"] += 1
            update("generating", "Shape %d of %d done (%.0f s)." % (state["done"], len(jobs), float(secs)), 15 + 75 * state["done"] / len(jobs))
        elif line.startswith("ESASIM"):
            update("loading" if "loading" in line else "generating", line[7:][:160], None)
            if "loading" in line:
                update("generating", "Generating shape 1 of %d…" % len(jobs), 15)
        elif "Traceback" in line or "Error" in line:
            ctx.log("[model] " + line[:400])
    stream(ctx, [sys.executable, str(script), str(cfg_path)], env, repo, on_line)
    return [(o, v, out, times.get(i, 0.0)) for i, (o, v, out) in enumerate(index)]


# ------------------------------------------------------------------------------------------------ preview
SATIN = {"base": (0.47, 0.49, 0.52), "metallic": 0.85, "roughness": 0.42}


def has_own_look(mesh):
    """True when the mesh brings its own colours or texture (TripoSR vertex colours, a textured GLB)."""
    vis = getattr(mesh, "visual", None)
    kind = getattr(vis, "kind", None)
    if kind == "texture":
        return True
    if kind in ("vertex", "face"):
        try:
            import numpy as np
            c = np.asarray(vis.vertex_colors if kind == "vertex" else vis.face_colors)[:, :3].astype(float)
            return float(c.std(0).max()) > 1.0                       # one flat default colour is not a look of its own
        except Exception:
            return True
    return False


def satin_copy(mesh):
    """The mesh with a grey satin-metal PBR material, for GLB: any glTF viewer shows it as brushed grey metal."""
    import trimesh
    m = mesh.copy()
    r, g, b = SATIN["base"]
    mat = trimesh.visual.material.PBRMaterial(name="satin_metal", baseColorFactor=[int(r * 255), int(g * 255), int(b * 255), 255],
                                              metallicFactor=SATIN["metallic"], roughnessFactor=SATIN["roughness"], doubleSided=True)
    m.visual = trimesh.visual.TextureVisuals(material=mat)
    return m


def render_preview(mesh, path, size=640):
    """A shaded picture of the mesh from three quarters, drawn with Matplotlib (no OpenGL on a service account).
    Meshes without colours of their own are drawn as grey satin metal; coloured or textured ones in their colours."""
    import numpy as np
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.collections import PolyCollection
    own = has_own_look(mesh)
    v = np.asarray(mesh.vertices, dtype=float)
    f = np.asarray(mesh.faces)
    if len(f) > 250000:                                              # very dense meshes: simplify the picture only
        try:
            m2 = mesh.simplify_quadric_decimation(face_count=200000)
            v, f = np.asarray(m2.vertices, dtype=float), np.asarray(m2.faces)
            mesh = m2
        except Exception:
            pass
    v = v - (v.min(0) + v.max(0)) / 2
    az, el = np.radians(35), np.radians(20)
    ry = np.array([[np.cos(az), 0, np.sin(az)], [0, 1, 0], [-np.sin(az), 0, np.cos(az)]])
    rx = np.array([[1, 0, 0], [0, np.cos(el), -np.sin(el)], [0, np.sin(el), np.cos(el)]])
    p = v @ ry.T @ rx.T
    tri = p[f]
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    try:                                                             # smooth: the vertex normals of each face, averaged
        vn = np.asarray(mesh.vertex_normals, dtype=float) @ ry.T @ rx.T
        ns = vn[f].mean(1)
        ns /= np.linalg.norm(ns, axis=1, keepdims=True) + 1e-12
        ok = (np.sum(ns * n, axis=1) > 0.96)[:, None]                # keep real edges (box corners) sharp
        ok2 = (np.sum(ns * n, axis=1) < -0.96)[:, None]
        n = np.where(ok, ns, np.where(ok2, -ns, n))
    except Exception:
        pass
    n *= np.where(n[:, 2:3] < 0, -1.0, 1.0)                         # two-sided: every face turned to the camera (+z)
    V = np.array([0.0, 0.0, 1.0])

    def unit(x):
        x = np.asarray(x, dtype=float)
        return x / np.linalg.norm(x)
    key, fill, rim = unit([0.45, 0.65, 0.6]), unit([-0.7, 0.15, 0.45]), unit([-0.2, 0.5, -0.85])
    dk, df = np.clip(n @ key, 0, 1), np.clip(n @ fill, 0, 1)
    base = None
    if own:
        try:
            vc = mesh.visual.to_color().vertex_colors if mesh.visual.kind == "texture" else (
                mesh.visual.vertex_colors if mesh.visual.kind == "vertex" else None)
            if vc is not None and len(vc) == len(mesh.vertices):
                base = np.asarray(vc, dtype=float)[f][:, :, :3].mean(1) / 255.0
            elif mesh.visual.kind == "face":
                base = np.asarray(mesh.visual.face_colors, dtype=float)[:len(f), :3] / 255.0
        except Exception:
            base = None
    if base is not None:                                             # its own colours: soft light, a faint sheen
        h = unit(key + V)
        col = base * (0.35 + 0.55 * dk + 0.18 * df)[:, None] + 0.08 * (np.clip(n @ h, 0, 1) ** 20)[:, None]
    else:                                                            # grey satin metal
        metal = np.array(SATIN["base"])
        R = 2 * (n @ V)[:, None] * n - V                             # reflected view ray: a soft studio around the object
        env = 0.30 + 0.55 * np.clip(0.5 + 0.5 * R[:, 1], 0, 1) ** 1.6 + 0.15 * np.clip(R[:, 0], 0, 1)
        hk, hf = unit(key + V), unit(fill + V)
        spec = 0.55 * np.clip(n @ hk, 0, 1) ** 28 + 0.18 * np.clip(n @ hf, 0, 1) ** 16   # broad highlights: satin, not mirror
        rimv = 0.18 * np.clip(1 - n @ V, 0, 1) ** 3 * np.clip(n @ rim + 0.4, 0, 1)
        shade = 0.30 + 0.55 * dk + 0.20 * df + 0.30 * env
        col = metal * shade[:, None] + (spec + rimv)[:, None] * np.array([0.95, 0.97, 1.0])
    col = np.clip(col, 0, 1)
    order = np.argsort(tri[:, :, 2].mean(1))                        # far to near
    fig = plt.figure(figsize=(size / 100, size / 100), dpi=100)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.add_collection(PolyCollection(tri[order][:, :, :2], facecolors=col[order], edgecolors=col[order], linewidths=0.15))
    span = max(np.ptp(p[:, 0]), np.ptp(p[:, 1])) * 0.56 + 1e-6
    cx, cy = (p[:, 0].min() + p[:, 0].max()) / 2, (p[:, 1].min() + p[:, 1].max()) / 2
    ax.set_xlim(cx - span, cx + span)
    ax.set_ylim(cy - span, cy + span)
    ax.set_aspect("equal")
    ax.axis("off")
    fig.patch.set_facecolor("#eef2f6")
    fig.savefig(path, facecolor=fig.get_facecolor())
    plt.close(fig)

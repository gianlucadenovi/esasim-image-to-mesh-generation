// ── EsaSim block ──────────────────────────────────────────────────────
// Mesh Studio (ws-mesh-studio) · version 5 · view, JavaScript: function render(ctx)
// Photos to 3D meshes in three steps (pictures, model and quality, files), a gear for quantization and seed, a run screen with rings around the logo
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   status      Stream                    Status · optional · The Image to mesh generator's telemetry (mesh_status)
// Settings ctx.params.key
//   gen_node    text      Generator node = "generator"
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Mesh Studio: photos to 3D meshes in three steps, on a blue spotlight. 1 the pictures (one object, or one object seen
 * from several sides), 2 the quality and variations, 3 the files to make, then Generate: the pictures travel inside the
 * run's own settings (packed ahead, so the click starts the run at once; the older live transfer stays as a fallback).
 * A gear opens the model, its quantization, the seed and the transfer; a run screen follows the run with wavy rings around the logo.
 * The meshes themselves are in 2 - Your meshes. Only ASCII in this file: special characters are entities or fromCharCode. */
function render(ctx) {
  var GEN = ctx.params.gen_node || 'generator';
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230), TIMES = U(215);
  try { if (ctx.keepAcrossRuns) ctx.keepAcrossRuns(); } catch (e) {}
  try { if (window.__meshStudio) window.__meshStudio.dispose(); } catch (e) {}
  var timers = [], alive = true;

  // ---------- catalogues
  var MODELS = [
    { id: 'Hunyuan3D-2 mini', name: 'Hunyuan3D-2 mini', size: '0.6B', tag: 'Detailed shape, light', note: 'Fine geometry from one photo, no colour. Several pictures make several separate meshes.', hw: 'GPU 6 GB', lic: 'Tencent Hunyuan Community (not EU, UK, South Korea)', fmt: 'FP16', bytes: 2, parts: [[0.6, 0.95], [0.3, 0.97]], rest: 0.1, multi: false, vars: true, ql: ['turbo 5 steps', '30 steps', '50 steps, finer'], qn: 'small' },
    { id: 'Hunyuan3D-2', name: 'Hunyuan3D-2', size: '1.1B', tag: 'Finest Hunyuan shape', note: 'The full Hunyuan3D-2 shape model: more detail than mini, a little slower. No colour.', hw: 'GPU 8 GB', lic: 'Tencent Hunyuan Community (not EU, UK, South Korea)', fmt: 'FP16', bytes: 2, parts: [[1.1, 0.95], [0.3, 0.97]], rest: 0.1, multi: false, vars: true, ql: ['turbo 5 steps', '30 steps', '50 steps, finer'], qn: 'fits' },
    { id: 'TripoSG', name: 'TripoSG', size: '1.5B', tag: 'Sharp shape, MIT licence', note: 'VAST AI\'s shape model: crisp edges and thin parts, usable everywhere. No colour. A 7.9 GB download (FP32), run in FP16.', hw: 'GPU 8 GB', lic: 'MIT', fmt: 'FP16', bytes: 2, parts: [[1.5, 0.95], [0.3, 0.97]], rest: 0.2, multi: false, vars: true, ql: ['25 steps', '50 steps', '50 steps, finer grid'], qn: 'tight' },
    { id: 'TripoSR', name: 'TripoSR', size: '0.4B', tag: 'Fast, with colour', note: 'A coloured mesh in seconds; softer geometry. Several pictures make several separate meshes.', hw: 'GPU 4 GB', lic: 'MIT', fmt: 'FP32', bytes: 4, parts: [[0.33, 0.92], [0.09, 0.97]], rest: 0, multi: false, vars: false, ql: ['surface 192', 'surface 256', 'surface 320'], qn: 'small' },
    { id: 'Hunyuan3D-2 multi-view', name: 'Hunyuan3D-2 multi-view', size: '1.1B', tag: 'One object, up to 4 sides', note: 'Pictures from the front, left, back and right fused into ONE mesh.', hw: 'GPU 8 GB', lic: 'Tencent Hunyuan Community (not EU, UK, South Korea)', fmt: 'FP16', bytes: 2, parts: [[1.1, 0.95], [0.3, 0.97]], rest: 0.1, multi: true, vars: true, ql: ['turbo 5 steps', '30 steps', '50 steps, finer'], qn: 'fits' }
  ];
  var BY = {}; MODELS.forEach(function (m) { BY[m.id] = m; });
  var QUALITY = [['fast', 'Fast', 'turbo 5 steps', 'surface 192'], ['balanced', 'Balanced', '30 steps', 'surface 256'], ['high', 'High', '50 steps, finer', 'surface 320']];
  var FORMATS = [['glb', 'GLB', 'for the web, Blender, Unity'], ['obj', 'OBJ', 'for most 3D programs'], ['stl', 'STL', 'for 3D printing'], ['ply', 'PLY', 'points and colours']];
  var VIEWS = ['front', 'left', 'back', 'right'];
  var QV = { original: "Original (the model's own precision)", dyn8: '8-bit dynamic (weights and activations)', w8: '8-bit weights' };
  var QUANTS = [['original', 'Original'], ['dyn8', '8-bit dynamic'], ['w8', '8-bit weights']];
  function qsize(m, mode) {
    var gb = (m.rest || 0) * m.bytes;
    m.parts.forEach(function (p) { var lin = p[0] * p[1]; gb += mode === 'original' ? p[0] * m.bytes : lin * 1.03 + (p[0] - lin) * m.bytes; });
    return gb;
  }
  function gbs(x) { return (x < 1 ? Math.round(x * 100) / 100 : Math.round(x * 10) / 10) + ' GB'; }
  var MAX_SIDE = 640, PIECE = 45000, MAX_PICS = 24;

  // ---------- state
  var saved = (ctx.state && ctx.state.settings) || {};
  var st = Object.assign({ model: MODELS[0].id, quality: 'balanced', candidates: 1, formats: ['glb', 'obj', 'stl', 'ply'], quant: 'original', seed: 1234, compact: true }, saved);
  if (!BY[st.model]) st.model = MODELS[0].id;
  if (!QV[st.quant]) st.quant = 'original';
  if (!Array.isArray(st.formats) || !st.formats.length) st.formats = ['glb'];
  var sources = Array.isArray(ctx.state && ctx.state.sources) ? ctx.state.sources.filter(function (s) { return s && s.data; }) : [];
  var session = (ctx.state && ctx.state.session) || '', manifest = (ctx.state && ctx.state.manifest) || null;
  var page = (ctx.state && ctx.state.page) || 1, gear = false, busy = false, lastRun = (ctx.state && ctx.state.lastRun) || null;
  var notice = '', sentAt = {}, sending = false, sendInfo = '';
  function persist() {
    if (!ctx.saveState) return Promise.resolve();
    try {
      changed();
      var r = ctx.saveState({ settings: st, sources: sources, session: session, manifest: manifest, page: page, lastRun: lastRun }, true);
      return r && r.then ? r : Promise.resolve();
    } catch (e) { return Promise.reject(e); }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function multi() { return !!BY[st.model].multi; }

  // ---------- look
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var CUBE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>';
  var UP = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/></svg>';
  var SHADOW = 'text-shadow:0 1px 14px rgba(0,10,40,.6)';
  var ACC = 'linear-gradient(135deg,#38bdf8,#2563eb)';
  var css = '<style>'
    + '.ms{position:relative;display:flex;flex-direction:column;height:100%;min-height:560px;overflow:hidden;color:#fff;border-radius:14px;font:14px/1.45 ' + FONT + ';box-sizing:border-box;'
    + 'background:radial-gradient(34% 46% at 50% -4%,#8fdcff 0%,#3aa8f5 22%,rgba(30,110,220,.55) 48%,rgba(20,70,170,0) 76%),'
    + 'radial-gradient(30% 7% at 50% 93%,rgba(70,150,255,.75) 0%,rgba(40,110,230,.3) 55%,rgba(20,60,160,0) 100%),'
    + 'radial-gradient(70% 70% at 0% 100%,#01040d 0%,rgba(1,4,13,0) 70%),radial-gradient(70% 70% at 100% 100%,#01040d 0%,rgba(1,4,13,0) 70%),'
    + 'linear-gradient(180deg,#0b2c74 0%,#08205a 35%,#051640 65%,#030c26 100%)}'
    + '.ms *{box-sizing:border-box}'
    + '.ms-logo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);height:min(34vh,180px);width:auto;opacity:.15;pointer-events:none;z-index:0;display:none}'
    + '.ms-ring{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}'
    + '.ms-top{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:14px 16px 0;min-height:58px}'
    + '.ms-gear{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);transition:transform .25s,background .2s}'
    + '.ms-gear:hover{background:rgba(255,255,255,.24)}.ms-gear.on{transform:rotate(60deg)}'
    + '.ms-model{display:flex;flex-direction:column;min-width:0;cursor:pointer;' + SHADOW + '}.ms-model b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ms-model span{font-size:11.5px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ms-dots{margin-left:auto;display:flex;gap:6px;align-items:center}.ms-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.35);transition:all .3s}.ms-dot.on{width:22px;border-radius:4px;background:#fff}'
    + '.ms-badge{font-size:11.5px;background:rgba(0,10,40,.45);border-radius:999px;padding:3px 10px;cursor:pointer;white-space:nowrap}'
    + '.ms-page{position:relative;z-index:1;flex:1;display:none;flex-direction:column;padding:0 22px 22px;min-height:0;overflow:auto;animation:ms-in .35s ease}.ms-page.on{display:flex}'
    + '@keyframes ms-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
    + '.ms-hero{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:22px 4px 14px}.ms-hero.grow{flex:1;min-height:110px}'
    + '.ms-kicker{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.9);' + SHADOW + '}'
    + '.ms-q{font-size:clamp(26px,4.2vw,40px);font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:6px 0 0;text-shadow:0 2px 26px rgba(0,10,40,.6)}'
    + '.ms-qs{color:rgba(255,255,255,.92);margin-top:8px;font-size:14px;max-width:640px;' + SHADOW + '}'
    + '.ms-bottom{display:flex;flex-direction:column;gap:12px}'
    + '.ms-glass{background:rgba(255,255,255,.9);border:1px solid rgba(255,255,255,.95);border-radius:18px;box-shadow:0 16px 46px rgba(0,8,30,.55),0 2px 8px rgba(0,8,30,.25);backdrop-filter:blur(14px);color:#0f1b33}'
    + '.ms-card{padding:14px 16px;display:flex;flex-direction:column;gap:10px}'
    + '.ms-drop{border:2px dashed #9fb6d8;border-radius:14px;padding:18px;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;text-align:center;color:#2b3f63;transition:background .2s,border-color .2s}'
    + '.ms-drop:hover,.ms-drop.over{background:#eaf3ff;border-color:#2563eb}.ms-drop b{font-size:15px;color:#0f1b33}.ms-drop small{color:#5b6b86}'
    + '.ms-pics{display:flex;gap:9px;flex-wrap:wrap}'
    + '.ms-pic{width:122px;border:1px solid #d5dded;border-radius:11px;overflow:hidden;position:relative;display:flex;flex-direction:column;background:#fff}'
    + '.ms-pic img{width:100%;height:86px;object-fit:contain;background:#eef3fb}.ms-pic .cap{font-size:11px;color:#40506c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:3px 6px}'
    + '.ms-pic .x{position:absolute;right:4px;top:4px;width:22px;height:22px;border-radius:7px;border:0;background:rgba(0,10,40,.55);color:#fff;cursor:pointer;font:700 13px ' + FONT + '}'
    + '.ms-pic select,.ms-pic input{margin:0 5px 5px;font:12px ' + FONT + ';padding:3px 5px;border-radius:7px;border:1px solid #d5dded;background:#fff;color:#0f1b33}'
    + '.ms-pic.skip{opacity:.5}'
    + '.ms-lab{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#52627e;display:flex;justify-content:space-between;gap:8px;align-items:center}'
    + '.ms-seg{display:inline-flex;flex-wrap:wrap;background:#e9eff9;border-radius:12px;padding:3px;gap:3px}.ms-seg button{border:0;background:transparent;border-radius:9px;padding:7px 13px;font:600 12.5px ' + FONT + ';color:#3c4d6d;cursor:pointer}'
    + '.ms-seg button.on{background:#fff;color:#0b1730;box-shadow:0 1px 4px rgba(0,20,60,.18)}.ms-seg button small{display:block;font-weight:500;font-size:10.5px;color:#6b7a94}'
    + '.ms-seg.ev{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));width:100%;max-width:640px}.ms-seg.ev button{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:7px 6px}'
    + '.ms-seg button:disabled{opacity:.4;cursor:default}'
    + '.ms-m{display:flex;flex-direction:column;gap:2px;text-align:left;border:1.5px solid #d5dded;background:#fff;border-radius:12px;padding:10px 12px;cursor:pointer;font:inherit;color:#0f1b33}'
    + '.ms-m b{font-size:14px}.ms-m span{font-size:12px;color:#52627e}.ms-m.on{border-color:#2563eb;background:linear-gradient(135deg,#e8f4ff,#eef2ff)}'
    + '.ms-models{display:grid;grid-template-columns:1fr;gap:7px}.ms-m.on b{color:#1d4ed8}.ms.dk .ms-m.on b{color:#93c5fd}'
    + '.ms-chips{display:flex;flex-wrap:wrap;gap:7px}'
    + '.ms-chip{font:600 12.5px ' + FONT + ';border:1px solid #d5dded;background:#fff;color:#0f1b33;border-radius:999px;padding:6px 13px;cursor:pointer}'
    + '.ms-chip small{font-weight:500;color:#6b7a94;margin-left:5px}.ms-chip.on{background:' + ACC + ';border-color:transparent;color:#fff}.ms-chip.on small{color:#fff;opacity:.92}.ms-chip:disabled{cursor:default}'
    + '.ms-row{display:flex;flex-wrap:wrap;gap:16px 22px;align-items:flex-start}'
    + '.ms-f{display:flex;flex-direction:column;gap:6px}.ms-f>span{font-size:11.5px;font-weight:700;color:#52627e}'
    + '.ms input[type=number]{padding:8px 10px;border-radius:10px;border:1px solid #d5dded;background:#fff;color:#0f1b33;font:inherit}'
    + '.ms-hint{font-size:12px;color:#52627e}.ms-read{font-size:12.5px;color:#2c3c5a;background:#eef3fb;border-radius:10px;padding:8px 12px;line-height:1.45}.ms-read b{color:#1d4ed8}'
    + '.ms-hint-w{font-size:12.5px;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:9px 14px;align-self:center;backdrop-filter:blur(6px)}'
    + '.ms-nav{display:flex;align-items:center;gap:10px;margin-top:4px;flex-wrap:wrap}'
    + '.ms-back{display:flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.4);background:rgba(255,255,255,.12);color:#fff;font:600 13px ' + FONT + ';padding:9px 14px;border-radius:999px;cursor:pointer;backdrop-filter:blur(6px)}.ms-back:hover{background:rgba(255,255,255,.24)}'
    + '.ms-next{margin-left:auto;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;color:#fff;font:700 15px ' + FONT + ';padding:12px 18px 12px 22px;border-radius:999px;background:' + ACC + ';box-shadow:0 8px 24px rgba(56,189,248,.35)}'
    + '.ms-next:disabled{opacity:.45;cursor:default}'
    + '.ms-msg{padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.94);color:#a02238;font-weight:600;font-size:13px}'
    + '.ms-prog{height:8px;background:rgba(10,30,70,.14);border-radius:8px;overflow:hidden;flex:1}.ms-prog>div{height:100%;width:0;border-radius:8px;background:linear-gradient(90deg,#7dd3fc,#38bdf8,#2563eb);transition:width .4s}'
    + '.ms-pulse{width:14px;height:14px;border-radius:50%;background:#38bdf8;animation:ms-pulse 1.6s infinite;flex-shrink:0}'
    + '@keyframes ms-pulse{0%{box-shadow:0 0 0 0 rgba(56,189,248,.6)}70%{box-shadow:0 0 0 12px rgba(56,189,248,0)}100%{box-shadow:0 0 0 0 rgba(56,189,248,0)}}'
    + '.ms-tags{display:flex;flex-wrap:wrap;gap:6px}.ms-tag{font-size:12px;padding:3px 10px;border-radius:999px;background:#e3efff;color:#1d4ed8;font-weight:600}'
    + '.ms-ev{display:flex;flex-direction:column;gap:3px;max-height:120px;overflow:auto;font-size:12px;color:#3c4d6d}'
    + '.ms-veil{position:absolute;inset:0;background:rgba(0,8,30,.45);opacity:0;pointer-events:none;transition:opacity .25s;z-index:4}.ms-veil.on{opacity:1;pointer-events:auto}'
    + '.ms-drawer{position:absolute;top:0;left:0;bottom:0;width:min(460px,100%);z-index:5;transform:translateX(-104%);transition:transform .3s ease;background:rgba(255,255,255,.97);backdrop-filter:blur(18px);box-shadow:10px 0 40px rgba(0,8,30,.45);display:flex;flex-direction:column;color:#0f1b33}'
    + '.ms-drawer.on{transform:none}.ms-dh{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid #e1e7f2;font-weight:800;font-size:16px}'
    + '.ms-db{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:16px}'
    + '.ms-tog{display:flex;align-items:center;gap:8px;font-size:13px;color:#2c3c5a;cursor:pointer}.ms-tog input{accent-color:#2563eb}'
    + '.ms-done{margin:12px 18px 18px;border:0;border-radius:12px;padding:12px;font:700 14px ' + FONT + ';color:#fff;cursor:pointer;background:' + ACC + '}'
    // dark mode: a dimmer spotlight, EsaSim's dark tones in the cards, cards with a glow
    + '.ms.dk{background:radial-gradient(34% 46% at 50% -4%,#3f8fc4 0%,#1f5fa8 24%,rgba(15,60,140,.45) 50%,rgba(10,40,110,0) 76%),radial-gradient(30% 7% at 50% 93%,rgba(50,110,210,.55) 0%,rgba(30,80,180,.2) 55%,rgba(10,40,110,0) 100%),radial-gradient(70% 70% at 0% 100%,#000 0%,rgba(0,0,0,0) 70%),radial-gradient(70% 70% at 100% 100%,#000 0%,rgba(0,0,0,0) 70%),linear-gradient(180deg,#071c4c 0%,#05143b 40%,#030c26 70%,#020615 100%)}'
    + '.ms.dk .ms-glass,.ms.dk .ms-drawer{background:color-mix(in srgb,var(--panel,#1d1e26) 92%,transparent);border-color:rgba(100,170,255,.28);color:var(--ink,#e7e5ef);box-shadow:0 0 0 1px rgba(100,170,255,.1),0 0 34px rgba(56,140,248,.28),0 14px 44px rgba(0,0,0,.55)}'
    + '.ms.dk .ms-lab,.ms.dk .ms-hint,.ms.dk .ms-f>span,.ms.dk .ms-seg button small,.ms.dk .ms-m span,.ms.dk .ms-drop small,.ms.dk .ms-chip small{color:var(--ink-3,#8d8a9e)}'
    + '.ms.dk .ms-drop{border-color:rgba(120,170,240,.4);color:var(--ink-2,#b9b6c8)}.ms.dk .ms-drop b{color:var(--ink,#e7e5ef)}.ms.dk .ms-drop:hover,.ms.dk .ms-drop.over{background:rgba(56,140,248,.12);border-color:#60a5fa}'
    + '.ms.dk .ms-pic,.ms.dk .ms-m,.ms.dk .ms-chip,.ms.dk input[type=number],.ms.dk .ms-pic select,.ms.dk .ms-pic input{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef)}'
    + '.ms.dk .ms-pic img{background:#0d1424}.ms.dk .ms-pic .cap{color:var(--ink-2,#b9b6c8)}'
    + '.ms.dk .ms-m.on{background:rgba(37,99,235,.22);border-color:#60a5fa}.ms.dk .ms-chip.on{background:' + ACC + ';border-color:transparent;color:#fff}.ms.dk .ms-chip.on small{color:#fff;opacity:.92}'
    + '.ms.dk .ms-seg{background:var(--panel-2,#252632)}.ms.dk .ms-seg button{color:var(--ink-2,#b9b6c8)}.ms.dk .ms-seg button.on{background:' + ACC + ';color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.4)}.ms.dk .ms-seg button.on small{color:rgba(255,255,255,.85)}'
    + '.ms.dk .ms-tag{background:rgba(56,140,248,.22);color:#bfdbfe}.ms.dk .ms-ev,.ms.dk .ms-tog{color:var(--ink-2,#b9b6c8)}.ms.dk .ms-read{background:var(--panel-2,#252632);color:var(--ink-2,#b9b6c8)}.ms.dk .ms-read b{color:#93c5fd}'
    + '.ms.dk .ms-dh{border-bottom-color:var(--line,#2e2f3a)}.ms.dk .ms-msg{background:var(--panel,#1d1e26);color:#ff9fb0}.ms.dk .ms-prog{background:rgba(255,255,255,.12)}.ms.dk [data-o="pct"]{color:var(--ink,#e7e5ef)!important}'
    + '</style>';

  ctx.el.innerHTML = css + '<div class="ms"><img class="ms-logo" data-o="logo" alt="">'
    + '<div class="ms-top"><button class="ms-gear" data-o="gear" title="Settings: quantization, seed, transfer">' + GEAR + '</button>'
    + '<div class="ms-model" data-o="mname" title="Settings"><b></b><span></span></div>'
    + '<div class="ms-dots"><span class="ms-badge" data-o="badge" style="display:none"></span><i class="ms-dot" data-d="1"></i><i class="ms-dot" data-d="2"></i><i class="ms-dot" data-d="3"></i></div></div>'
    // step 1
    + '<section class="ms-page" data-p="1"><div class="ms-hero grow"><div class="ms-kicker">Step 1 &middot; the pictures</div><h1 class="ms-q">What should become 3D?</h1>'
    + '<div class="ms-qs">Photos of one object each, centred, on a plain background. Several photos of the same object from the front, left, back and right become one mesh.</div></div>'
    + '<div class="ms-bottom"><div class="ms-glass ms-card"><label class="ms-drop" data-o="drop">' + UP + '<b>Choose or drop pictures</b><small>PNG, JPEG or WebP &middot; up to 24</small>'
    + '<input data-o="file" type="file" accept="image/png,image/jpeg,image/webp" multiple style="display:none"></label>'
    + '<div class="ms-pics" data-o="pics"></div><div class="ms-hint" data-o="count"></div></div>'
    + '<div class="ms-nav"><button class="ms-back" data-o="clear">Remove all</button><button class="ms-next" data-o="go1">Next' + ARROW + '</button></div></div></section>'
    // step 2
    + '<section class="ms-page" data-p="2"><div class="ms-hero"><div class="ms-kicker">Step 2 &middot; the shape</div><h1 class="ms-q">How detailed?</h1>'
    + '<div class="ms-qs" data-o="advice"></div></div>'
    + '<div class="ms-bottom"><div class="ms-glass ms-card"><div class="ms-lab"><span>Model</span><button type="button" class="ms-chip" data-o="pickm" title="Choose the model and its quantization">Change' + ELL + '</button></div><div class="ms-read" data-o="mline"></div>'
    + '<div class="ms-row"><div class="ms-f"><span>Quality</span><div class="ms-seg ev" style="--n:3" data-o="quality"></div></div>'
    + '<div class="ms-f" data-o="varbox"><span>Variations per object</span><div class="ms-seg" data-o="vars"></div></div></div></div>'
    + '<div class="ms-nav"><button class="ms-back" data-back="1">' + BACK + 'Back</button><button class="ms-next" data-o="go2">Next' + ARROW + '</button></div></div></section>'
    // step 3
    + '<section class="ms-page" data-p="3"><div class="ms-hero"><div class="ms-kicker">Step 3 &middot; the files</div><h1 class="ms-q">Which files do you need?</h1>'
    + '<div class="ms-qs">Pick the formats your programs open. Every mesh also gets a shaded preview and shows in the 3D view.</div></div>'
    + '<div class="ms-bottom"><div class="ms-glass ms-card"><div class="ms-lab"><span>Formats</span></div><div class="ms-chips" data-o="formats"></div>'
    + '<div class="ms-read" data-o="plan"></div></div>'
    + '<div class="ms-msg" data-o="msg" style="display:none"></div>'
    + '<div class="ms-nav"><button class="ms-back" data-back="2">' + BACK + 'Back</button><span class="ms-hint-w" data-o="sum"></span>'
    + '<button class="ms-next" data-o="go3">' + CUBE + 'Generate meshes</button></div></div></section>'
    // run
    + '<section class="ms-page" data-p="run"><div class="ms-hero"><div class="ms-kicker" data-o="rkick">Starting</div><h1 class="ms-q" data-o="rphase">Starting' + ELL + '</h1>'
    + '<div class="ms-qs" data-o="rdetail"></div></div>'
    + '<div class="ms-bottom" style="flex:1;justify-content:flex-end">'
    + '<div class="ms-glass ms-card"><div style="display:flex;align-items:center;gap:10px"><div class="ms-pulse" data-o="pulse"></div><div class="ms-prog"><div data-o="bar"></div></div>'
    + '<b data-o="pct" style="font-variant-numeric:tabular-nums;color:#0f1b33">0%</b></div><div class="ms-tags" data-o="rsum"></div><div class="ms-ev" data-o="events"></div></div>'
    + '<div class="ms-nav" data-o="after"><button class="ms-back" data-o="remodel" title="The same pictures with another model or quality">Change the model</button>'
    + '<button class="ms-back" data-o="more" title="The same pictures and settings with the next seed: new shapes">New variations</button>'
    + '<button class="ms-next" data-o="newpics" title="Clear the pictures and choose new ones; the model and the files stay">Other pictures' + ARROW + '</button></div>'
    + '<span class="ms-hint-w" style="align-self:flex-start">See, turn and download the meshes in <b>2 &middot; Your meshes</b> and the 3D view.</span></div></section>'
    // settings drawer
    + '<div class="ms-veil" data-o="veil"></div><aside class="ms-drawer" data-o="drawer"><div class="ms-dh">' + GEAR + 'Settings</div><div class="ms-db">'
    + '<div class="ms-f"><span>Model</span><div class="ms-models" data-o="models"></div></div>'
    + '<div class="ms-f"><span>Quantization</span><div class="ms-seg ev" style="--n:3" data-o="quant"></div><div class="ms-read" data-o="qinfo"></div></div>'
    + '<div class="ms-f"><span>Seed</span><input type="number" min="0" max="2147483647" step="1" data-o="seed" style="width:160px"><div class="ms-hint">The same seed and pictures give the same mesh; New variations moves on to the next seeds.</div></div>'
    + '<div class="ms-f"><span>Transfer</span><label class="ms-tog"><input type="checkbox" data-o="live"> Send the pictures live instead (full size, needs the view open)</label>'
    + '<div class="ms-hint">By default the pictures, re-encoded at up to 512 px (what the models look at), travel inside the run itself.</div></div>'
    + '<div class="ms-hint">The models run on the worker\'s NVIDIA GPU, or on its CPU when it has none: the same meshes, minutes instead of seconds.</div>'
    + '</div><button class="ms-done" data-o="done">Done</button></aside>'
    + '</div>';
  function o(k) { return ctx.el.querySelector('[data-o="' + k + '"]'); }
  function all(sel) { return Array.prototype.slice.call(ctx.el.querySelectorAll(sel)); }
  var root = ctx.el.querySelector('.ms');

  // ---------- pages, gear
  function show(p) {
    page = p;
    try { ctx.saveState && ctx.saveState({ settings: st, sources: sources, session: session, manifest: manifest, page: page, lastRun: lastRun }, false); } catch (e) {}
    all('.ms-page').forEach(function (s) { s.classList.toggle('on', String(s.getAttribute('data-p')) === String(p)); });
    all('.ms-dot').forEach(function (d) { d.classList.toggle('on', +d.getAttribute('data-d') === +p); d.style.display = p === 'run' ? 'none' : ''; });
    if (p === 1) paintPics();
    if (p === 2) drawModel();
    if (p === 3) drawFiles();
    refresh();
  }
  all('[data-back]').forEach(function (b) { b.onclick = function () { show(+b.getAttribute('data-back')); }; });
  function setGear(on) { gear = on; o('drawer').classList.toggle('on', on); o('veil').classList.toggle('on', on); o('gear').classList.toggle('on', on); if (on) drawGear(); }
  o('gear').onclick = function () { setGear(!gear); };
  o('mname').onclick = function () { setGear(true); };
  o('veil').onclick = o('done').onclick = function () { setGear(false); };
  function header() {
    var m = BY[st.model];
    o('mname').querySelector('b').textContent = m.name + ' ' + DOT + ' ' + m.size;
    o('mname').querySelector('span').textContent = [m.tag, pickQ(st.quality)[1] + ' quality'].concat(st.quant !== 'original' ? [QUANTS.filter(function (q) { return q[0] === st.quant; })[0][1]] : []).join(' ' + DOT + ' ');
  }
  function pickQ(k) { for (var i = 0; i < QUALITY.length; i++) if (QUALITY[i][0] === k) return QUALITY[i]; return QUALITY[1]; }
  function seg(host, list, val, onpick, dis) {
    host.innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '"' + (dis && dis(x) ? ' disabled' : '') + ' class="' + (String(x[0]) === String(val) ? 'on' : '') + '">' + esc(x[1]) + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</button>'; }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('button'), function (b) { b.onclick = function () { onpick(list[+b.getAttribute('data-i')][0]); }; });
  }
  function drawGear() {
    var m = BY[st.model];
    o('models').innerHTML = MODELS.map(function (x) {
      return '<button type="button" class="ms-m' + (x.id === st.model ? ' on' : '') + '" data-m="' + esc(x.id) + '"><b>' + esc(x.name + ' ' + DOT + ' ' + x.size) + '</b><span><b>' + esc(x.tag) + '.</b> ' + esc(x.note) + '</span><span>'
        + esc([x.fmt + ' ' + gbs(qsize(x, 'original')), x.hw, x.lic].join(' ' + DOT + ' ')) + '</span></button>';
    }).join('');
    all('[data-m]').forEach(function (b) { b.onclick = function () { st.model = b.getAttribute('data-m'); autoViews(); persist(); drawGear(); header(); if (page === 2) drawModel(); if (page === 3) drawFiles(); if (page === 1) paintPics(); }; });
    seg(o('quant'), QUANTS.map(function (q) { return [q[0], q[1], (q[0] === 'original' ? '' : U(8776) + ' ') + gbs(qsize(m, q[0]))]; }), st.quant, function (v) { st.quant = v; persist(); drawGear(); header(); if (page === 2) drawModel(); });
    o('qinfo').innerHTML = '<b>' + esc(m.name) + '</b> is stored and runs in <b>' + m.fmt + '</b>: ' + gbs(qsize(m, 'original')) + ' of weights; 8-bit makes that about ' + gbs(qsize(m, 'w8'))
      + '. ' + ({ small: 'It is small: keep Original unless the GPU is short of memory.', fits: 'It fits an 8 GB GPU as it is: keep Original, or 8-bit if other work shares the GPU.',
        tight: 'On an 8 GB GPU it is close to the limit: 8-bit weights leave room to spare.' })[m.qn || 'small'] + ' Shapes change a little when quantized; 4-bit is not offered for these models.';
    o('seed').value = st.seed;
    o('live').checked = !st.compact;
  }
  o('seed').addEventListener('input', function () { st.seed = Math.max(0, Math.floor(+o('seed').value || 0)); persist(); });
  o('live').addEventListener('change', function () { st.compact = !o('live').checked; persist(); });

  // ---------- step 1: the pictures
  function viewOf(name) { var m = /[_\-\s](front|left|back|right)$/i.exec(String(name).replace(/\.[^.]+$/, '')); return m ? m[1].toLowerCase() : ''; }
  function objectOf(name) { return String(name).replace(/\.[^.]+$/, '').replace(/[_\-\s](front|left|back|right|side|top|bottom|view\d*)$/i, '') || 'object'; }
  function readFile(f) {
    return new Promise(function (resolve, reject) {
      var rd = new FileReader();
      rd.onload = function () {
        var im = new Image();
        im.onload = function () {
          var s = Math.min(1, MAX_SIDE / Math.max(im.width, im.height));
          var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
          var g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
          var alpha = false;
          if (/png|webp/i.test(f.type)) {                             // keep a cut-out's transparency
            var d = g.getImageData(0, 0, c.width, c.height).data;
            for (var i = 3; i < d.length; i += 16) if (d[i] < 250) { alpha = true; break; }
          }
          var data = alpha ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.92);
          var t = document.createElement('canvas'), ts = Math.min(1, 160 / Math.max(c.width, c.height));
          t.width = Math.round(c.width * ts); t.height = Math.round(c.height * ts); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
          resolve({ name: f.name, data: data, thumb: t.toDataURL('image/jpeg', 0.7), view: viewOf(f.name), object: viewOf(f.name) ? objectOf(f.name) : '', w: c.width, h: c.height });
        };
        im.onerror = function () { reject(new Error('Cannot read ' + f.name)); };
        im.src = rd.result;
      };
      rd.onerror = function () { reject(new Error('Cannot read ' + f.name)); };
      rd.readAsDataURL(f);
    });
  }
  function add(list) {
    if (ctx.run && ctx.run.active) { notice = 'Wait for the current run to finish before changing the pictures.'; refresh(); return; }
    var files = Array.prototype.filter.call(list, function (f) { return /image\/(png|jpeg|webp)/.test(f.type); });
    var chain = Promise.resolve();
    files.forEach(function (f) {
      chain = chain.then(function () {
        if (sources.length >= MAX_PICS) return;
        return readFile(f).then(function (s) { sources.push(s); }, function (e) { notice = e.message; });
      });
    });
    chain.then(function () {
      if (sources.length >= 2 && !multi() && sources.some(function (s) { return s.view; })) {   // named front/left/back/right: one object
        st.model = 'Hunyuan3D-2 multi-view';
        notice = 'Switched to Hunyuan3D-2 multi-view: the pictures named front, left, back or right are fused into ONE mesh.';
      }
      autoViews(); paintPics(); header();
      persist().catch(function () { notice = 'These pictures are too large to keep in the view: remove some and try again.'; paintPics(); });
    });
  }
  function autoViews() {                                            // multi-view: unlabelled pictures get the free sides in order
    if (!multi()) return;
    var used = {};
    sources.forEach(function (s) { if (s.view && s.view !== 'skip') used[(s.object || 'object') + '|' + s.view] = 1; });
    sources.forEach(function (s) {
      if (s.view) return;
      var ob = s.object || 'object';
      for (var i = 0; i < VIEWS.length; i++) if (!used[ob + '|' + VIEWS[i]]) { s.view = VIEWS[i]; used[ob + '|' + VIEWS[i]] = 1; return; }
      s.view = 'skip';
    });
  }
  function paintPics() {
    var box = o('pics'); box.replaceChildren();
    sources.forEach(function (s, i) {
      var card = document.createElement('div'); card.className = 'ms-pic' + (multi() && s.view === 'skip' ? ' skip' : '');
      var img = document.createElement('img'); img.src = s.thumb || s.data; img.alt = s.name;
      var cap = document.createElement('div'); cap.className = 'cap'; cap.textContent = s.name; cap.title = s.name + ' ' + DOT + ' ' + s.w + TIMES + s.h + ' px';
      var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = TIMES; x.title = 'Remove';
      x.onclick = function () { if (ctx.run && ctx.run.active) return; sources.splice(i, 1); paintPics(); persist(); };
      card.append(img, cap, x);
      if (multi()) {
        var sel = document.createElement('select');
        VIEWS.concat(['skip']).forEach(function (v) { var op = document.createElement('option'); op.value = v; op.textContent = v === 'skip' ? 'not used' : v; sel.appendChild(op); });
        sel.value = s.view || 'front';
        sel.onchange = function () { s.view = sel.value; persist(); paintPics(); };
        var ob = document.createElement('input'); ob.placeholder = 'object'; ob.value = s.object || ''; ob.title = 'Pictures with the same object name are fused into one mesh';
        ob.oninput = function () { s.object = ob.value.trim(); persist(); refresh(); };
        card.append(sel, ob);
      }
      box.appendChild(card);
    });
    var bad = problems();
    o('count').textContent = notice || (sources.length ? (sources.length + ' picture' + (sources.length === 1 ? '' : 's') + (bad ? ' ' + DOT + ' ' + bad : multi() ? ' ' + DOT + ' one mesh per object name, from its sides' : ' ' + DOT + ' one mesh each')) : 'No pictures yet.');
    o('go1').disabled = !sources.length;
    o('clear').style.display = sources.length ? '' : 'none';
  }
  o('file').onchange = function () { add(this.files); this.value = ''; };
  var drop = o('drop');
  drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = function () { drop.classList.remove('over'); };
  drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('over'); add(e.dataTransfer.files); };
  o('clear').onclick = function () { if (ctx.run && ctx.run.active) return; sources = []; notice = ''; paintPics(); persist(); };
  o('go1').onclick = function () { if (sources.length) { notice = ''; show(2); } };
  function problems() {
    if (!sources.length) return 'Add at least one picture.';
    if (multi()) {
      var objs = {}, used = 0;
      sources.forEach(function (s) { if (s.view === 'skip') return; used++; var ob = s.object || 'object'; (objs[ob] = objs[ob] || []).push(s.view || 'front'); });
      if (!used) return 'Mark at least one picture as front.';
      for (var k in objs) {
        var v = objs[k];
        if (v.length > 4) return 'Object "' + k + '" has more than 4 pictures: one per side at most.';
        if (v.indexOf('front') < 0) return 'Object "' + k + '" needs a picture marked front.';
        if (v.some(function (x, i) { return v.indexOf(x) !== i; })) return 'Object "' + k + '" has two pictures marked as the same side.';
      }
    }
    return '';
  }
  function chosen() { return multi() ? sources.filter(function (s) { return s.view !== 'skip'; }) : sources; }
  function meshCount() {
    if (!multi()) return sources.length * (BY[st.model].vars ? st.candidates : 1);
    var objs = {}; chosen().forEach(function (s) { objs[s.object || 'object'] = 1; });
    return Object.keys(objs).length * st.candidates;
  }

  // ---------- step 2: the model
  function drawModel() {
    var mm = BY[st.model];
    o('mline').innerHTML = '<b>' + esc(mm.name + ' ' + DOT + ' ' + mm.size) + '</b> ' + DOT + ' ' + esc(mm.tag) + (st.quant !== 'original' ? ' ' + DOT + ' ' + esc(QUANTS.filter(function (q) { return q[0] === st.quant; })[0][1]) : '');
    seg(o('quality'), QUALITY.map(function (q, i) { return [q[0], q[1], mm.ql[i]]; }), st.quality, function (v) { st.quality = v; persist(); drawModel(); header(); });
    o('varbox').style.display = BY[st.model].vars ? '' : 'none';
    seg(o('vars'), [1, 2, 3, 4].map(function (k) { return [k, String(k)]; }), st.candidates, function (v) { st.candidates = v; persist(); drawModel(); });
    var n = sources.length, ad;
    if (multi()) ad = 'One mesh per object, fused from its pictures: check each picture\'s side in step 1.';
    else if (n > 1) ad = 'Each picture becomes its own mesh. For ONE mesh of an object seen from several sides, choose Hunyuan3D-2 multi-view.';
    else ad = 'Hunyuan3D-2 and TripoSG make the finest shapes; TripoSR adds the colours in seconds. The gear has the models and their quantization.';
    o('advice').textContent = ad;
    o('go2').disabled = !!problems();
  }
  o('go2').onclick = function () { if (!problems()) show(3); else show(1); };

  // ---------- step 3: the files
  function drawFiles() {
    o('formats').innerHTML = FORMATS.map(function (f) { return '<button type="button" class="ms-chip' + (st.formats.indexOf(f[0]) >= 0 ? ' on' : '') + '" data-f="' + f[0] + '"' + ' title="' + (st.formats.indexOf(f[0]) >= 0 ? 'Click to leave it out' : 'Click to add it') + '">' + f[1] + '<small>' + esc(f[2]) + '</small></button>'; }).join('');
    all('[data-f]').forEach(function (b) { b.onclick = function () {
      var k = b.getAttribute('data-f');
      var i = st.formats.indexOf(k);
      if (i >= 0) { if (st.formats.length === 1) { say('Keep at least one format.'); return; } st.formats.splice(i, 1); } else st.formats.push(k);
      say('');
      st.formats = FORMATS.map(function (f) { return f[0]; }).filter(function (f) { return st.formats.indexOf(f) >= 0; });
      persist(); drawFiles();
    }; });
    var n = meshCount(), m = BY[st.model];
    o('plan').innerHTML = '<b>' + n + ' mesh' + (n === 1 ? '' : 'es') + '</b> from ' + chosen().length + ' picture' + (chosen().length === 1 ? '' : 's') + ' with ' + esc(m.name) + ', ' + pickQ(st.quality)[1].toLowerCase() + ' quality'
      + (m.vars && st.candidates > 1 ? ', ' + st.candidates + ' variations each' : '') + ': ' + st.formats.map(function (f) { return f.toUpperCase(); }).join(', ') + ' and a preview of each.';
    o('sum').textContent = n + ' ' + TIMES + ' ' + m.name;
  }

  // ---------- generate: the pictures in the run's own settings, packed ahead
  var SLOT = 4000, RUN_SLOTS = 20, MAX_PAYLOAD = 48000;          // EsaSim takes at most 30 settings per run: 9 here plus the pieces
  function budget() { return Math.max(8000, Math.min(MAX_PAYLOAD, +st.size_budget || MAX_PAYLOAD)); }
  function shrink(s, side, q) {
    return new Promise(function (resolve) {
      var im = new Image();
      im.onload = function () {
        var k = Math.min(1, side / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
        var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        var w = c.toDataURL('image/webp', q);
        resolve(/^data:image\/webp/.test(w) ? w : c.toDataURL('image/jpeg', q));
      };
      im.onerror = function () { resolve(''); };
      im.src = s.data;
    });
  }
  function compactPayload() {
    var pics = chosen();
    var tries = [[512, 0.9], [512, 0.82], [512, 0.74], [448, 0.74], [384, 0.72], [352, 0.7], [320, 0.66], [288, 0.62], [256, 0.6]], n = 0, limit = budget();
    function attempt() {
      var t = tries[n];
      return Promise.all(pics.map(function (s) { return shrink(s, t[0], t[1]); })).then(function (datas) {
        var json = JSON.stringify(pics.map(function (s, i) { return { name: s.name, data: datas[i], view: multi() ? (s.view || 'front') : '', object: multi() ? (s.object || 'object') : '' }; }));
        if (json.length <= limit && Math.ceil(json.length / SLOT) <= RUN_SLOTS) return { json: json, side: t[0] };
        n++;
        if (n >= tries.length) throw new Error('Too many pictures for one run: generate a few at a time.');
        return attempt();
      });
    }
    return attempt();
  }
  var packed = null, packKey = '', packing = null;
  function payloadKey() { return st.model + '|' + budget() + '|' + sources.map(function (s) { return s.name + ':' + s.data.length + ':' + (s.view || '') + ':' + (s.object || ''); }).join('|'); }
  function prepack() {
    var key = payloadKey();
    if (!sources.length) { packed = null; packKey = key; return Promise.resolve(null); }
    if (packed && packKey === key) return Promise.resolve(packed);
    var p = packing = compactPayload().then(function (r) { if (p === packing) { packed = r; packKey = key; packing = null; refresh(); } return r; },
      function (e) { if (p === packing) { packing = null; say(e.message); } throw e; });
    return p;
  }
  function changed() { setTimeout(function () { prepack().catch(function () {}); }, 0); }
  function say(t) { notice = t || ''; o('msg').textContent = t || ''; o('msg').style.display = t ? '' : 'none'; }
  function common(seedFrom) {
    return { model: st.model, quality: st.quality, candidates: BY[st.model].vars ? st.candidates : 1, quant: QV[st.quant],
      seed: seedFrom != null ? seedFrom : st.seed, formats: st.formats.join(',') };
  }
  function started(seedUsed) {
    lastRun = { model: BY[st.model].name, quality: pickQ(st.quality)[1], meshes: meshCount(), seed: seedUsed, quant: st.quant };
    show('run');
  }
  function start(seedFrom) {                                        // straight from the click: EsaSim starts a run only from it
    if (busy || (ctx.run && ctx.run.active)) { if (ctx.run && ctx.run.active) show('run'); return; }
    var bad = problems(); if (bad) { say(bad); show(sources.length ? 3 : 1); return; }
    if (!st.compact) { startLive(seedFrom); return; }
    if (!packed || packKey !== payloadKey()) { say('Preparing the pictures' + ELL + ' press Generate again in a moment.'); prepack().catch(function () {}); return; }
    var r = packed, count = Math.ceil(r.json.length / SLOT);
    var gen = Object.assign({ launch: true, compact_count: count, compact_len: r.json.length }, common(seedFrom));
    for (var k = 0; k < count; k++) gen['c' + String(k).padStart(2, '0')] = r.json.slice(k * SLOT, (k + 1) * SLOT);
    say(''); busy = true;
    var out = {}, call, done = false; out[GEN] = gen;
    try { ctx.saveState({ settings: st, sources: sources, session: session, manifest: manifest, page: 'run', lastRun: lastRun }, true); } catch (e) {}
    try { call = ctx.run({ params: out }); } catch (e) { call = Promise.reject(e); }
    sendInfo = 'Pictures sent with the run (' + chosen().length + ' at up to ' + r.side + ' px, ' + Math.round(r.json.length / 1000) + ' kB).';
    started(gen.seed);
    function refused(why) {
      if (done) return; done = true; busy = false;
      var sizeIssue = /20 s|large|long|size|bytes|too big/i.test(why);
      if (sizeIssue && budget() > 8000) { st.size_budget = Math.floor(budget() / 2); packed = null; persist().catch(function () {}); }
      var workerIssue = /worker/i.test(why);
      say('EsaSim did not start the run (' + why + ').' + (sizeIssue ? ' Smaller pictures are being prepared: press Generate again.' : '')
        + (workerIssue ? ' Tick a worker for this project in the run panel or the Compute tab (an NVIDIA GPU is fastest; a CPU works too, slower), then press Generate again.' : ''));
      show(3);
    }
    timers.push(setTimeout(function () { if (!done && !(ctx.run && ctx.run.active)) refused('no answer in 20 s'); }, 20000));
    Promise.resolve(call).then(function () { if (done) return; done = true; busy = false; refresh(); }, function (e) { refused((e && e.message) || String(e)); });
  }
  function b64of(s) { return s.data.slice(s.data.indexOf(',') + 1); }
  function startLive(seedFrom) {                                    // the older transfer: a manifest in the settings, the bytes live
    busy = true; say('');
    session = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    manifest = sources.map(function (s, i) {
      return { i: i, name: s.name, view: multi() ? (s.view || 'front') : '', object: multi() ? (s.object || 'object') : '', parts: Math.max(1, Math.ceil(b64of(s).length / PIECE)), sha256: '' };
    });
    sentAt = {};
    var gen = Object.assign({ launch: true, session: session, upload_manifest: JSON.stringify(manifest), compact_count: 0 }, common(seedFrom));
    var out = {}; out[GEN] = gen;
    var call; try { call = ctx.run({ params: out }); } catch (e) { call = Promise.reject(e); }
    started(gen.seed);
    Promise.resolve(call).then(function () { busy = false; persist(); refresh(); }, function (e) { busy = false; say((e && e.message) || 'Could not start the run.'); show(3); });
  }
  function serve(items) {                                           // the generator asks for the pictures live: send the pieces
    if (sending) return;
    var req = null;
    for (var i = items.length - 1; i >= 0; i--) {
      if (items[i].data.stage === 'upload_complete' || items[i].data.stage === 'upload_failed') return;
      if (items[i].data.stage === 'awaiting_upload') { req = items[i].data; break; }
    }
    if (!req || !Array.isArray(req.missing) || !ctx.send) return;
    var names = Array.isArray(req.names) ? req.names : null;
    if (names && (names.length !== sources.length || names.some(function (n, k) { return sources[k].name !== n; }))) { sendInfo = 'The run asks for pictures this view no longer holds: press Generate again.'; return; }
    var piece = +req.piece || PIECE, sid = req.session || session;
    var now = Date.now(), todo = req.missing.filter(function (m) { return !(sentAt[m[0] + ':' + m[1]] > now - 8000); });
    if (!todo.length) return;
    sending = true;
    var chain = Promise.resolve(), sent = 0;
    todo.forEach(function (m) {
      chain = chain.then(function () {
        var s = sources[m[0]]; if (!s) return;
        var b = b64of(s), parts = Math.max(1, Math.ceil(b.length / piece));
        sentAt[m[0] + ':' + m[1]] = Date.now();
        return Promise.resolve(ctx.send('mesh_upload', { session: sid, i: m[0], part: m[1], parts: parts, b64: b.slice(m[1] * piece, (m[1] + 1) * piece) })).then(function () { sent++; });
      });
    });
    chain.then(function () { sendInfo = 'Sent ' + sent + ' piece(s) to the run; waiting for it to confirm' + ELL; }, function (e) { sendInfo = 'Sending the pictures failed: ' + ((e && e.message) || e); })
      .then(function () { sending = false; refresh(); });
  }
  o('go3').onclick = function () { start(); };
  o('more').onclick = function () {                                // the next seeds: new shapes from the same pictures
    var base = lastRun && lastRun.seed != null ? lastRun.seed : st.seed;
    st.seed = base + Math.max(1, BY[st.model].vars ? st.candidates : 1); persist(); start(st.seed);
  };
  o('remodel').onclick = function () { show(2); setGear(true); };
  o('pickm').onclick = function () { setGear(true); };
  o('newpics').onclick = function () { sources = []; notice = ''; persist(); show(1); };
  o('badge').onclick = function () { show('run'); };
  ctx.el.addEventListener('keydown', function (e) { if (e.key === 'Escape' && gear) setGear(false); });

  // ---------- the run, from the generator's mesh_status
  var stale = { run: null, sig: null };
  function sigOf(stream) { var s = stream && stream[0]; return s ? String(s.id) + '|' + s.channel + '|' + JSON.stringify(s.data || '').slice(0, 160) : ''; }
  function freshStatus() {
    var run = String((ctx.run && ctx.run.id) || ''), stream = ((ctx.input('status') || {}).stream || []);
    if (stale.run === null) stale.run = run;
    else if (run !== stale.run) { stale.run = run; stale.sig = sigOf(stream) || null; }
    if (stale.sig && sigOf(stream) !== stale.sig) stale.sig = null;
    return stale.sig ? [] : stream;
  }
  var NAMES = { awaiting_upload: 'Sending the pictures', upload_failed: 'Live transfer failed', upload_complete: 'Pictures received', installing: 'Installing (first time only)',
    loading: 'Loading the model', generating: 'Building the meshes', exported: 'Exporting', done: 'Done', idle: 'Ready', ready: 'Ready', preparing: 'Preparing' };
  var active = false, idleSeen = {};
  function refresh() {
    active = !!(busy || (ctx.run && ctx.run.active));
    var items = freshStatus().filter(function (x) { return x.channel === 'mesh_status' && x.data && typeof x.data === 'object'; });
    serve(items);
    if (items.some(function (x) { return x.data.stage === 'upload_failed'; }) && !st.compact) { st.compact = true; persist(); }
    var last = items.length ? items[items.length - 1].data : null, r = ctx.run || {};
    var idle = !active && last && last.stage === 'idle' && !items.some(function (x) { return x.data.stage === 'generating' || x.data.stage === 'done'; });
    if (idle && page === 'run' && !idleSeen[r.id]) { idleSeen[r.id] = 1; notice = ''; show(sources.length ? 3 : 1); return; }
    var failed = !active && ['failed', 'canceled', 'lost'].indexOf(r.status) >= 0, done = !active && r.status === 'succeeded';
    var pct = last && isFinite(+last.percent) ? Math.max(0, Math.min(100, +last.percent)) : 0;
    if (done) pct = 100;
    var phase, detail;
    if (failed) { phase = 'Run ' + r.status; detail = r.note || 'Open the run log for the reason.'; }
    else if (done) { phase = 'Done'; detail = (last && last.message) || 'The meshes are ready.'; }
    else if (!active) { phase = 'Ready'; detail = ''; }
    else if (last && last.stage) { phase = (NAMES[last.stage] || last.stage) + (last.stage === 'done' ? '' : ELL); detail = last.message || ''; }
    else { phase = r.status === 'queued' || r.status === 'waiting' ? 'Waiting for a GPU worker' + ELL : 'Starting' + ELL; detail = sendInfo || r.note || ''; }
    o('badge').style.display = active && page !== 'run' ? '' : 'none';
    o('badge').textContent = 'Run #' + (r.id || '') + ' ' + DOT + ' ' + Math.round(pct) + '%';
    o('go3').disabled = active;
    o('after').style.display = active ? 'none' : '';
    o('pulse').style.display = active ? '' : 'none';
    o('rkick').textContent = r.id ? 'Run #' + r.id + (r.status ? ' ' + DOT + ' ' + r.status : '') : 'Starting';
    o('rphase').textContent = phase; o('rdetail').textContent = detail;
    o('bar').style.width = Math.round(pct) + '%'; o('pct').textContent = Math.round(pct) + '%';
    var tags = lastRun ? [lastRun.model, lastRun.quality + ' quality', lastRun.meshes + ' mesh' + (lastRun.meshes === 1 ? '' : 'es'), 'seed ' + lastRun.seed].concat(lastRun.quant && lastRun.quant !== 'original' ? [QUANTS.filter(function (q) { return q[0] === lastRun.quant; })[0][1]] : []) : [];
    o('rsum').innerHTML = tags.map(function (t) { return '<span class="ms-tag">' + esc(t) + '</span>'; }).join('');
    var ev = o('events'); ev.replaceChildren();
    items.filter(function (x) { return !x.data.heartbeat && x.data.message; }).slice(-5).reverse().forEach(function (x) { var d = document.createElement('div'); d.textContent = DOT + ' ' + x.data.message; ev.appendChild(d); });
    if (page === 1) paintPics();
    if (active) kick();
  }
  function theme() { root.classList.toggle('dk', ctx.theme === 'dark'); }
  ctx.on('update', function () { theme(); refresh(); });
  ctx.on('run', function () { if (ctx.run && ctx.run.active && page !== 'run') show('run'); else refresh(); });
  try { ctx.on('theme', theme); } catch (e) {}
  timers.push(setInterval(theme, 1500));
  timers.push(setInterval(function () { if (active) refresh(); }, 2000));

  // ---------- wavy rings around the logo: fast while building
  var lg = o('logo'), cv = document.createElement('canvas'); cv.className = 'ms-ring'; root.insertBefore(cv, lg.nextSibling);
  var g2 = cv.getContext('2d'), raf = 0, lastF = 0, lastT = performance.now(), energy = 0, ph = [0, 0, 0];
  function drawRing() {
    var b = root.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, W = Math.round(b.width * dpr), H = Math.round(b.height * dpr);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g2.clearRect(0, 0, W, H);
    var lb = lg.style.display === 'block' ? lg.getBoundingClientRect() : null; if (lb && (!lb.width || !lb.height)) lb = null;
    var cx = (lb ? lb.left + lb.width / 2 - b.left : b.width / 2) * dpr, cy = (lb ? lb.top + lb.height / 2 - b.top : b.height / 2) * dpr;
    var R = (lb ? Math.max(lb.width, lb.height) / 2 * 1.08 + 16 : Math.min(b.width, b.height) * 0.24) * dpr, e = energy;
    var cols = ['255,255,255', '125,211,252', '96,165,250'];
    for (var k = 2; k >= 0; k--) {
      var amp = (4 + 18 * e) * dpr, rk = R + k * 11 * dpr, p = ph[k];
      g2.beginPath();
      for (var i = 0; i <= 200; i++) {
        var a = i / 200 * Math.PI * 2;
        var w = Math.sin(a * (5 + k) + p) * 0.55 + Math.sin(a * (9 + 2 * k) - p * 1.4) * 0.3 + Math.sin(a * 3 + p * 0.45 + k * 2) * 0.15;
        var rr = rk + w * amp, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
        if (i) g2.lineTo(x, y); else g2.moveTo(x, y);
      }
      g2.closePath();
      g2.strokeStyle = 'rgba(' + cols[k] + ',' + ((k ? 0.5 : 0.9) * e).toFixed(3) + ')';
      g2.lineWidth = (k ? 1.6 : 2.6) * dpr; g2.shadowColor = 'rgba(125,211,252,.6)'; g2.shadowBlur = (k ? 6 : 16) * dpr * e;
      g2.stroke();
    }
  }
  function frame(now) {
    raf = 0; if (!alive || !cv.isConnected) return;
    var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    var gen = active && page === 'run', want = gen ? 1 : 0;
    energy += (want - energy) * (want > energy ? 0.08 : 0.05);
    for (var k = 0; k < 3; k++) ph[k] += dt * (gen ? 3.4 : 1.5) * (1 + k * 0.3);
    if (energy > 0.01) { if (now - lastF > 30) { lastF = now; drawRing(); } } else { energy = 0; g2.clearRect(0, 0, cv.width, cv.height); }
    if (gen || energy > 0) raf = requestAnimationFrame(frame);
  }
  function kick() { if (alive && !raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  timers.push(setInterval(kick, 400));
  window.__meshStudio = { dispose: function () {
    alive = false; timers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); if (raf) cancelAnimationFrame(raf); raf = 0;
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
  } };
  try {
    var lgA = ctx.assets && ctx.assets.find(['textures/esacode-logo.png', 'esacode-logo.png']);
    if (lgA) Promise.resolve(ctx.assets.url(lgA)).then(function (u) { if (u) { lg.src = u; lg.style.display = 'block'; } }).catch(function () {});
  } catch (e) {}

  header(); theme(); autoViews(); changed();
  if (ctx.run && ctx.run.active) page = 'run';
  if (page === 'run' && !(ctx.run && ctx.run.id)) page = 1;
  show(page);
}

/**
 * VIZ3D Core — hệ thống dùng chung cho skill "mo-phong-3d".
 * VERSION: VIZ3D-V1.0.0
 *
 * Vai trò giống file .sty trong LaTeX: ĐỌC-ĐỂ-DÙNG, không sửa khi dựng một
 * mô phỏng thông thường; nhúng verbatim vào file .html cuối cùng để chạy offline.
 *
 * Cung cấp:
 *   VIZ3D.installStyles()                     — nạp toàn bộ CSS (giao diện tối kỹ thuật)
 *   VIZ3D.createBase(canvas, THREE, opts)     — renderer + scene + camera + đèn + vật liệu
 *   VIZ3D.Orbit(camera, dom, THREE, opts)     — camera quỹ đạo tự viết (KHÔNG cần OrbitControls)
 *   VIZ3D.makeLabel(text, THREE, opts)        — nhãn chữ 3D (Sprite + CanvasTexture)
 *   VIZ3D.lineChart(canvas, cfg)              — vẽ đồ thị 2D (dao động ký / F–x / ...)
 *   VIZ3D.fitLine(points)                     — hồi quy tuyến tính -> {m,b,r2}
 *   VIZ3D.arrowCone(THREE, color) / orientArrow(mesh, dir, UP)
 *   VIZ3D.toast(msg) / setStatus(kind, text)
 *   VIZ3D.fmtVN(x, d)                          — định dạng số kiểu Việt Nam (dấu phẩy thập phân)
 */
(function (global) {
  'use strict';
  var VERSION = 'VIZ3D-V1.0.0';

  /* ----------------------------------------------------------------------- *
   * 1. CSS — hệ thống giao diện tối, phù hợp làm nổi trường/tia sáng vật lí. *
   * ----------------------------------------------------------------------- */
  var CSS = String.raw`
:root{
  --v3-bg-0:#0a0d13; --v3-bg-1:#0e131c; --v3-panel:#111825; --v3-panel-2:#0d131e;
  --v3-line:#22304a; --v3-line-soft:#1a2536;
  --v3-txt:#e9eef6; --v3-muted:#93a1b5; --v3-muted-2:#6f7f96;
  --v3-accent:#39b7ff; --v3-accent-dim:#1d6ea0;
  --v3-red:#ff5457; --v3-blue:#39b7ff; --v3-green:#33cf74; --v3-amber:#ffb020;
  --v3-radius:11px;
  --v3-panel-w:344px;
  --v3-font:'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
  --v3-mono:ui-monospace,'SFMono-Regular','Cascadia Mono','Consolas','Liberation Mono',monospace;
}
*{box-sizing:border-box}
html,body{height:100%;margin:0;overflow:hidden;background:var(--v3-bg-0);color:var(--v3-txt);
  font-family:var(--v3-font);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
#app{position:fixed;inset:0;display:flex}
#stage{position:relative;flex:1 1 auto;min-width:0;
  background:radial-gradient(120% 120% at 42% 28%, #16202f 0%, #0c111a 46%, #070a0f 100%)}
#scene{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;cursor:grab}
#scene:active{cursor:grabbing}
#labels{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.v3-lab{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;
  font:600 12px/1 var(--v3-font);color:var(--v3-txt);background:rgba(11,16,25,.82);
  border:1px solid var(--v3-line-soft);border-radius:999px;padding:3px 9px}
.stage-head{position:absolute;left:20px;top:16px;max-width:min(560px,64vw);z-index:6;pointer-events:none}
.stage-head h1{margin:0;font-size:19px;font-weight:700;letter-spacing:.1px}
.stage-head p{margin:5px 0 0;font-size:12.5px;line-height:1.5;color:var(--v3-muted);font-weight:400}
#hint{position:absolute;right:18px;top:16px;z-index:6;max-width:min(360px,52vw);cursor:pointer;
  font:500 12px/1.45 var(--v3-font);color:var(--v3-muted);background:rgba(11,16,25,.72);
  border:1px solid var(--v3-line-soft);border-left:3px solid var(--v3-accent);border-radius:8px;padding:8px 11px}
#hint b{color:var(--v3-txt)}
#viewbar{position:absolute;left:20px;bottom:16px;z-index:6;display:flex;gap:6px;flex-wrap:wrap;max-width:70vw}
#viewbar button,.v3-viewbtn{font:600 12px var(--v3-font);color:var(--v3-txt);background:rgba(11,16,25,.72);
  border:1px solid var(--v3-line-soft);border-radius:8px;padding:6px 10px;cursor:pointer}
#viewbar button:hover{border-color:var(--v3-accent-dim);background:#132132}
#viewbar button.on{border-color:var(--v3-accent);background:rgba(57,183,255,.14);color:#cdecff}
#toast{position:absolute;left:50%;bottom:64px;transform:translate(-50%,14px);opacity:0;z-index:12;
  background:#0b1220;color:#eaf4f2;border:1px solid var(--v3-line);font:600 13px var(--v3-font);
  padding:9px 16px;border-radius:9px;transition:.28s ease;pointer-events:none;max-width:80%;text-align:center}
#toast.on{opacity:1;transform:translate(-50%,0)}
.legend{position:absolute;left:20px;bottom:60px;z-index:6;display:flex;flex-wrap:wrap;gap:6px 14px;
  background:rgba(11,16,25,.62);border:1px solid var(--v3-line-soft);padding:8px 12px;border-radius:10px;max-width:66vw}
.legend span{display:inline-flex;align-items:center;gap:7px;font-size:11.5px;color:var(--v3-muted)}
.legend .sw{width:11px;height:11px;border-radius:3px;box-shadow:0 0 8px currentColor}

#panel{flex:0 0 var(--v3-panel-w);width:var(--v3-panel-w);border-left:1px solid var(--v3-line);
  display:flex;flex-direction:column;height:100%;background:linear-gradient(180deg,var(--v3-panel),var(--v3-panel-2))}
.v3-scroll{overflow-y:auto;padding:16px 16px 26px;scrollbar-width:thin;scrollbar-color:#2a3a55 transparent}
.v3-scroll::-webkit-scrollbar{width:8px}.v3-scroll::-webkit-scrollbar-thumb{background:#26364f;border-radius:8px}
.v3-group{margin-bottom:18px}
.v3-group h2{margin:0 0 9px;font:600 11px/1 var(--v3-font);letter-spacing:1.4px;color:var(--v3-muted-2);text-transform:uppercase}
.v3-btns{display:grid;grid-template-columns:1fr 1fr;gap:7px}
.v3-b{appearance:none;border:1px solid var(--v3-line);background:#0f1826;color:var(--v3-txt);
  padding:9px 10px;border-radius:9px;font:500 12.5px var(--v3-font);cursor:pointer;text-align:center;
  transition:border-color .15s,background .15s,transform .05s}
.v3-b:hover{border-color:var(--v3-accent-dim);background:#132132}
.v3-b:active{transform:translateY(1px)}
.v3-b.on{border-color:var(--v3-accent);background:rgba(57,183,255,.14);color:#cdecff}
.v3-b.wide{grid-column:1/-1}
.v3-b.primary{background:var(--v3-accent);border-color:var(--v3-accent);color:#062033;font-weight:700}
.v3-b.warn{color:var(--v3-red);border-color:#5a2530;background:#160f14}
.v3-b:disabled{opacity:.42;cursor:not-allowed}
.v3-toggle{display:flex;align-items:center;gap:11px;padding:8px 4px;cursor:pointer;user-select:none;border-radius:8px}
.v3-toggle:hover{background:#0f1826}
.v3-toggle input{position:absolute;opacity:0;pointer-events:none}
.v3-box{width:19px;height:19px;border-radius:6px;border:1.6px solid var(--v3-line);flex:0 0 auto;
  display:grid;place-items:center;background:#0d1523;transition:all .15s}
.v3-toggle input:checked + .v3-box{background:var(--v3-accent);border-color:var(--v3-accent)}
.v3-box svg{width:12px;height:12px;opacity:0;transform:scale(.6);transition:all .15s}
.v3-toggle input:checked + .v3-box svg{opacity:1;transform:scale(1)}
.v3-toggle .lbl{font:500 13.5px/1.25 var(--v3-font)}.v3-toggle .lbl i{font-style:normal;color:var(--v3-muted-2);font-size:11.5px}
.v3-dot{width:9px;height:9px;border-radius:50%;margin-left:auto;box-shadow:0 0 7px currentColor;flex:0 0 auto}
.v3-seg{display:flex;background:#0d1523;border:1px solid var(--v3-line);border-radius:9px;padding:3px;gap:3px}
.v3-seg button{flex:1;appearance:none;border:0;background:transparent;color:var(--v3-muted);
  font:500 12.5px var(--v3-font);padding:8px 6px;border-radius:6px;cursor:pointer;transition:all .15s}
.v3-seg button[aria-pressed=true],.v3-seg button.on{background:rgba(57,183,255,.16);color:#cdecff}
.v3-slider{margin:2px 0 14px}
.v3-slider .row{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}
.v3-slider .row label{font:500 13px var(--v3-font)}
.v3-slider .row .val{font:700 13px var(--v3-mono);color:#cdecff}
input[type=range]{-webkit-appearance:none;width:100%;height:4px;border-radius:4px;background:#20304a;outline:none;margin:0}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:17px;height:17px;border-radius:50%;
  background:var(--v3-accent);cursor:pointer;border:3px solid var(--v3-bg-1);box-shadow:0 0 0 1px var(--v3-accent)}
input[type=range]::-moz-range-thumb{width:17px;height:17px;border-radius:50%;background:var(--v3-accent);
  cursor:pointer;border:3px solid var(--v3-bg-1);box-shadow:0 0 0 1px var(--v3-accent)}
.v3-readout{background:#0d1523;border:1px solid var(--v3-line);border-radius:10px;padding:12px 13px;margin-top:4px}
.v3-readout .line{display:flex;justify-content:space-between;align-items:baseline;padding:6px 0;
  border-bottom:1px dashed var(--v3-line-soft);font:500 13px var(--v3-font)}
.v3-readout .line:last-child{border-bottom:0}
.v3-readout .line span{color:var(--v3-muted)}.v3-readout .line b{font:700 13px var(--v3-mono)}.v3-readout .line b.accent{color:#cdecff}
.v3-chips{display:grid;grid-template-columns:repeat(var(--v3-chip-cols,4),1fr);gap:6px}
.v3-chip{background:#0d1523;border:1px solid var(--v3-line);border-radius:9px;padding:7px 3px;text-align:center;min-width:0}
.v3-chip .k{font:700 10px/1 var(--v3-font);color:var(--v3-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v3-chip .v{font:700 20px/1.1 var(--v3-mono);color:#f2faf8;margin-top:3px;letter-spacing:-.02em;white-space:nowrap}
.v3-chip .u{font:500 9.5px/1 var(--v3-mono);color:var(--v3-muted-2);margin-top:2px;white-space:nowrap}
.v3-chip.hero .v{color:#ffd9a0}
#status{display:flex;align-items:center;gap:7px;margin-top:8px;font:600 12px/1.3 var(--v3-font)}
#statusDot{width:9px;height:9px;border-radius:50%;background:var(--v3-green);flex:0 0 auto}
#status.warn{color:var(--v3-amber)}#status.warn #statusDot{background:var(--v3-amber)}
#status.open{color:var(--v3-muted)}#status.open #statusDot{background:var(--v3-muted-2)}
#status.ok{color:var(--v3-green)}
#tabs{display:flex;border-bottom:1px solid var(--v3-line);margin-bottom:12px}
#tabs button{flex:1;font:700 12px var(--v3-font);padding:10px 4px;border:0;background:transparent;
  color:var(--v3-muted-2);cursor:pointer;border-bottom:2.5px solid transparent}
#tabs button[aria-selected=true]{color:var(--v3-txt);border-bottom-color:var(--v3-accent)}
.v3-tabpane{display:none}.v3-tabpane.on{display:block}
.v3-card{background:#0a1017;border:1px solid var(--v3-line);border-radius:10px;padding:9px 10px;margin-bottom:9px}
.v3-card h3{margin:0 0 6px;font:700 11.5px var(--v3-font);color:var(--v3-muted);letter-spacing:.02em}
canvas.v3-plot{display:block;width:100%;height:auto;border-radius:6px}
.v3-fit{margin-top:6px;font:600 11.5px/1.5 var(--v3-mono);color:var(--v3-muted)}.v3-fit b{color:var(--v3-txt)}
.v3-table{width:100%;border-collapse:collapse;font:600 12.5px var(--v3-mono)}
.v3-table th{font:700 10px var(--v3-font);letter-spacing:.05em;color:var(--v3-muted);padding:5px 4px;border-bottom:1.5px solid var(--v3-line);text-align:right}
.v3-table th:first-child{text-align:left}
.v3-table td{padding:4px;border-bottom:1px solid var(--v3-line-soft);text-align:right;color:var(--v3-txt)}
.v3-table td:first-child{text-align:left;color:var(--v3-muted-2)}
.v3-empty{padding:26px 10px;text-align:center;color:var(--v3-muted-2);font:500 12.5px/1.6 var(--v3-font)}
.v3-help{font:400 12px/1.6 var(--v3-font);color:var(--v3-muted)}
.v3-help b{color:var(--v3-txt);font-weight:600}
.v3-kbd{background:#1a2436;border:1px solid var(--v3-line);border-bottom-width:2px;border-radius:5px;padding:1px 6px;font:600 11px var(--v3-mono);color:#cdecff}
.v3-hint-sm{font:400 11px/1.45 var(--v3-font);color:var(--v3-muted-2);margin:7px 2px 0}
.drawer-handle{display:none}
@media (max-width:820px){
  #app{flex-direction:column}#stage{flex:1 1 auto;height:100%}
  #panel{position:fixed;left:0;right:0;bottom:0;width:100%;height:66vh;flex:none;border-left:0;
    border-top:1px solid var(--v3-line);border-radius:16px 16px 0 0;
    transform:translateY(calc(100% - 52px));transition:transform .28s cubic-bezier(.4,0,.2,1);z-index:20;
    box-shadow:0 -18px 40px rgba(0,0,0,.5)}
  #panel.open{transform:translateY(0)}
  .drawer-handle{display:flex;align-items:center;justify-content:center;gap:9px;height:52px;cursor:pointer;
    position:relative;font:600 13px var(--v3-font);color:#cdecff}
  .drawer-handle::before{content:"";position:absolute;top:8px;left:50%;transform:translateX(-50%);
    width:38px;height:4px;border-radius:4px;background:#33445f}
  .stage-head{max-width:80vw}.legend{max-width:88vw}#hint{max-width:62vw;top:132px;right:12px}
  #viewbar{bottom:62px;max-width:calc(100vw - 40px);flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#viewbar button{flex:none}.legend{bottom:104px;max-height:66px;overflow:auto}.cap{bottom:180px!important;max-width:calc(100vw - 32px)!important}
}
#v3PanelTgl{position:absolute;top:50%;right:0;transform:translateY(-50%);z-index:15;display:none;align-items:center;gap:6px;height:40px;padding:0 12px 0 10px;
  border:1px solid var(--v3-accent-dim);border-right:0;border-radius:10px 0 0 10px;background:rgba(11,16,25,.9);color:#cdecff;
  font:600 12.5px/1 var(--v3-font);cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.4)}
#v3PanelTgl:hover{background:#132132;border-color:var(--v3-accent)}
body.v3-nopanel #v3PanelTgl{display:flex}
.v3-pnlbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px 9px 16px;border-bottom:1px solid var(--v3-line-soft);flex:none}
.v3-pnlbar span{font:600 10.5px var(--v3-font);letter-spacing:.14em;text-transform:uppercase;color:var(--v3-muted-2)}
.v3-pnlbar button{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px;border-radius:7px;border:1px solid var(--v3-line);background:#0d1523;color:#b9c6d8;font:600 12px var(--v3-font);cursor:pointer}
.v3-pnlbar button:hover{border-color:var(--v3-accent);background:#132132;color:#e9eef6}
body.v3-nopanel #panel{display:none}
@media (max-width:820px){#v3PanelTgl,.v3-pnlbar{display:none!important}body.v3-nopanel #panel{display:flex}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

  function installStyles() {
    if (document.getElementById('viz3d-style')) return;
    var s = document.createElement('style');
    s.id = 'viz3d-style'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ----------------------------------------------------------------------- *
   * 2. Palette + base scene (renderer/scene/camera/lights/materials).       *
   * ----------------------------------------------------------------------- */
  var palette = Object.freeze({
    bg: 0x0c111a, red: 0xff5457, blue: 0x39b7ff, green: 0x33cf74, amber: 0xffb020,
    copper: 0xdd8f3e, steel: 0x9aa3ad, steelDark: 0x8b9298, terminal: 0xd3dae2,
    glass: 0xdfe7ef, white: 0xf2f7fc, black: 0x24282b
  });

  function configureRenderer(renderer, THREE) {
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    if ('outputColorSpace' in renderer && THREE && THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    else if ('outputEncoding' in renderer && THREE && THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    return renderer;
  }
  function addDefaultLights(scene, THREE) {
    var amb = new THREE.AmbientLight(0x5b6b82, 0.85); scene.add(amb);
    var key = new THREE.DirectionalLight(0xffffff, 0.95); key.position.set(6, 9, 8); scene.add(key);
    var fill = new THREE.DirectionalLight(0x9fc4ff, 0.5); fill.position.set(-8, 3, -6); scene.add(fill);
    var rim = new THREE.PointLight(0x39b7ff, 0.5, 60); rim.position.set(0, 0, 7); scene.add(rim);
    return { amb: amb, key: key, fill: fill, rim: rim };
  }
  function makeMaterials(THREE) {
    return {
      steel: new THREE.MeshStandardMaterial({ color: palette.steel, metalness: 0.6, roughness: 0.45 }),
      steelDark: new THREE.MeshStandardMaterial({ color: palette.steelDark, metalness: 0.6, roughness: 0.5 }),
      copper: new THREE.MeshStandardMaterial({ color: palette.copper, metalness: 0.85, roughness: 0.32 }),
      terminal: new THREE.MeshStandardMaterial({ color: palette.terminal, metalness: 0.7, roughness: 0.35 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x2f3438, metalness: 0.03, roughness: 0.7 }),
      glass: new THREE.MeshPhongMaterial({ color: palette.glass, transparent: true, opacity: 0.22, shininess: 70, side: THREE.DoubleSide, depthWrite: false }),
      liquid: new THREE.MeshPhongMaterial({ color: 0x65acd0, transparent: true, opacity: 0.42, shininess: 55, depthWrite: false })
    };
  }
  function createBase(canvas, THREE, opts) {
    opts = opts || {};
    installStyles();
    var renderer = configureRenderer(new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true }), THREE);
    renderer.setClearColor(0x000000, 0);
    var scene = new THREE.Scene();
    if (opts.background !== null) scene.background = new THREE.Color(opts.background != null ? opts.background : palette.bg);
    var camera = new THREE.PerspectiveCamera(opts.fov || 42, 1, opts.near || 0.1, opts.far || 400);
    var lights = addDefaultLights(scene, THREE);
    var materials = makeMaterials(THREE);
    return { renderer: renderer, scene: scene, camera: camera, lights: lights, materials: materials };
  }

  /* ----------------------------------------------------------------------- *
   * 3. Orbit — camera quỹ đạo tự viết (kéo xoay, lăn zoom mượt, phải: pan,   *
   *    2 ngón: pinch). Không phụ thuộc OrbitControls -> chạy offline chắc.   *
   *    opts.claimPointer(e) trả về true để nhường thao tác cho thiết bị 3D.  *
   * ----------------------------------------------------------------------- */
  function Orbit(camera, dom, THREE, opts) {
    opts = opts || {};
    this.cam = camera; this.dom = dom; this.THREE = THREE;
    this.enabled = true;
    this.minR = opts.minR || 4; this.maxR = opts.maxR || 40;
    this.minPhi = opts.minPhi || 0.12; this.maxPhi = opts.maxPhi != null ? opts.maxPhi : Math.PI - 0.12;
    this.rotSpeed = opts.rotSpeed || 0.006; this.zoomSpeed = opts.zoomSpeed || 0.0014;
    var t = opts.target || { x: 0, y: 0, z: 0 };
    this.st = { theta: opts.theta != null ? opts.theta : -0.62, phi: opts.phi != null ? opts.phi : 1.12,
      r: opts.r || 14, tx: t.x, ty: t.y, tz: t.z };
    this.goal = Object.assign({}, this.st);
    this.views = opts.views || null;          // {name:{theta,phi,r,target}}
    this.claimPointer = opts.claimPointer || function () { return false; };
    this._pointers = {}; this._n = 0; this._mode = null; this._lx = 0; this._ly = 0; this._pinch = 0;
    this._bind();
    this.apply();
  }
  Orbit.prototype._bind = function () {
    var self = this, dom = this.dom;
    dom.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    dom.addEventListener('pointerdown', function (e) {
      if (!self.enabled) return;
      if (self.claimPointer(e)) return;          // apparatus drag wins
      dom.setPointerCapture && dom.setPointerCapture(e.pointerId);
      self._pointers[e.pointerId] = { x: e.clientX, y: e.clientY }; self._n++;
      self._lx = e.clientX; self._ly = e.clientY;
      if (self._n === 2) { self._mode = 'pinch'; self._pinch = self._pinchDist(); }
      else self._mode = (e.button === 2) ? 'pan' : 'rotate';
    });
    dom.addEventListener('pointermove', function (e) {
      if (!self._pointers[e.pointerId]) return;
      self._pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (self._mode === 'pinch' && self._n >= 2) {
        var d = self._pinchDist(); var ratio = self._pinch / Math.max(d, 1);
        self.goal.r = clamp(self.goal.r * ratio, self.minR, self.maxR); self.st.r = self.goal.r; self._pinch = d; return;
      }
      var dx = e.clientX - self._lx, dy = e.clientY - self._ly; self._lx = e.clientX; self._ly = e.clientY;
      if (self._mode === 'rotate') {
        self.goal.theta -= dx * self.rotSpeed;
        self.goal.phi = clamp(self.goal.phi - dy * self.rotSpeed, self.minPhi, self.maxPhi);
        self.st.theta = self.goal.theta; self.st.phi = self.goal.phi;
      } else if (self._mode === 'pan') {
        self._pan(dx, dy);
      }
    });
    function up(e) { if (self._pointers[e.pointerId]) { delete self._pointers[e.pointerId]; self._n--; } if (self._n < 2) self._mode = self._n === 1 ? 'rotate' : null; }
    dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up); dom.addEventListener('pointerleave', up);
    dom.addEventListener('wheel', function (e) {
      if (!self.enabled) return; e.preventDefault();
      self.goal.r = clamp(self.goal.r * Math.exp(e.deltaY * self.zoomSpeed), self.minR, self.maxR);
    }, { passive: false });
  };
  Orbit.prototype._pinchDist = function () {
    var p = []; for (var k in this._pointers) p.push(this._pointers[k]);
    return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
  };
  Orbit.prototype._pan = function (dx, dy) {
    var T = this.THREE, sp = Math.sin(this.st.phi);
    var fwd = new T.Vector3(-Math.sin(this.st.theta) * sp, -Math.cos(this.st.phi), -Math.cos(this.st.theta) * sp).normalize();
    var up = new T.Vector3(0, 1, 0);
    var right = new T.Vector3().crossVectors(fwd, up).normalize();
    var camUp = new T.Vector3().crossVectors(right, fwd).normalize();
    var sc = this.st.r * 0.0016;
    this.goal.tx += (-dx * sc) * right.x + (dy * sc) * camUp.x;
    this.goal.ty += (-dx * sc) * right.y + (dy * sc) * camUp.y;
    this.goal.tz += (-dx * sc) * right.z + (dy * sc) * camUp.z;
    this.st.tx = this.goal.tx; this.st.ty = this.goal.ty; this.st.tz = this.goal.tz;
  };
  Orbit.prototype.apply = function () {
    var s = this.st, sp = Math.sin(s.phi), cp = Math.cos(s.phi);
    this.cam.position.set(s.tx + s.r * sp * Math.sin(s.theta), s.ty + s.r * cp, s.tz + s.r * sp * Math.cos(s.theta));
    this.cam.lookAt(s.tx, s.ty, s.tz);
  };
  Orbit.prototype.update = function (dt) {
    var k = Math.min(1, dt * 6.5), s = this.st, g = this.goal;
    var d = g.theta - s.theta; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    s.theta += d * k; s.phi += (g.phi - s.phi) * k; s.r += (g.r - s.r) * k;
    s.tx += (g.tx - s.tx) * k; s.ty += (g.ty - s.ty) * k; s.tz += (g.tz - s.tz) * k;
    this.apply();
  };
  Orbit.prototype.setView = function (v, instant) {
    if (v.theta != null) this.goal.theta = v.theta;
    if (v.phi != null) this.goal.phi = v.phi;
    if (v.r != null) this.goal.r = v.r;
    if (v.target) { this.goal.tx = v.target.x; this.goal.ty = v.target.y; this.goal.tz = v.target.z; }
    if (instant) { this.st.theta = this.goal.theta; this.st.phi = this.goal.phi; this.st.r = this.goal.r; this.st.tx = this.goal.tx; this.st.ty = this.goal.ty; this.st.tz = this.goal.tz; this.apply(); }
  };
  Orbit.prototype.goTo = function (name, instant) { if (this.views && this.views[name]) this.setView(this.views[name], instant); };
  Orbit.prototype.resetZoom = function (r) { this.goal.r = r || 14; };

  /* ----------------------------------------------------------------------- *
   * 4. Nhãn chữ 3D (Sprite + CanvasTexture), luôn quay mặt về camera.        *
   * ----------------------------------------------------------------------- */
  function makeLabel(text, THREE, opts) {
    opts = opts || {};
    var fs = opts.fontSize || 46;
    var m = document.createElement('canvas').getContext('2d');
    m.font = '600 ' + fs + "px 'Be Vietnam Pro', system-ui, sans-serif";
    var tw = m.measureText(text).width;
    var c = document.createElement('canvas');
    c.width = Math.ceil(tw + 34); c.height = Math.ceil(fs * 1.6);
    var ctx = c.getContext('2d');
    ctx.font = '600 ' + fs + "px 'Be Vietnam Pro', system-ui, sans-serif";
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillStyle = opts.bg || 'rgba(10,15,24,0.78)';
    roundRect(ctx, 1, 1, c.width - 2, c.height - 2, 14); ctx.fill();
    ctx.strokeStyle = opts.border || 'rgba(120,140,170,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = opts.color || '#eef3fa'; ctx.fillText(text, c.width / 2, c.height / 2 + 2);
    var tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; tex.needsUpdate = true;
    var spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: opts.depthTest === true }));
    var sy = opts.scale || 0.85, sx = sy * (c.width / c.height);
    spr.scale.set(sx, sy, 1);
    if (opts.position) spr.position.copy(opts.position);
    spr.renderOrder = 25;
    return spr;
  }

  /* ----------------------------------------------------------------------- *
   * 5. Đồ thị 2D trên <canvas> (offline, không phụ thuộc thư viện).         *
   *    cfg = { series:[{points:[{x,y}], color, kind:'line'|'dot', width}],  *
   *           xLabel, yLabel, xRange:[min,max], yRange:[min,max], cursorX,  *
   *           fit:{color} }   -> vẽ, trả về {m,b,r2} nếu fit các điểm dot.   *
   * ----------------------------------------------------------------------- */
  function lineChart(canvas, cfg) {
    cfg = cfg || {}; var ctx = canvas.getContext('2d');
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || 300, h = canvas.clientHeight || 160;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    var padL = 40, padB = 26, padT = 10, padR = 10;
    var series = cfg.series || [];
    var all = []; series.forEach(function (s) { (s.points || []).forEach(function (p) { all.push(p); }); });
    var xr = cfg.xRange, yr = cfg.yRange;
    if (!xr) { xr = extent(all, 'x'); }
    if (!yr) { yr = extent(all, 'y'); yr = padRange(yr, 0.12); }
    var X = function (x) { return padL + (x - xr[0]) / (xr[1] - xr[0] || 1) * (w - padL - padR); };
    var Y = function (y) { return (h - padB) - (y - yr[0]) / (yr[1] - yr[0] || 1) * (h - padB - padT); };
    // grid + axes
    ctx.strokeStyle = 'rgba(90,110,140,0.18)'; ctx.lineWidth = 1; ctx.fillStyle = '#6f7f96';
    ctx.font = "10px 'Be Vietnam Pro', monospace"; ctx.textBaseline = 'middle';
    var yticks = ticks(yr[0], yr[1], 4);
    yticks.forEach(function (v) { var y = Y(v); ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(fmtTick(v), padL - 5, y); });
    var xticks = ticks(xr[0], xr[1], 4); ctx.textBaseline = 'top';
    xticks.forEach(function (v) { var x = X(v); ctx.textAlign = 'center'; ctx.fillText(fmtTick(v), x, h - padB + 5); });
    // zero line
    if (yr[0] < 0 && yr[1] > 0) { ctx.strokeStyle = 'rgba(90,110,140,0.4)'; var y0 = Y(0); ctx.beginPath(); ctx.moveTo(padL, y0); ctx.lineTo(w - padR, y0); ctx.stroke(); }
    // axis labels
    ctx.fillStyle = '#93a1b5'; ctx.font = "600 10.5px 'Be Vietnam Pro', sans-serif";
    if (cfg.xLabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(cfg.xLabel, w - padR, h - 2); }
    if (cfg.yLabel) { ctx.save(); ctx.translate(10, padT + 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(cfg.yLabel, 0, 0); ctx.restore(); }
    // series
    var fitInfo = null;
    series.forEach(function (s) {
      var pts = s.points || []; if (!pts.length) return;
      ctx.strokeStyle = s.color || '#39b7ff'; ctx.fillStyle = s.color || '#39b7ff'; ctx.lineWidth = s.width || 1.8;
      if (s.kind === 'dot') { pts.forEach(function (p) { ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), s.dot || 3.2, 0, Math.PI * 2); ctx.fill(); }); }
      else { ctx.beginPath(); pts.forEach(function (p, i) { var xx = X(p.x), yy = Y(p.y); if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); }); ctx.stroke(); }
    });
    // regression fit over first dot-series (or cfg.fitPoints)
    if (cfg.fit) {
      var fp = cfg.fitPoints || (function () { var d = series.find ? series.find(function (s) { return s.kind === 'dot'; }) : null; return d ? d.points : []; })();
      if (fp && fp.length >= 2) {
        fitInfo = fitLine(fp);
        ctx.strokeStyle = cfg.fit.color || 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(X(xr[0]), Y(fitInfo.m * xr[0] + fitInfo.b)); ctx.lineTo(X(xr[1]), Y(fitInfo.m * xr[1] + fitInfo.b)); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    // cursor
    if (cfg.cursorX != null) {
      var cx = X(cfg.cursorX);
      ctx.strokeStyle = 'rgba(220,232,246,0.55)'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx, padT); ctx.lineTo(cx, h - padB); ctx.stroke(); ctx.setLineDash([]);
      series.forEach(function (s) { if (s.kind === 'dot' || !s.points || !s.points.length) return; var yv = sampleAt(s.points, cfg.cursorX); if (yv == null) return; ctx.fillStyle = s.color || '#39b7ff'; ctx.beginPath(); ctx.arc(cx, Y(yv), 3.1, 0, Math.PI * 2); ctx.fill(); });
    }
    return fitInfo;
  }

  function fitLine(points) {
    var n = points.length, sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    for (var i = 0; i < n; i++) { var p = points[i]; sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y; syy += p.y * p.y; }
    var d = n * sxx - sx * sx; var m = d ? (n * sxy - sx * sy) / d : 0; var b = (sy - m * sx) / n;
    var num = n * sxy - sx * sy; var den = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
    var r = den ? num / den : 0; return { m: m, b: b, r2: r * r };
  }

  /* ----------------------------------------------------------------------- *
   * 6. Mũi tên (dòng điện/hướng), toast, status, định dạng số Việt Nam.     *
   * ----------------------------------------------------------------------- */
  function arrowCone(THREE, color, opts) {
    opts = opts || {};
    var mat = new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: opts.emissive || 0.7, metalness: 0.2, roughness: 0.4 });
    return new THREE.Mesh(new THREE.ConeGeometry(opts.radius || 0.12, opts.height || 0.36, 12), mat);
  }
  var _UP = null;
  function orientArrow(mesh, dir, THREE) { if (!_UP) _UP = new THREE.Vector3(0, 1, 0); mesh.quaternion.setFromUnitVectors(_UP, dir); }

  function toast(msg, ms) {
    var el = document.getElementById('toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(el.__t); el.__t = setTimeout(function () { el.classList.remove('on'); }, ms || 1600);
  }
  function setStatus(kind, text) {
    var el = document.getElementById('status'), tx = document.getElementById('statusText');
    if (el) el.className = kind || ''; if (tx) tx.textContent = text || '';
  }
  function fmtVN(x, d) { if (x == null || isNaN(x)) return '—'; return Number(x).toFixed(d == null ? 2 : d).replace('.', ','); }

  /* small helpers */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function extent(arr, key) { if (!arr.length) return [0, 1]; var mn = Infinity, mx = -Infinity; for (var i = 0; i < arr.length; i++) { var v = arr[i][key]; if (v < mn) mn = v; if (v > mx) mx = v; } if (mn === mx) { mn -= 1; mx += 1; } return [mn, mx]; }
  function padRange(r, f) { var d = (r[1] - r[0]) * f; return [r[0] - d, r[1] + d]; }
  function ticks(a, b, n) { var out = [], step = (b - a) / n; for (var i = 0; i <= n; i++) out.push(a + step * i); return out; }
  function fmtTick(v) { var a = Math.abs(v); if (a !== 0 && (a < 0.01 || a >= 10000)) return v.toExponential(1); return (Math.round(v * 100) / 100).toString(); }
  function sampleAt(points, x) { for (var i = 0; i < points.length - 1; i++) { var p = points[i], q = points[i + 1]; if ((x >= p.x && x <= q.x) || (x <= p.x && x >= q.x)) { var t = (x - p.x) / ((q.x - p.x) || 1); return p.y + t * (q.y - p.y); } } return null; }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* nút ẩn/hiện bảng điều khiển bên phải (màn hình rộng); nhớ lựa chọn theo trình duyệt; phím tắt: P */
  function panelToggle() {
    var panel = document.getElementById('panel'), stage = document.getElementById('stage');
    if (!panel || !stage || document.getElementById('v3PanelTgl')) return;
    var b = document.createElement('button'); b.id = 'v3PanelTgl'; b.type = 'button'; b.innerHTML = '‹ Hiện bảng'; b.title = 'Hiện bảng điều khiển (phím P)'; stage.appendChild(b);
    var bar = document.createElement('div'); bar.className = 'v3-pnlbar'; bar.innerHTML = '<span>Bảng điều khiển</span><button type="button" title="Ẩn bảng để mở rộng mô hình (phím P)">Ẩn bảng ›</button>';
    var dh = document.getElementById('drawerHandle'); if (dh && dh.parentNode === panel) panel.insertBefore(bar, dh.nextSibling); else panel.insertBefore(bar, panel.firstChild);
    function set(off, save) { document.body.classList.toggle('v3-nopanel', off);
      if (save) { try { localStorage.setItem('v3-nopanel', off ? '1' : '0'); } catch (e) {} }
      window.dispatchEvent(new Event('resize')); }
    var saved = false; try { saved = localStorage.getItem('v3-nopanel') === '1'; } catch (e) {}
    set(saved, false);
    b.addEventListener('click', function () { set(false, true); });
    bar.querySelector('button').addEventListener('click', function () { set(true, true); });
    window.addEventListener('keydown', function (e) { if ((e.key === 'p' || e.key === 'P') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) set(!document.body.classList.contains('v3-nopanel'), true); });
  }
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', panelToggle); else setTimeout(panelToggle, 0); }

  global.VIZ3D = Object.freeze({
    version: VERSION, css: CSS, palette: palette,
    installStyles: installStyles, configureRenderer: configureRenderer, addDefaultLights: addDefaultLights,
    makeMaterials: makeMaterials, createBase: createBase, panelToggle: panelToggle,
    Orbit: Orbit, makeLabel: makeLabel, lineChart: lineChart, fitLine: fitLine,
    arrowCone: arrowCone, orientArrow: orientArrow, toast: toast, setStatus: setStatus, fmtVN: fmtVN,
    defaults: Object.freeze({ panelWidth: 344, fov: 42, maxPixelRatio: 2 })
  });
  installStyles();
})(typeof window !== 'undefined' ? window : this);

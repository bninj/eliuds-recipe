/* ELIUD's bottle of water: the stage. Real light, real lens, real shutter, for films with depth.

   Every frame is the average of many quick pictures. Between two pictures four things move a little: the clock (motion
   blur), the point on the lens (focus), the point on the sun (soft shadows) and the part of the sky that shines (soft
   light in the corners). That is how a real camera sees, so nothing here is a blur filter or a fake shadow.

   Stage.make({ size, duration, handovers, samples, setup(stage), draw(t, stage) })
   setup runs once and builds the scene. draw puts everything where it is at time t, and nothing else. */
(function (g) {
  const T = g.THREE, V = (a) => new T.Vector3(...a), RAD = Math.PI / 180;

  // Points spread evenly, so that few pictures already look smooth (the R2 sequence).
  const spread = (i, k) => { const a = [0.7548776662466927, 0.5698402909980532, 0.8191725133961645, 0.6710436067037893, 0.5497004779019703, 0.8566748838545029, 0.733891856627126][k]; return (0.5 + a * (i + 1)) % 1; };
  const disk = (u, v) => { const r = Math.sqrt(u), a = 2 * Math.PI * v; return [r * Math.cos(a), r * Math.sin(a)]; };

  /** A flat slab lying on the ground: w along x, d along z, h thick. r: corners seen from above. edge: how round the rim is. */
  const slab = (w, d, h, { r = 0.2, edge = 0.05, steps = 5 } = {}) => {
    const x = w / 2 - edge, y = d / 2 - edge, q = Math.min(r, x, y), s = new T.Shape();
    s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.absarc(x - q, -y + q, q, -Math.PI / 2, 0); s.lineTo(x, y - q); s.absarc(x - q, y - q, q, 0, Math.PI / 2); s.lineTo(-x + q, y); s.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI); s.lineTo(-x, -y + q); s.absarc(-x + q, -y + q, q, Math.PI, 1.5 * Math.PI);
    const geo = new T.ExtrudeGeometry(s, { depth: h - 2 * edge, bevelEnabled: true, bevelSize: edge, bevelThickness: edge, bevelSegments: steps, curveSegments: 14 });
    geo.translate(0, 0, edge); geo.rotateX(-Math.PI / 2); return smooth(geo);
  };
  /** Round edges need shared normals, or every small face catches the light on its own. */
  const smooth = (geo) => { geo.deleteAttribute("uv"); geo.deleteAttribute("normal"); const m = T.mergeVertices(geo, 1e-4); m.computeVertexNormals(); return m; };
  /** Solid letters from an outline (an SVG path, 1000 units to the em, y down). See scripts/outline.mjs. */
  const letter = (d, size, depth, edge = 0.012) => {
    const shapes = new T.SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => T.SVGLoader.createShapes(p)), k = size / 1000;
    const geo = new T.ExtrudeGeometry(shapes, { depth: depth / k, bevelEnabled: edge > 0, bevelSize: edge / k, bevelThickness: edge / k, bevelOffset: -edge / k, bevelSegments: 3, curveSegments: 16 });
    geo.scale(k, -k, k); const i = geo.index; if (i) for (let n = 0; n < i.count; n += 3) { const a = i.getX(n); i.setX(n, i.getX(n + 1)); i.setX(n + 1, a); } else { const p = geo.attributes.position; for (let n = 0; n < p.count; n += 3) { const a = [p.getX(n), p.getY(n), p.getZ(n)]; p.setXYZ(n, p.getX(n + 1), p.getY(n + 1), p.getZ(n + 1)); p.setXYZ(n + 1, ...a); } }
    geo.computeVertexNormals(); return geo;
  };

  const make = ({ size = [1920, 1080], duration, handovers = [], samples = 32, shutter = 0.5, background = "#cfd3da", setup, draw }) => {
    const [W, H] = size, canvas = document.createElement("canvas"); canvas.style.cssText = `display:block;width:${W}px;height:${H}px`; document.body.append(canvas);
    const gl = new T.WebGLRenderer({ canvas, preserveDrawingBuffer: true, antialias: false }); gl.setPixelRatio(1); gl.setSize(W, H, false); gl.shadowMap.enabled = true; gl.shadowMap.type = T.BasicShadowMap; gl.toneMapping = T.NoToneMapping; gl.autoClear = false;
    const scene = new T.Scene(); scene.background = new T.Color(background);
    const eye = new T.PerspectiveCamera(25, W / H, 0.05, 400), lamp = (n) => { const l = new T.DirectionalLight(0xffffff, 1); l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.bias = -0.0002; l.shadow.normalBias = 0.012; scene.add(l, l.target); return l; };
    const sun = lamp(3072), dome = lamp(1024), bounce = new T.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(bounce);
    const target = (type, w = W, h = H, filter = T.NearestFilter) => new T.WebGLRenderTarget(w, h, { type, minFilter: filter, magFilter: filter, depthBuffer: type === T.HalfFloatType && w === W });
    const one = target(T.HalfFloatType), sum = target(T.FloatType); const small = [0, 1].map(() => target(T.HalfFloatType, W / 8, H / 8, T.LinearFilter));

    /** What draw() may change. Lengths are in the scene's own units, angles in degrees. */
    const stage = {
      T, scene, slab, letter, size,
      /** The camera looks at `at` from `far` away, `turn` degrees round and `lift` degrees up. lens: field of view.
          focus: what is sharp, a point [x, y, z] or a distance (default: `at`). open: width of the lens. 0 keeps everything sharp. */
      camera: { at: [0, 0, 0], far: 20, turn: 0, lift: 40, roll: 0, lens: 24, focus: null, open: 0, shift: [0, 0] },
      /** The sun shines from `turn` degrees round and `lift` degrees up. wide: how big it looks, so how soft shadows are.
          far: how far away it stands. Longer than the way to anything outside the picture that throws a shadow into it. */
      sun: { turn: 40, lift: 26, wide: 1.1, power: 6, color: "#ffe6b0", far: 40 },
      sky: { power: 2, color: "#8ebdf0", low: "#d5dcf0" },
      bounce: { power: 0.3, color: "#ffd9b4" },
      /** The part of the ground that needs shadows. Small when the camera is close: shadows get finer. */
      shade: { at: [0, 0, 0], wide: 24 },
      look: { exposure: 0.92, bloom: 0.12, grain: 0.018, vignette: 0.12, contrast: 0.22, color: 1.05, black: 0 },
      onSample: [],
    };
    const tint = (c) => new T.Color(c);

    // ---- type and pictures as ink on a surface ----
    /** Ink on a surface: a plane that lies flat, facing up, w by d. paint(ctx, w, d) draws in the scene's units.
        sharp: pixels to a unit. say and high: the words and the size of the type, for lines that people must read. */
    stage.ink = (w, d, paint, { sharp = 200, rough = 0.8, color = "#ffffff", say = "", high = 0 } = {}) => {
      const c = document.createElement("canvas"); c.width = Math.ceil(w * sharp); c.height = Math.ceil(d * sharp); const x = c.getContext("2d"), tex = new T.CanvasTexture(c);
      tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 16; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.premultiplyAlpha = true;
      const geo = new T.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2);
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, color, roughness: rough, transparent: true, premultipliedAlpha: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.renderOrder = 2; m.say = say; m.high = high;
      m.repaint = (p = paint) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.scale(sharp, sharp); p(x, w, d); tex.needsUpdate = true; }; m.repaint();
      // How much of it the light has printed, from left to right: ink.shown = 0 to 1.
      const shown = { value: 1 }; m.material.onBeforeCompile = (q) => { q.uniforms.shown = shown; q.fragmentShader = "uniform float shown;\n" + q.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor *= 1. - smoothstep(shown * 1.2 - .2, shown * 1.2, vMapUv.x);"); };
      Object.defineProperty(m, "shown", { get: () => shown.value, set: (v) => { shown.value = Math.min(1, Math.max(0, v)); } }); return m;
    };
    /** A solid thing that throws and catches shadows. shadowOnly: unseen, but it still stands in the sun. */
    stage.solid = (geo, { color = "#f3f3f1", rough = 0.55, metal = 0, glow = 0, shadowOnly = false, ...more } = {}) => { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: color, emissiveIntensity: glow, shadowSide: T.FrontSide, ...more })); m.castShadow = m.receiveShadow = true;
      if (shadowOnly) { m.material.colorWrite = m.material.depthWrite = false; m.onBeforeShadow = (_, __, ___, from, geometry) => geometry.setDrawRange(0, from === dome.shadow.camera ? 0 : Infinity); } return m; };
    /** The ground, with a fine tooth so that light has something to catch. */
    stage.ground = (color = "#dcdcdb", { wide = 160, rough = 0.95, tooth = 0.05, seed = 7 } = {}) => {
      const n = 512, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"), d = x.createImageData(n, n); let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      const layers = [[8, 0.35], [32, 0.25], [128, 0.2], [512, 0.45]].map(([k, a]) => { const v = Float32Array.from({ length: k * k }, rnd); return (u, w) => { const X = u * k, Y = w * k, i = Math.floor(X), j = Math.floor(Y), fx = X - i, fy = Y - j, q = (p, r) => v[(p % k) + (r % k) * k], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return a * ((q(i, j) * (1 - sx) + q(i + 1, j) * sx) * (1 - sy) + (q(i, j + 1) * (1 - sx) + q(i + 1, j + 1) * sx) * sy - 0.5); }; });
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 255 * (1 - tooth * 0.6 + tooth * layers.reduce((a, f) => a + f(i / n, j / n), 0)), k = 4 * (i + j * n); d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } x.putImageData(d, 0, 0);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(wide / 7, wide / 7); tex.anisotropy = 16;
      const geo = new T.PlaneGeometry(wide, wide); geo.rotateX(-Math.PI / 2); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, color, roughness: rough })); m.receiveShadow = true; scene.add(m); return m;
    };

    // ---- the camera, the sun and the sky for one of the quick pictures ----
    const from = (turn, lift) => new T.Vector3(Math.sin(turn * RAD) * Math.cos(lift * RAD), Math.sin(lift * RAD), Math.cos(turn * RAD) * Math.cos(lift * RAD));
    const right = new T.Vector3(), up = new T.Vector3(), aim = (l, dir, off) => {
      const { at, wide } = stage.shade, far = off; l.shadow.bias = -0.008 / (off + wide); const c = l.shadow.camera, tx = (l.nudge?.[0] || 0) * (wide / l.shadow.mapSize.x), ty = (l.nudge?.[1] || 0) * (wide / l.shadow.mapSize.x);
      l.target.position.set(at[0] + tx, at[1], at[2] + ty); l.position.copy(l.target.position).addScaledVector(dir, far); l.target.updateMatrixWorld(); l.updateMatrixWorld();
      if (c.right !== wide / 2 || c.far !== far + wide) { c.left = c.bottom = -wide / 2; c.right = c.top = wide / 2; c.near = 0.1; c.far = far + wide; c.updateProjectionMatrix(); }
    };
    const point = (i, n) => {
      const c = stage.camera, at = V(c.at); eye.fov = c.lens; eye.position.copy(at).addScaledVector(from(c.turn, c.lift), c.far); eye.up.set(0, 1, 0); if (c.lift > 89.5) eye.up.set(-Math.sin(c.turn * RAD), 0, -Math.cos(c.turn * RAD)); eye.lookAt(at); if (c.roll) eye.rotateZ(c.roll * RAD);
      eye.updateMatrixWorld(); eye.updateProjectionMatrix(); right.setFromMatrixColumn(eye.matrixWorld, 0); up.setFromMatrixColumn(eye.matrixWorld, 1);
      const p = eye.projectionMatrix.elements, focus = Array.isArray(c.focus) ? V(c.focus).sub(eye.position).dot(at.clone().sub(eye.position).normalize()) : c.focus ?? c.far, [lx, ly] = n > 1 ? disk(spread(i, 0), spread(i, 1)).map((v) => (v * c.open) / 2) : [0, 0];
      eye.position.addScaledVector(right, lx).addScaledVector(up, ly); p[8] -= (p[0] * lx) / focus; p[9] -= (p[5] * ly) / focus;
      p[8] += ((n > 1 ? spread(i, 2) - 0.5 : 0) * 2) / W + 2 * c.shift[0]; p[9] += ((n > 1 ? spread(i, 3) - 0.5 : 0) * 2) / H + 2 * c.shift[1];
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert(); eye.updateMatrixWorld();
    };
    const shine = (i, n) => {
      const s = stage.sun, dir = from(s.turn, s.lift), side = new T.Vector3(dir.z, 0, -dir.x).normalize(), over = new T.Vector3().crossVectors(dir, side), [a, b] = n > 1 ? disk(spread(i, 4), spread(i, 5)) : [0, 0], w = Math.tan((s.wide / 2) * RAD);
      dir.addScaledVector(side, a * w).addScaledVector(over, b * w).normalize(); sun.nudge = [2 * spread(i, 6) - 1, 2 * spread(i, 2) - 1]; sun.color.copy(tint(s.color)); sun.intensity = s.power; sun.castShadow = s.power > 0; aim(sun, dir, stage.sun.far || 40);
      // The sky: one direction for each picture, spread evenly over the whole dome.
      const k = (i * 0.6180339887498949) % 1, y = n > 1 ? 0.06 + 0.94 * ((i + 0.5) / n) : 0.8, q = Math.sqrt(1 - y * y), d = new T.Vector3(Math.cos(2 * Math.PI * k) * q, y, Math.sin(2 * Math.PI * k) * q);
      dome.nudge = [spread(i, 3) - 0.5, spread(i, 2) - 0.5]; dome.color.copy(tint(stage.sky.low)).lerp(tint(stage.sky.color), Math.min(1, y * 1.6)); dome.intensity = 2 * stage.sky.power; aim(dome, d, Math.min(14, stage.shade.wide * 0.7));
      bounce.color.copy(tint(stage.sky.color)).multiplyScalar(0.25); bounce.groundColor.copy(tint(stage.bounce.color)); bounce.intensity = stage.bounce.power;
      stage.now = { sun: dir, i, n }; stage.onSample.forEach((f) => f(stage.now));
    };

    // ---- the finished frame ----
    const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), room = new T.Scene(); room.add(quad); quad.frustumCulled = false;
    const pass = (frag, uniforms, more = {}) => new T.ShaderMaterial({ uniforms, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "varying vec2 u;" + frag, depthTest: false, depthWrite: false, blending: T.NoBlending, ...more });
    const add = pass("uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(a,u).rgb,vec3(24.))*k,1.);}", { a: { value: one.texture }, k: { value: 1 } }, { blending: T.CustomBlending ?? 5, blendEquation: 100, blendSrc: 201, blendDst: 201, transparent: true });
    const shrink = pass("uniform sampler2D a;uniform vec2 s;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=min(texture2D(a,u+(vec2(float(i),float(j))-1.5)*2.*s).rgb,vec3(6.));gl_FragColor=vec4(c/16.,1.);}", { a: { value: sum.texture }, s: { value: new T.Vector2(1 / W, 1 / H) } });
    const haze = pass("uniform sampler2D a;uniform vec2 s;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float k=exp(-float(i*i)/50.);c+=texture2D(a,u+float(i)*s).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}", { a: { value: null }, s: { value: new T.Vector2() } });
    const finish = pass(`uniform sampler2D a,b;uniform float exposure,bloom,grain,vignette,contrast,color,black,seed;uniform vec2 size;
      vec3 film(vec3 v){ // colours stay true until they are nearly white (Khronos PBR Neutral), then a gentle S curve
        float m=min(v.r,min(v.g,v.b)),o=m<.08?m-6.25*m*m:.04;v-=o;float p=max(v.r,max(v.g,v.b));if(p>.76){float n=1.-.0576/(p+.24-.76);v*=n/p;v=mix(v,vec3(n),1.-1./(.15*(p-n)+1.));}
        v=mix(12.92*v,1.055*pow(max(v,0.),vec3(1./2.4))-.055,step(.0031308,v));float l=dot(v,vec3(.2126,.7152,.0722));v=l+(v-l)*color;
        v=clamp(v,0.,1.);return mix(v,v*v*(3.-2.*v),contrast);}
      float r(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec3 c=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,bloom)*exposure;vec2 d=(u-.5)*vec2(size.x/size.y,1.);c*=1.-vignette*smoothstep(.2,1.1,length(d));c=film(c);c=c*(1.-black)+black*vec3(.05,.06,.09);
        vec2 p=gl_FragCoord.xy+seed*vec2(131.,71.);c+=(r(p)+r(p+19.7)-1.)*grain*(1.-.5*dot(c,vec3(.333)));gl_FragColor=vec4(c,1.);}`,
      { a: { value: sum.texture }, b: { value: small[0].texture }, size: { value: new T.Vector2(W, H) }, seed: { value: 0 }, ...Object.fromEntries(["exposure", "bloom", "grain", "vignette", "contrast", "color", "black"].map((k) => [k, { value: 0 }])) });
    const run = (m, to) => { quad.material = m; gl.setRenderTarget(to); gl.render(room, flat); };

    let ready = false; const clampT = (t) => Math.min(duration, Math.max(0, t));
    /** Draw time t as a finished frame. n: how many pictures to average. fps: how long the shutter is open. */
    const frame = (t, n = typeof samples === "function" ? samples(t) : samples, fps = 60) => {
      if (!ready) return; gl.setRenderTarget(sum); gl.setClearColor(0, 0); gl.clear();
      for (let i = 0; i < n; i++) {
        const when = n > 1 ? (((i * 7 + 3) % n) + 0.5) / n : 0; draw(clampT(t + (when * shutter) / fps), stage); point(i, n); shine(i, n);
        gl.setRenderTarget(one); gl.clear(); gl.render(scene, eye); add.uniforms.k.value = 1 / n; run(add, sum);
      }
      run(shrink, small[0]); for (const s of [1, 2.2]) { haze.uniforms.a.value = small[0].texture; haze.uniforms.s.value.set((8 * s) / W, 0); run(haze, small[1]); haze.uniforms.a.value = small[1].texture; haze.uniforms.s.value.set(0, (8 * s) / H); run(haze, small[0]); }
      for (const k in stage.look) if (finish.uniforms[k]) finish.uniforms[k].value = stage.look[k]; finish.uniforms.seed.value = Math.round(t * 60) % 97; run(finish, null);
    };
    /** Where a thing is in the picture at time t: [left, top, right, bottom]. Used by the checker. */
    const hull = [], box = new T.Box3(), corner = new T.Vector3(), where = (o) => {
      box.setFromObject(o); const r = [1e9, 1e9, -1e9, -1e9]; for (let k = 0; k < 8; k++) { corner.set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z).project(eye); const x = ((corner.x + 1) / 2) * W, y = ((1 - corner.y) / 2) * H; hull[k] = [x, y]; r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); } return r;
    };
    g.__stage = stage; g.__at = (t) => { draw(clampT(t), stage); point(0, 1); scene.updateMatrixWorld(); const out = [], ahead = new T.Vector3(); eye.getWorldDirection(ahead); const px = (o) => (o.high * H) / (2 * Math.tan((eye.fov * RAD) / 2) * Math.max(0.01, o.getWorldPosition(corner).sub(eye.position).dot(ahead))); scene.traverse((o) => { if (!o.name && !o.say) return; let on = true; for (let p = o; p; p = p.parent) on &&= p.visible; out.push({ name: o.name, say: o.say || "", on, box: where(o), clear: (o.material?.opacity ?? 1) * ((o.shown ?? 1) < 1 ? 0 : 1), hull: hull.slice(), px: o.high ? px(o) : 0 }); }); return out; };

    (async () => {
      await document.fonts.ready; await Promise.all([...document.fonts].map((f) => f.load())); await setup(stage); ready = true;
      g.__render = (t, n, fps) => frame(t, n, fps); g.__film = { size, duration, handovers, stage: true };
      const q = new URLSearchParams(location.search); if (navigator.webdriver || q.has("still")) { if (q.has("still")) frame(+q.get("still") || 0); return; }
      // Preview in a normal browser: few pictures while it plays, all of them when it is paused.
      let t = 0, last = performance.now(), on = true, still = 0; const fit = () => { document.documentElement.style.zoom = Math.min(innerWidth / W, innerHeight / H); }; fit(); addEventListener("resize", fit);
      addEventListener("keydown", (e) => { still = 0; if (e.key === " ") on = !on; if (e.key === "0") t = 0; if (e.key === "ArrowRight") { on = false; t += 1 / 60; } if (e.key === "ArrowLeft") { on = false; t -= 1 / 60; } document.title = `${t.toFixed(2)} s`; });
      const loop = (now) => { if (on) t = (t + (now - last) / 1000) % duration; last = now; if (on) frame(t, 8); else if (!still++) frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    })();
  };
  g.Stage = { make, slab, letter };
})(window);

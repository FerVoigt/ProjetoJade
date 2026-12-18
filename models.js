/* Vale de Jade — procedural character, creature and prop models.
   Every model is original procedural art built from Three.js primitives.
   Static parts of a model are merged into one mesh (with vertex colors) so a
   detailed character costs only a handful of draw calls. Cel shading comes
   from a shared gradient map and an inverted-hull outline. */
(function (root) {
  "use strict";
  function create(T) {
    const gradient = (() => {
      const data = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
      const tex = new T.DataTexture(data, 4, 1, T.RGBAFormat);
      tex.minFilter = tex.magFilter = T.NearestFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      return tex;
    })();
    const outlineMats = new Map();
    function outlineMaterial(width = 0.028, color = "#1d2b2f") {
      const key = width + color;
      if (outlineMats.has(key)) return outlineMats.get(key);
      const m = new T.MeshBasicMaterial({ color, side: T.BackSide });
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace(
          "#include <begin_vertex>",
          "vec3 transformed = position + normalize(normal) * " + width.toFixed(4) + ";",
        );
      };
      m.customProgramCacheKey = () => "outline" + key;
      m.userData.shared = true;
      outlineMats.set(key, m);
      return m;
    }
    function toon(color = "#ffffff", extra = {}) {
      return new T.MeshToonMaterial({ color, gradientMap: gradient, vertexColors: true, ...extra });
    }
    const glowMats = new Map();
    function glowMaterial() {
      if (!glowMats.has("v")) {
        const m = new T.MeshBasicMaterial({ vertexColors: true, fog: true });
        m.userData.shared = true;
        glowMats.set("v", m);
      }
      return glowMats.get("v");
    }
    const tmpColor = new T.Color(),
      tmpMatrix = new T.Matrix4(),
      tmpQuat = new T.Quaternion(),
      tmpEuler = new T.Euler(),
      tmpScale = new T.Vector3(),
      tmpPos = new T.Vector3();
    // Kit collects primitive parts and merges them into one geometry per layer.
    class Kit {
      constructor() {
        this.layers = { lit: [], glow: [] };
      }
      add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, layer = "lit") {
        let g = geo.index ? geo.toNonIndexed() : geo.clone();
        if (geo.index) geo.dispose();
        g.deleteAttribute("uv");
        if (!g.attributes.normal) g.computeVertexNormals();
        tmpEuler.set(rx, ry, rz);
        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(sx, sy, sz);
        tmpPos.set(x, y, z);
        tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
        g.applyMatrix4(tmpMatrix);
        tmpColor.set(color);
        const n = g.attributes.position.count,
          c = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          c[i * 3] = tmpColor.r;
          c[i * 3 + 1] = tmpColor.g;
          c[i * 3 + 2] = tmpColor.b;
        }
        g.setAttribute("color", new T.BufferAttribute(c, 3));
        this.layers[layer].push(g);
        return this;
      }
      sphere(r, color, x, y, z, sx = 1, sy = 1, sz = 1, detail = 2, layer, rx = 0, ry = 0, rz = 0) {
        return this.add(new T.IcosahedronGeometry(r, detail), color, x, y, z, rx, ry, rz, sx, sy, sz, layer);
      }
      box(w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0, layer) {
        return this.add(new T.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz, 1, 1, 1, layer);
      }
      cyl(rt, rb, h, color, x, y, z, seg = 10, rx = 0, ry = 0, rz = 0, layer) {
        return this.add(new T.CylinderGeometry(rt, rb, h, seg), color, x, y, z, rx, ry, rz, 1, 1, 1, layer);
      }
      cone(r, h, color, x, y, z, seg = 8, rx = 0, ry = 0, rz = 0, layer) {
        return this.add(new T.ConeGeometry(r, h, seg), color, x, y, z, rx, ry, rz, 1, 1, 1, layer);
      }
      torus(r, t, color, x, y, z, rx = 0, ry = 0, rz = 0, layer, arc = Math.PI * 2) {
        return this.add(new T.TorusGeometry(r, t, 6, 24, arc), color, x, y, z, rx, ry, rz, 1, 1, 1, layer);
      }
      lathe(points, color, x = 0, y = 0, z = 0, seg = 14, sx = 1, sy = 1, sz = 1, layer) {
        // Lathe faces point outward only when the profile climbs; flip descending profiles.
        const ordered = points[0][1] > points[points.length - 1][1] ? [...points].reverse() : points;
        const pts = ordered.map(([a, b]) => new T.Vector2(a, b));
        return this.add(new T.LatheGeometry(pts, seg), color, x, y, z, 0, 0, 0, sx, sy, sz, layer);
      }
      static merge(list) {
        if (!list.length) return null;
        let total = 0;
        for (const g of list) total += g.attributes.position.count;
        const pos = new Float32Array(total * 3),
          nor = new Float32Array(total * 3),
          col = new Float32Array(total * 3);
        let o = 0;
        for (const g of list) {
          pos.set(g.attributes.position.array, o);
          nor.set(g.attributes.normal.array, o);
          col.set(g.attributes.color.array, o);
          o += g.attributes.position.array.length;
          g.dispose();
        }
        const out = new T.BufferGeometry();
        out.setAttribute("position", new T.BufferAttribute(pos, 3));
        out.setAttribute("normal", new T.BufferAttribute(nor, 3));
        out.setAttribute("color", new T.BufferAttribute(col, 3));
        out.computeBoundingSphere();
        return out;
      }
      // Builds the lit mesh (with optional outline) and the unlit glow mesh into parent.
      build(parent, material = toon(), outline = 0.028, outlineColor) {
        const result = {};
        const lit = Kit.merge(this.layers.lit);
        if (lit) {
          const m = new T.Mesh(lit, material);
          m.castShadow = true;
          m.receiveShadow = true;
          parent.add(m);
          result.mesh = m;
          if (outline) {
            const o = new T.Mesh(lit, outlineMaterial(outline, outlineColor));
            o.userData.outline = true;
            parent.add(o);
            result.outline = o;
          }
        }
        const glow = Kit.merge(this.layers.glow);
        if (glow) {
          const g = new T.Mesh(glow, glowMaterial());
          parent.add(g);
          result.glow = g;
        }
        this.layers = { lit: [], glow: [] };
        return result;
      }
    }
    const group = (parent, x = 0, y = 0, z = 0) => {
      const g = new T.Group();
      g.position.set(x, y, z);
      if (parent) parent.add(g);
      return g;
    };
    const shade = (hex, f) => "#" + new T.Color(hex).multiplyScalar(f).getHexString();
    const mix = (a, b, t) => "#" + new T.Color(a).lerp(new T.Color(b), t).getHexString();

    // ---------- Humanoids ----------
    const SKIN = ["#f1d3b5", "#e8c29f", "#d9ad86", "#c69472"];
    const HUMAN_DEFAULT = {
      skin: SKIN[0],
      hair: "#2f3d45",
      hairStyle: "bun",
      robe: "#397f83",
      inner: "#f0ecd8",
      trim: "#d4b673",
      sash: "#c5a566",
      boots: "#3a3f3d",
      eyes: "#24323a",
      hat: null,
      beard: null,
      apron: null,
      scale: 1,
    };
    function face(k, s) {
      k.sphere(0.27, s.skin, 0, 2.12, 0, 1, 1.06, 0.96, 3);
      k.sphere(0.035, s.skin, 0, 2.09, 0.262, 1, 0.8, 0.8, 1);
      for (const side of [-1, 1]) {
        k.sphere(0.05, s.eyes, side * 0.095, 2.15, 0.235, 0.85, 1.25, 0.5, 1);
        k.sphere(0.017, "#ffffff", side * 0.083, 2.18, 0.262, 1, 1, 1, 1, "glow");
        k.box(0.1, 0.02, 0.02, shade(s.hair, 0.9), side * 0.1, 2.26, 0.235, 0, 0, side * -0.12);
        k.sphere(0.04, "#eaa59b", side * 0.15, 2.05, 0.205, 1.2, 0.6, 0.4, 1);
        k.sphere(0.05, s.skin, side * 0.265, 2.12, 0, 0.5, 1, 0.8, 1);
      }
      k.box(0.06, 0.014, 0.02, "#a8655c", 0, 2.0, 0.25);
    }
    function hair(k, s) {
      const h = s.hair,
        d = shade(h, 0.82);
      k.sphere(0.295, h, 0, 2.2, -0.03, 1.02, 0.92, 1.02, 2);
      // A soft fringe and side locks frame the face.
      k.sphere(0.2, h, 0, 2.31, 0.13, 1.38, 0.52, 0.75);
      for (const side of [-1, 1]) {
        k.sphere(0.1, d, side * 0.15, 2.27, 0.19, 0.9, 0.7, 0.6);
        k.sphere(0.08, h, side * 0.25, 2.02, 0.07, 0.6, 1.6, 0.7);
      }
      const st = s.hairStyle;
      if (st === "bun") {
        k.sphere(0.16, h, 0, 2.5, -0.1);
        k.torus(0.1, 0.025, s.trim, 0, 2.47, -0.1, Math.PI / 2 - 0.3);
        k.cyl(0.012, 0.012, 0.45, "#d8c38a", 0, 2.53, -0.1, 5, 0, 0, 1.2);
      } else if (st === "long") {
        k.box(0.5, 0.8, 0.14, h, 0, 1.85, -0.2, 0.12);
        k.cone(0.25, 0.25, d, 0, 1.38, -0.25, 6, Math.PI);
      } else if (st === "short") {
        k.sphere(0.2, d, 0, 2.18, -0.17, 1.3, 1, 0.8);
      } else if (st === "twin") {
        for (const side of [-1, 1]) {
          k.sphere(0.12, h, side * 0.26, 2.32, -0.08);
          k.cone(0.1, 0.55, d, side * 0.3, 1.98, -0.08, 6, Math.PI, 0, side * -0.15);
        }
      } else if (st === "bald") {
        // Elders keep a ring of hair and a topknot.
        k.sphere(0.12, h, 0, 2.48, -0.05, 1, 0.8, 1);
      }
      if (s.beard) {
        k.cone(0.14, 0.5, s.beard, 0, 1.78, 0.2, 6, Math.PI + 0.25);
        for (const side of [-1, 1]) k.cone(0.03, 0.35, s.beard, side * 0.08, 1.96, 0.26, 4, Math.PI + 0.3, 0, side * 0.6);
      }
    }
    function hat(k, s) {
      if (s.hat === "straw") {
        k.cone(0.62, 0.32, "#d8b878", 0, 2.55, 0, 16);
        k.torus(0.32, 0.018, "#a8834e", 0, 2.43, 0, Math.PI / 2);
      } else if (s.hat === "scholar") {
        k.box(0.42, 0.18, 0.34, "#2d3438", 0, 2.47, -0.02);
        k.box(0.62, 0.03, 0.08, "#2d3438", 0, 2.49, -0.12);
      } else if (s.hat === "hood") {
        k.sphere(0.34, s.robe, 0, 2.22, -0.15, 1, 1.05, 0.95, 2);
        k.cone(0.22, 0.4, s.robe, 0, 2.45, -0.35, 6, -0.9);
      } else if (s.hat === "band") {
        k.torus(0.29, 0.03, s.trim, 0, 2.27, -0.02, Math.PI / 2 + 0.12);
      } else if (s.hat === "helm") {
        k.sphere(0.31, "#c9a659", 0, 2.24, -0.02, 1, 0.8, 1, 2);
        k.cone(0.06, 0.5, "#e7c97c", 0, 2.6, -0.1, 4, -0.3);
      }
    }
    // A complete humanoid. userData mirrors the original model contract:
    // arms (groups rotated for animation), sword, robe, staff, staffOrb, spearTip.
    function human(opts = {}) {
      const s = { ...HUMAN_DEFAULT, ...opts },
        root = new T.Group(),
        rig = group(root),
        k = new Kit();
      rig.scale.setScalar(s.scale);
      const robeMat = toon(s.robe);
      // Robe layers: inner skirt (neutral), outer robe (tinted by robeMat), trims.
      k.lathe(
        [
          [0.0, 0.18],
          [0.5, 0.18],
          [0.45, 0.42],
          [0.38, 0.75],
          [0.28, 1.15],
        ],
        s.inner,
        0,
        0,
        0,
        16,
        1,
        1,
        0.86,
      );
      k.torus(0.5, 0.03, s.trim, 0, 0.2, 0, Math.PI / 2);
      k.add(new T.CylinderGeometry(0.355, 0.37, 0.16, 18), s.sash, 0, 1.33, 0, 0, 0, 0, 1, 1, 0.9);
      k.box(0.14, 0.46, 0.035, s.sash, 0.09, 1.08, 0.36, -0.12, 0, 0.1);
      k.box(0.11, 0.38, 0.035, shade(s.sash, 0.85), -0.03, 1.1, 0.36, -0.12, 0, -0.16);
      k.sphere(0.065, s.trim, 0, 1.33, 0.34, 1, 1, 0.6, 1);
      // Cross collar over the outer robe.
      for (const side of [-1, 1]) k.box(0.075, 0.4, 0.035, s.inner, side * 0.075, 1.66, 0.3, -0.12, 0, side * -0.55);
      k.add(new T.TorusGeometry(0.17, 0.035, 6, 20), s.inner, 0, 1.84, 0.01, Math.PI / 2 - 0.2, 0, 0, 1, 1, 1);
      k.cyl(0.09, 0.1, 0.14, s.skin, 0, 1.9, 0, 8);
      for (const side of [-1, 1]) k.box(0.15, 0.12, 0.26, s.boots, side * 0.14, 0.07, 0.07);
      if (s.apron) {
        k.box(0.4, 0.7, 0.03, s.apron, 0, 0.98, 0.43, -0.16);
        k.box(0.42, 0.04, 0.035, shade(s.apron, 0.7), 0, 1.32, 0.38, -0.16);
      }
      face(k, s);
      hair(k, s);
      hat(k, s);
      const parts = k.build(rig);
      // Outer robe (tinted).
      const rk = new Kit();
      rk.lathe(
        [
          [0.0, 1.88],
          [0.2, 1.86],
          [0.34, 1.78],
          [0.37, 1.5],
          [0.33, 1.3],
          [0.42, 1.0],
          [0.54, 0.6],
          [0.6, 0.42],
          [0.0, 0.42],
        ],
        "#ffffff",
        0,
        0,
        0.0,
        18,
        1,
        1,
        0.86,
      );
      for (const side of [-1, 1]) rk.sphere(0.17, "#e9e9e9", side * 0.34, 1.76, 0, 1, 0.75, 1, 1);
      const robeParts = rk.build(rig, robeMat);
      robeParts.mesh.userData.flash = false;
      // Arms: sleeve (robe colored) and hand, pivoting at the shoulder.
      const arms = [];
      for (const side of [-1, 1]) {
        const arm = group(rig, side * 0.42, 1.74, 0);
        const sk = new Kit();
        sk.lathe(
          [
            [0.0, 0.05],
            [0.11, 0.04],
            [0.16, -0.25],
            [0.24, -0.58],
            [0.0, -0.6],
          ],
          "#ffffff",
          0,
          0,
          0,
          10,
        );
        sk.build(arm, robeMat, 0.022);
        const hk = new Kit();
        hk.torus(0.16, 0.025, s.trim, 0, -0.58, 0, Math.PI / 2);
        hk.sphere(0.085, s.skin, 0, -0.66, 0.02, 1, 1.1, 1, 1);
        hk.build(arm, toon(), 0);
        arms.push(arm);
      }
      // Feet animate under the hem.
      // Weapons in the right hand.
      const sword = group(arms[1], 0, -0.66, 0.08);
      {
        const w = new Kit();
        w.box(0.07, 0.035, 1.45, "#dff6ee", 0, 0, 0.82);
        w.cone(0.05, 0.22, "#eaffff", 0, 0, 1.65, 4, Math.PI / 2);
        w.box(0.025, 0.045, 1.3, "#9fd8cc", 0, 0.012, 0.8);
        w.box(0.36, 0.07, 0.09, "#d7b775", 0, 0, 0.07);
        w.sphere(0.05, "#75d6c2", 0, 0, 0.07, 1, 1, 1, 1, "glow");
        w.cyl(0.03, 0.03, 0.28, "#3b2c28", 0, 0, -0.08, 6, Math.PI / 2);
        w.sphere(0.04, "#d7b775", 0, 0, -0.24, 1, 1, 1, 1);
        w.build(sword, toon(), 0.014);
      }
      const staff = group(arms[1], 0, -0.62, 0.08);
      {
        const w = new Kit();
        w.cyl(0.035, 0.045, 2.6, "#7b5a3e", 0, 0.6, 0, 7);
        for (const y of [-0.5, 0.2, 1.4]) w.cyl(0.05, 0.05, 0.06, "#cfb06a", 0, y, 0, 7);
        w.torus(0.2, 0.025, "#d9c07d", 0, 1.98, 0, 0, 0, 0);
        w.cone(0.05, 0.22, "#d9c07d", 0, 2.25, 0, 5);
        w.build(staff, toon(), 0.014);
      }
      const staffOrb = new T.Mesh(new T.IcosahedronGeometry(0.15, 2), new T.MeshBasicMaterial({ color: "#b39aed" }));
      staffOrb.position.y = 1.98;
      staff.add(staffOrb);
      const spearTip = group(staff, 0, 1.98, 0);
      {
        const w = new Kit();
        w.cone(0.11, 0.6, "#f2d79a", 0, 0.32, 0, 4);
        w.cone(0.07, 0.25, "#c2433a", 0, -0.12, 0, 5, Math.PI);
        w.build(spearTip, toon(), 0.014);
      }
      staff.visible = false;
      // Optional per-class costume pieces.
      const classParts = {};
      const costume = (id, fn) => {
        const g = group(rig);
        const ck = new Kit();
        fn(ck);
        ck.build(g, toon(), 0.02);
        g.visible = false;
        classParts[id] = g;
      };
      costume("sword", (c) => {
        c.cone(0.09, 0.75, s.hair, 0, 2.05, -0.36, 6, Math.PI - 0.35);
        c.torus(0.29, 0.03, "#5ab6aa", 0, 2.28, -0.02, Math.PI / 2 + 0.12);
        c.box(0.05, 0.4, 0.02, "#5ab6aa", 0.07, 2.08, -0.3, 0.3, 0, 0.2);
        c.box(0.08, 1.0, 0.06, "#41342c", 0.15, 1.6, -0.36, 0, 0, 0.6);
      });
      costume("mage", (c) => {
        c.box(0.5, 0.9, 0.12, s.hair, 0, 1.82, -0.22, 0.15);
        c.cone(0.34, 0.65, "#41376d", 0, 2.55, -0.02, 12, -0.12);
        c.torus(0.36, 0.035, "#e1cf8f", 0, 2.32, -0.02, Math.PI / 2);
        for (let i = 0; i < 5; i++) c.sphere(0.035, "#fff2c5", Math.cos(i * 1.26) * 0.33, 2.35, Math.sin(i * 1.26) * 0.33, 1, 1, 1, 1, "glow");
      });
      costume("guardian", (c) => {
        for (const side of [-1, 1]) {
          c.sphere(0.24, "#cfa65a", side * 0.42, 1.82, 0, 1.1, 0.6, 1.1, 2);
          c.box(0.3, 0.05, 0.3, "#e6c77d", side * 0.45, 1.68, 0, 0, 0, side * 0.35);
        }
        c.box(0.36, 0.3, 0.04, "#d2ad62", 0, 1.6, 0.3, -0.12);
        c.sphere(0.06, "#f6a94a", 0, 1.6, 0.33, 1, 1, 0.5, 1, "glow");
        c.sphere(0.31, "#c9a659", 0, 2.24, -0.02, 1, 0.8, 1, 2);
        c.cone(0.05, 0.55, "#e74b38", 0, 2.6, -0.12, 4, -0.4);
        c.box(0.55, 0.06, 0.22, "#d2ad62", 0, 2.28, 0.18, 0.2);
      });
      costume("summoner", (c) => {
        c.sphere(0.35, "#5a4688", 0, 2.22, -0.15, 1, 1.05, 0.95, 2);
        c.cone(0.24, 0.45, "#5a4688", 0, 2.45, -0.38, 6, -0.9);
        c.lathe(
          [
            [0.0, 1.9],
            [0.3, 1.85],
            [0.42, 1.2],
            [0.5, 0.5],
          ],
          "#6a54a0",
          0,
          0,
          -0.07,
          12,
          1,
          1,
          0.95,
        );
        c.torus(0.22, 0.04, "#d7b775", 0, 1.86, 0.02, Math.PI / 2 - 0.2);
        for (const side of [-1, 1]) c.sphere(0.05, "#c792ff", side * 0.38, 2.3, 0.2, 1, 1, 1, 1, "glow");
      });
      root.userData = { arms, sword, robe: robeParts.mesh, robeMat, staff, staffOrb, spearTip, classParts, rig, style: s };
      return root;
    }
    function setClassLook(h, classId, color) {
      const u = h.userData;
      u.robeMat.color.set(color);
      for (const [id, g] of Object.entries(u.classParts)) g.visible = id === classId;
      u.sword.visible = classId === "sword";
      u.staff.visible = classId !== "sword";
      u.staffOrb.material.color.set(color);
      u.staffOrb.visible = classId === "mage" || classId === "summoner";
      u.spearTip.visible = classId === "guardian";
    }

    // ---------- Spirit fox companion ----------
    function fox() {
      const root = new T.Group(),
        rig = group(root),
        k = new Kit();
      const fur = "#e9944f",
        cream = "#fbeedd",
        dark = "#4b3a33";
      k.sphere(0.36, fur, 0, 0.55, 0, 0.85, 0.8, 1.35);
      k.sphere(0.24, cream, 0, 0.5, 0.3, 0.9, 0.9, 0.8);
      k.sphere(0.27, fur, 0, 0.9, 0.42, 1.05, 0.95, 1);
      k.sphere(0.17, cream, 0, 0.83, 0.55, 1.1, 0.75, 0.9);
      k.cone(0.09, 0.22, cream, 0, 0.86, 0.72, 6, Math.PI / 2);
      k.sphere(0.035, dark, 0, 0.87, 0.83, 1, 1, 1, 1);
      for (const side of [-1, 1]) {
        k.cone(0.11, 0.34, fur, side * 0.15, 1.2, 0.38, 4, -0.15, 0, side * -0.25);
        k.cone(0.05, 0.12, dark, side * 0.17, 1.33, 0.37, 4, -0.15, 0, side * -0.25);
        k.sphere(0.04, dark, side * 0.1, 0.95, 0.63, 0.8, 1.2, 0.5, 1);
        k.sphere(0.012, "#ffffff", side * 0.09, 0.97, 0.655, 1, 1, 1, 1, "glow");
        k.sphere(0.04, "#f0b7a6", side * 0.17, 0.86, 0.6, 1, 0.6, 0.5, 1);
      }
      k.build(rig, toon(), 0.022);
      const legs = [group(rig), group(rig)];
      for (const [i, side, z] of [
        [0, -1, 0.28],
        [1, 1, 0.28],
        [1, -1, -0.28],
        [0, 1, -0.28],
      ]) {
        const lk = new Kit();
        lk.cyl(0.06, 0.05, 0.35, fur, side * 0.16, 0.2, z, 6).sphere(0.06, dark, side * 0.16, 0.04, z + 0.02, 1, 0.6, 1.2, 1);
        lk.build(legs[i], toon(), 0.015);
      }
      const tail = group(rig, 0, 0.62, -0.42);
      const tk = new Kit();
      tk.sphere(0.16, fur, 0, 0.02, -0.08, 0.9, 0.9, 1.3);
      tk.sphere(0.22, fur, 0, 0.18, -0.32, 0.9, 1, 1.2);
      tk.sphere(0.15, cream, 0, 0.36, -0.5, 0.9, 1, 1.1);
      tk.build(tail, toon(), 0.02);
      root.userData = { rig, legs, tail, kind: "fox" };
      return root;
    }

    // ---------- Creatures ----------
    // Every creature returns { rig, body (flash mesh), legs?, anim(t, moving) }.
    function creature(parent, color) {
      const rig = group(parent),
        material = toon(color);
      return { rig, material };
    }
    function spirit(parent, boss = false) {
      const body = boss ? "#7d5d78" : "#9d9cd0",
        belly = boss ? "#b7889a" : "#dcd7ef",
        horn = boss ? "#f0d2a8" : "#e6dccf",
        eye = boss ? "#ffc476" : "#eef6a8";
      const { rig, material } = creature(parent, "#ffffff");
      const k = new Kit();
      k.lathe(
        [
          [0.0, 0.35],
          [0.42, 0.42],
          [0.62, 0.8],
          [0.6, 1.25],
          [0.42, 1.6],
          [0.0, 1.7],
        ],
        body,
        0,
        0,
        0,
        16,
      );
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.cone(0.16, 0.42, body, Math.cos(a) * 0.32, 0.27, Math.sin(a) * 0.32, 5, Math.PI + Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4);
      }
      k.sphere(0.36, belly, 0, 0.95, 0.3, 1, 1.1, 0.55);
      k.sphere(0.5, body, 0, 1.8, 0.05, 1, 0.92, 0.95);
      k.sphere(0.32, belly, 0, 1.72, 0.32, 1.1, 0.8, 0.6);
      for (const side of [-1, 1]) {
        k.cone(0.12, 0.62, horn, side * 0.3, 2.35, -0.02, 6, 0, 0, side * -0.45);
        k.cone(0.06, 0.2, shade(horn, 0.8), side * 0.42, 2.58, -0.02, 5, 0, 0, side * -0.8);
        k.sphere(0.2, body, side * 0.6, 1.1, 0.05, 0.75, 1.3, 0.75);
        k.cone(0.07, 0.2, horn, side * 0.68, 0.78, 0.12, 4, Math.PI + 0.3, 0, side * 0.2);
        k.sphere(0.095, eye, side * 0.18, 1.85, 0.43, 1, 1.25, 0.5, 2, "glow");
        k.sphere(0.035, "#2a2131", side * 0.17, 1.84, 0.49, 1, 1.5, 0.5, 1, "glow");
      }
      k.box(0.22, 0.04, 0.04, "#3a2a3c", 0, 1.62, 0.46, 0, 0, 0);
      for (const side of [-1, 1]) k.cone(0.03, 0.07, "#ffffff", side * 0.06, 1.6, 0.47, 3, Math.PI);
      if (boss) {
        k.lathe(
          [
            [0.0, 2.0],
            [0.55, 1.95],
            [0.72, 1.65],
            [0.55, 1.3],
            [0.0, 1.25],
          ],
          "#5b3d55",
          0,
          0,
          -0.22,
          14,
        );
        for (let i = 0; i < 7; i++) {
          const a = -1.4 + (i / 6) * 2.8;
          k.cone(0.1, 0.6, "#e3a96f", Math.sin(a) * 0.55, 2.0, -0.15 + Math.cos(a) * 0.1, 5, -0.4, 0, Math.sin(a) * -0.8);
        }
        k.torus(0.55, 0.03, "#e9ab74", 0, 1.3, 0, Math.PI / 2);
      }
      const parts = k.build(rig, material, 0.03);
      parts.mesh.userData.flash = true;
      const halo = group(rig, 0, 1.2, 0);
      const orbs = [];
      for (let i = 0; i < (boss ? 5 : 3); i++) {
        const m = new T.Mesh(new T.IcosahedronGeometry(boss ? 0.11 : 0.08, 1), new T.MeshBasicMaterial({ color: boss ? "#ffcf8e" : "#d9d1ff" }));
        halo.add(m);
        orbs.push(m);
      }
      return {
        rig,
        body: parts.mesh,
        anim(t, moving) {
          rig.position.y = 0.25 + Math.sin(t * 2.4) * 0.12;
          rig.rotation.x = moving ? 0.12 : 0;
          orbs.forEach((m, i) => {
            const a = t * 1.6 + (i * Math.PI * 2) / orbs.length;
            m.position.set(Math.cos(a) * 0.95, Math.sin(t * 3 + i) * 0.2, Math.sin(a) * 0.95);
          });
        },
      };
    }
    function quadLegs(rig, list, mat, outline = 0.02) {
      const legs = [group(rig), group(rig)];
      list.forEach(([set, fn]) => {
        const k = new Kit();
        fn(k);
        k.build(legs[set], mat, outline);
      });
      return legs;
    }
    function wolf(parent, palette = {}) {
      const fur = palette.fur || "#6f938b",
        light = palette.light || "#c9ddd2",
        dark = palette.dark || shade(fur, 0.6),
        eye = palette.eye || "#fff0b0";
      const { rig, material } = creature(parent, "#ffffff");
      const k = new Kit();
      k.sphere(0.5, fur, 0, 0.95, -0.1, 0.85, 0.8, 1.55);
      k.sphere(0.48, light, 0, 1.05, 0.4, 0.9, 0.95, 0.85);
      for (let i = 0; i < 5; i++) k.cone(0.14, 0.45, dark, (i - 2) * 0.1, 1.42 - Math.abs(i - 2) * 0.05, -0.3 + i * 0.05, 4, -1.9, 0, (i - 2) * 0.15);
      k.sphere(0.32, fur, 0, 1.35, 0.85, 0.95, 0.9, 1.05);
      k.box(0.26, 0.2, 0.42, light, 0, 1.24, 1.15, 0.12);
      k.sphere(0.06, "#262a2c", 0, 1.3, 1.37, 1.2, 0.8, 1, 1);
      k.box(0.22, 0.05, 0.36, shade(light, 0.75), 0, 1.11, 1.12, 0.12);
      for (const side of [-1, 1]) {
        k.cone(0.11, 0.34, fur, side * 0.17, 1.68, 0.78, 4, -0.2, 0, side * -0.2);
        k.cone(0.06, 0.2, "#e9b7b0", side * 0.17, 1.65, 0.81, 4, -0.2, 0, side * -0.2);
        k.sphere(0.06, eye, side * 0.14, 1.42, 1.08, 1.3, 0.8, 0.5, 1, "glow");
        k.cone(0.025, 0.09, "#ffffff", side * 0.07, 1.08, 1.3, 3, Math.PI);
        k.sphere(0.2, light, side * 0.25, 1.22, 0.95, 0.6, 0.7, 0.8);
      }
      const parts = k.build(rig, material, 0.03);
      parts.mesh.userData.flash = true;
      const legs = quadLegs(
        rig,
        [
          [0, (l) => l.cyl(0.11, 0.08, 0.75, fur, -0.26, 0.38, 0.45, 6).sphere(0.1, dark, -0.26, 0.05, 0.5, 1, 0.6, 1.3, 1)],
          [1, (l) => l.cyl(0.11, 0.08, 0.75, fur, 0.26, 0.38, 0.45, 6).sphere(0.1, dark, 0.26, 0.05, 0.5, 1, 0.6, 1.3, 1)],
          [1, (l) => l.cyl(0.13, 0.08, 0.75, fur, -0.26, 0.38, -0.6, 6).sphere(0.1, dark, -0.26, 0.05, -0.55, 1, 0.6, 1.3, 1)],
          [0, (l) => l.cyl(0.13, 0.08, 0.75, fur, 0.26, 0.38, -0.6, 6).sphere(0.1, dark, 0.26, 0.05, -0.55, 1, 0.6, 1.3, 1)],
        ],
        material,
      );
      const tail = group(rig, 0, 1.05, -0.8);
      const tk = new Kit();
      tk.sphere(0.2, fur, 0, 0.12, -0.35, 0.8, 0.8, 1.8, 2, "lit", 0.7);
      tk.sphere(0.14, light, 0, 0.06, -0.52, 0.85, 0.85, 1.25, 2, "lit", 0.8);
      tk.build(tail, material, 0.022);
      return {
        rig,
        body: parts.mesh,
        anim(t, moving) {
          const f = moving ? 11 : 2,
            a = moving ? 0.16 : 0;
          legs[0].position.set(0, Math.max(0, Math.sin(t * f)) * a * 0.7, Math.sin(t * f) * a);
          legs[1].position.set(0, Math.max(0, -Math.sin(t * f)) * a * 0.7, -Math.sin(t * f) * a);
          tail.rotation.y = Math.sin(t * (moving ? 9 : 3)) * 0.35;
          rig.position.y = moving ? Math.abs(Math.sin(t * f)) * 0.05 : Math.sin(t * 2) * 0.015;
        },
      };
    }
    function spider(parent, palette = {}) {
      const shell = palette.shell || "#b38b56",
        pattern = palette.pattern || "#5b3c2a",
        legC = palette.leg || "#6a4f3b",
        eye = palette.eye || "#ffcf7d";
      const { rig, material } = creature(parent, "#ffffff");
      const k = new Kit();
      k.sphere(0.62, shell, 0, 0.85, -0.55, 1, 0.82, 1.15);
      for (let i = 0; i < 3; i++) k.torus(0.5 - i * 0.12, 0.045, pattern, 0, 1.15 + i * 0.12, -0.6, Math.PI / 2 - 0.25);
      k.sphere(0.12, "#f3d69a", 0, 1.38, -0.7, 1, 0.5, 1.3, 1);
      k.sphere(0.36, shade(shell, 0.85), 0, 0.72, 0.25, 1.05, 0.8, 1.1);
      k.sphere(0.26, shade(shell, 0.75), 0, 0.72, 0.6, 1, 0.85, 0.9);
      for (const side of [-1, 1]) {
        k.cone(0.05, 0.28, "#f0e4c8", side * 0.09, 0.5, 0.78, 4, Math.PI - 0.3);
        for (let r = 0; r < 2; r++) k.sphere(0.055 - r * 0.015, eye, side * (0.08 + r * 0.1), 0.84 + r * 0.05, 0.8 - r * 0.05, 1, 1, 0.6, 1, "glow");
      }
      const parts = k.build(rig, material, 0.03);
      parts.mesh.userData.flash = true;
      const legsDef = [];
      for (const side of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const set = (j + (side > 0 ? 1 : 0)) % 2,
            z = 0.45 - j * 0.3,
            spread = 0.25 - j * 0.12;
          legsDef.push([
            set,
            (l) => {
              l.cyl(0.055, 0.07, 0.8, legC, side * 0.62, 1.0, z, 5, spread * side, 0, side * -0.95);
              l.sphere(0.07, shade(legC, 1.2), side * 0.95, 1.22, z + spread * 0.35, 1, 1, 1, 1);
              l.cyl(0.035, 0.055, 1.05, legC, side * 1.12, 0.66, z + spread * 0.5, 5, 0, 0, side * 0.35);
            },
          ]);
        }
      const legs = quadLegs(rig, legsDef, material, 0.018);
      return {
        rig,
        body: parts.mesh,
        anim(t, moving) {
          const f = moving ? 14 : 1.5,
            a = moving ? 0.1 : 0.02;
          legs[0].position.set(0, Math.max(0, Math.sin(t * f)) * a, Math.sin(t * f) * a);
          legs[1].position.set(0, Math.max(0, -Math.sin(t * f)) * a, -Math.sin(t * f) * a);
          rig.position.y = Math.sin(t * f * 2) * 0.02;
        },
      };
    }
    function wisp(parent, palette = {}) {
      const robe = palette.robe || "#5f78a8",
        trim = palette.trim || "#bed8f5",
        core = palette.core || "#9ee5ff";
      const { rig, material } = creature(parent, "#ffffff");
      const k = new Kit();
      k.lathe(
        [
          [0.0, 0.25],
          [0.55, 0.25],
          [0.5, 0.7],
          [0.38, 1.2],
          [0.3, 1.55],
          [0.0, 1.6],
        ],
        robe,
        0,
        0,
        0,
        9,
      );
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        k.cone(0.12, 0.35, robe, Math.cos(a) * 0.45, 0.12, Math.sin(a) * 0.45, 4, Math.PI);
      }
      k.torus(0.52, 0.03, trim, 0, 0.3, 0, Math.PI / 2);
      k.sphere(0.38, robe, 0, 1.75, -0.05, 1, 1.05, 1.05);
      k.cone(0.2, 0.4, robe, 0, 2.05, -0.25, 5, -0.9);
      k.sphere(0.27, "#e8eef8", 0, 1.72, 0.12, 1, 1.1, 0.7);
      for (const side of [-1, 1]) {
        k.box(0.12, 0.03, 0.03, "#273a5c", side * 0.1, 1.76, 0.31, 0, 0, side * 0.3);
        k.sphere(0.05, core, side * 0.1, 1.7, 0.3, 1.3, 0.6, 0.5, 1, "glow");
        k.cone(0.12, 0.7, robe, side * 0.42, 1.25, 0.05, 5, 0, 0, side * 0.5);
      }
      k.box(0.03, 0.18, 0.03, "#c44b67", 0, 1.58, 0.31);
      const parts = k.build(rig, material, 0.028);
      parts.mesh.userData.flash = true;
      const coreMesh = new T.Mesh(new T.OctahedronGeometry(0.22), new T.MeshBasicMaterial({ color: core }));
      coreMesh.position.set(0, 1.05, 0.32);
      rig.add(coreMesh);
      const rings = [];
      for (let j = 0; j < 3; j++) {
        const h = new T.Mesh(new T.TorusGeometry(0.75 + j * 0.15, 0.025, 5, 40), new T.MeshBasicMaterial({ color: trim }));
        h.position.y = 1.15;
        rig.add(h);
        rings.push(h);
      }
      return {
        rig,
        body: parts.mesh,
        anim(t) {
          rig.position.y = 0.35 + Math.sin(t * 2) * 0.14;
          coreMesh.rotation.y = t * 2;
          rings.forEach((h, j) => h.rotation.set(t * (0.6 + j * 0.3) + j, t * 0.4 + j * 1.3, 0));
        },
      };
    }
    function golem(parent, palette = {}, crystal = false) {
      const stone = palette.stone || (crystal ? "#6f6a8c" : "#6fa79c"),
        darkStone = shade(stone, 0.72),
        moss = palette.moss || (crystal ? "#4c4a6a" : "#5f8a54"),
        rune = palette.rune || (crystal ? "#d6b8ff" : "#a8ffe4"),
        gem = palette.gem || "#c9b3ff";
      const { rig, material } = creature(parent, "#ffffff");
      const k = new Kit();
      k.box(1.25, 1.05, 0.9, stone, 0, 1.55, 0, 0.05);
      k.box(1.05, 0.5, 0.8, darkStone, 0, 0.92, 0, 0);
      k.box(1.35, 0.25, 1.0, moss, 0, 2.12, -0.02, 0.05);
      k.box(0.6, 0.5, 0.6, stone, 0, 2.48, 0.1, 0.08);
      k.box(0.42, 0.07, 0.05, rune, 0, 2.5, 0.42, 0, 0, 0, "glow");
      for (const [x, y] of [
        [-0.3, 1.6],
        [0.3, 1.6],
        [0, 1.35],
      ])
        k.box(0.18, 0.05, 0.05, rune, x, y, 0.47, 0, 0, x ? 0.6 * Math.sign(x) : 0, "glow");
      k.sphere(0.13, rune, 0, 1.75, 0.46, 1, 1, 0.5, 1, "glow");
      for (const side of [-1, 1]) {
        k.box(0.42, 0.75, 0.48, darkStone, side * 0.32, 0.38, 0, 0, 0, side * 0.05);
        k.box(0.5, 0.18, 0.6, moss, side * 0.32, 0.05, 0.06);
      }
      if (crystal) {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          k.add(new T.OctahedronGeometry(0.22), gem, Math.cos(a) * 0.45, 2.3 + (i % 3) * 0.08, Math.sin(a) * 0.35 - 0.1, 0, a, 0, 0.8, 2.4 + (i % 3), 0.8);
        }
        for (const side of [-1, 1]) k.add(new T.OctahedronGeometry(0.3), gem, side * 0.55, 2.35, -0.2, 0, 0, side * -0.5, 0.8, 2.6, 0.8);
      }
      const parts = k.build(rig, material, 0.035);
      parts.mesh.userData.flash = true;
      const arms = [];
      for (const side of [-1, 1]) {
        const arm = group(rig, side * 0.85, 2.0, 0);
        const a = new Kit();
        a.box(0.5, 0.45, 0.55, stone, side * 0.1, 0, 0);
        a.box(0.42, 0.65, 0.45, darkStone, side * 0.15, -0.55, 0.02);
        a.box(0.58, 0.48, 0.58, stone, side * 0.15, -1.05, 0.05);
        a.box(0.12, 0.06, 0.05, rune, side * 0.15, -1.0, 0.35, 0, 0, 0, "glow");
        if (crystal) a.add(new T.OctahedronGeometry(0.2), gem, side * 0.3, 0.3, 0, 0, 0, side * -0.6, 0.7, 2, 0.7);
        a.build(arm, material, 0.03);
        arms.push(arm);
      }
      return {
        rig,
        body: parts.mesh,
        arms,
        anim(t, moving) {
          const f = moving ? 5 : 1.2,
            amp = moving ? 0.35 : 0.06;
          arms[0].rotation.x = Math.sin(t * f) * amp;
          arms[1].rotation.x = -Math.sin(t * f) * amp;
          rig.rotation.z = moving ? Math.sin(t * f) * 0.04 : 0;
          rig.position.y = moving ? Math.abs(Math.sin(t * f)) * 0.06 : 0;
        },
      };
    }
    const TINTS = {
      shadow: { fur: "#4a3d6d", light: "#8f7bc4", dark: "#2a2140", eye: "#e2a6ff" },
    };
    // Builds the creature model for an enemy type into group g.
    function creatureFor(type, g, opts = {}) {
      if (type === "spirit") return spirit(g, false);
      if (type === "spiritBoss") return spirit(g, true);
      if (type === "wolf" || type === "hound") return wolf(g, opts.palette || (type === "hound" ? TINTS.shadow : {}));
      if (type === "spider") return spider(g, opts.palette);
      if (type === "wisp" || type === "shade")
        return wisp(g, opts.palette || (type === "shade" ? { robe: "#3b2c5a", trim: "#c8a6ff", core: "#e0a8ff" } : {}));
      if (type === "golem" || type === "brute")
        return golem(
          g,
          opts.palette || (type === "brute" ? { stone: "#4f4469", moss: "#2f2645", rune: "#e1a8ff" } : {}),
          false,
        );
      return golem(g, opts.palette || {}, true);
    }

    // ---------- Scenery ----------
    function pine(scale = 1, color = "#4d8c72") {
      const k = new Kit();
      k.cyl(0.14, 0.24, 1.6, "#6b5642", 0, 0.8, 0, 6);
      for (let i = 0; i < 3; i++) k.cone(1.25 - i * 0.3, 1.6, i % 2 ? shade(color, 1.12) : color, 0, 1.7 + i * 0.85, 0, 8);
      return k;
    }
    return { Kit, toon, outlineMaterial, glowMaterial, human, setClassLook, fox, creatureFor, pine, shade, mix, group, SKIN };
  }
  root.JadeModels = { create };
})(typeof window !== "undefined" ? window : globalThis);

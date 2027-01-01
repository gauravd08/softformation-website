import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function drive(
  canvas: HTMLCanvasElement,
  control: { stop: number; running: boolean },
) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.05, 90);
  const room = new RoomEnvironment(),
    pm = new T.PMREMGenerator(gl),
    env = pm.fromScene(room);
  room.dispose();
  pm.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.58;
  scene.background = new T.Color(0x09121f);
  scene.fog = new T.FogExp2(0x0a182c, 0.054);
  const car = new T.Group();
  scene.add(car);
  const metal = (color: number, metalness = 0.65, roughness = 0.26) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      side: T.DoubleSide,
    });
  const lit = (color: number) =>
    new T.MeshBasicMaterial({ color, side: T.DoubleSide });
  const pearl = metal(0x4176aa, 0.78, 0.22),
    glass = metal(0x030b14, 0.46, 0.095),
    black = metal(0x080b11, 0.18, 0.48),
    chrome = metal(0xb2cedd, 0.88, 0.18),
    concrete = metal(0x0c1d31, 0.48, 0.38),
    white = lit(0xe4ffff),
    blue = lit(0x5edaff),
    amber = lit(0xff7538),
    red = lit(0xff2710);
  function mesh(
    parent: T.Object3D,
    geo: T.BufferGeometry,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const obj = new T.Mesh(geo, mat);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function block(
    parent: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    return mesh(
      parent,
      r ? new RoundedBoxGeometry(w, h, d, 3, r) : new T.BoxGeometry(w, h, d),
      mat,
      x,
      y,
      z,
    );
  }
  function line(
    parent: T.Object3D,
    mat: T.Material,
    pts: number[][],
    r = 0.012,
  ) {
    return mesh(
      parent,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))),
        32,
        r,
        6,
        false,
      ),
      mat,
    );
  }
  // Longitudinal stations define width, shoulder, roof and canopy span in metres.
  const profiles = [
    [-2.36, 0.69, 0.47, 0.49, 0.57],
    [-2.24, 0.91, 0.62, 0.61, 0.67],
    [-1.82, 0.994, 0.75, 0.694, 0.75],
    [-1.42, 1.01, 0.804, 0.73, 0.79],
    [-1.08, 0.991, 0.8, 0.8, 0.846],
    [-0.33, 0.96, 0.814, 1.208, 0.729],
    [0.22, 0.962, 0.841, 1.29, 0.714],
    [0.86, 0.99, 0.87, 1.246, 0.701],
    [1.48, 1.016, 0.898, 1.04, 0.745],
    [1.94, 0.983, 0.88, 0.902, 0.801],
    [2.23, 0.908, 0.835, 0.84, 0.731],
    [2.27, 0.84, 0.69, 0.685, 0.667],
  ];
  const curves = profiles[0].map(
    (_, j) =>
      new T.CatmullRomCurve3(
        profiles.map((p) => new T.Vector3(p[0], p[j], 0)),
        false,
        "catmullrom",
        0.38,
      ),
  );
  function panel(side: number, part: number, mat: T.Material) {
    const positions: number[] = [],
      index: number[] = [];
    for (let i = 0; i <= 110; i++) {
      const [x, w, h, roof, span] = curves.map((c) => c.getPoint(i / 110).y);
      const delta = Math.abs(Math.abs(x) - 1.46),
        base =
          delta < 0.421 ? 0.336 + Math.sqrt(0.421 ** 2 - delta ** 2) : 0.176;
      const rows = [
        [
          [w * 0.9, base],
          [w * 0.986, Math.max(base, h - 0.155)],
          [w, h - 0.04],
          [w * 0.985, h],
        ],
        [
          [w * 0.985, h],
          [w * 0.91, h + 0.022],
          [span, Math.max(h - 0.007, roof - 0.052)],
        ],
        [
          [span, Math.max(h - 0.007, roof - 0.052)],
          [span * 0.82, roof - 0.009],
          [span * 0.54, roof + 0.01],
          [0, roof + 0.022],
        ],
      ];
      const row = rows[part];
      row.forEach(([z, y], j) => {
        const n = positions.length / 3;
        positions.push(x, y, z * side);
        if (i && j)
          index.push(
            n - row.length - 1,
            n - row.length,
            n,
            n - row.length - 1,
            n,
            n - 1,
          );
      });
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    mesh(car, geo, mat);
  }
  glass.envMapIntensity = 0.26;
  const wheels: T.Group[] = [];
  for (const s of [-1, 1]) {
    panel(s, 0, pearl);
    panel(s, 1, glass);
    panel(s, 2, glass);
    // Contoured bumper returns and a continuous shoulder break.
    line(
      car,
      pearl,
      [
        [-2.31, 0.35, 0.71 * s],
        [-2.215, 0.37, 0.866 * s],
        [-2.02, 0.454, 0.936 * s],
      ],
      0.109,
    );
    line(
      car,
      black,
      [
        [-2.19, 0.554, 0.935 * s],
        [-1.36, 0.788, 1.009 * s],
        [-0.14, 0.739, 0.962 * s],
        [1.35, 0.831, 1.015 * s],
        [2.19, 0.788, 0.921 * s],
      ],
      0.008,
    );
    line(
      car,
      glass,
      [
        [0.01, 0.226, 0.918 * s],
        [0.08, 0.51, 0.949 * s],
        [0.065, 0.778, 0.962 * s],
      ],
      0.008,
    );
    line(
      car,
      glass,
      [
        [0.994, 0.343, 0.96 * s],
        [1.05, 0.58, 0.977 * s],
        [1.071, 0.825, 0.999 * s],
      ],
      0.008,
    );
    line(
      car,
      chrome,
      [
        [-0.06, 0.804, 0.956 * s],
        [-0.02, 1.224, 0.733 * s],
      ],
      0.018,
    );
    line(
      car,
      chrome,
      [
        [-2.28, 0.6, 0.47 * s],
        [-1.65, 0.754, 0.11 * s],
        [-1.11, 0.821, 0.66 * s],
      ],
      0.008,
    );
    for (let k = 0; k < 6; k++)
      block(
        car,
        black,
        -2.369,
        0.311 + k * 0.021,
        0.48 * s,
        0.018,
        0.01,
        0.397,
      );
    for (let k = 0; k < 5; k++)
      block(
        car,
        red,
        2.287,
        0.635,
        0.48 * s + s * k * 0.068,
        0.02,
        0.056,
        0.022,
      );

    line(
      car,
      pearl,
      [
        [-1.12, 0.81, 0.835 * s],
        [-0.28, 1.18, 0.734 * s],
        [0.27, 1.25, 0.716 * s],
        [0.94, 1.195, 0.711 * s],
        [1.75, 0.904, 0.81 * s],
      ],
      0.028,
    );
    line(car, chrome, [
      [-2.2, 0.633, 0.891 * s],
      [-1.48, 0.818, 0.985 * s],
      [0, 0.836, 0.94 * s],
      [1.39, 0.914, 0.994 * s],
      [2.19, 0.85, 0.9 * s],
    ]);
    line(
      car,
      glass,
      [
        [-0.84, 0.215, 0.918 * s],
        [-0.38, 0.223, 0.94 * s],
        [0.64, 0.299, 0.939 * s],
        [1.008, 0.438, 0.981 * s],
      ],
      0.043,
    );
    block(car, black, 0, 0.182, s * 0.877, 2.14, 0.08, 0.15, 0.03);
    block(car, chrome, 0.42, 0.736, s * 0.966, 0.191, 0.024, 0.024, 0.009);
    block(car, glass, -0.48, 0.942, s * 1.005, 0.21, 0.078, 0.205, 0.035);
    line(
      car,
      white,
      [
        [-2.354, 0.5, 0.08 * s],
        [-2.33, 0.523, 0.718 * s],
        [-2.215, 0.629, 0.91 * s],
        [-1.946, 0.715, 0.964 * s],
      ],
      0.017,
    );
    line(
      car,
      red,
      [
        [2.29, 0.703, 0],
        [2.273, 0.71, 0.868 * s],
        [2.14, 0.76, 0.93 * s],
      ],
      0.019,
    );
    for (const x of [-1.46, 1.46]) {
      const wheel = new T.Group();
      wheel.position.set(x, 0.372, 0.897 * s);
      wheels.push(wheel);
      car.add(wheel);
      mesh(
        wheel,
        new T.CylinderGeometry(0.37, 0.37, 0.222, 64),
        black,
      ).rotation.x = Math.PI / 2;
      mesh(
        wheel,
        new T.TorusGeometry(0.324, 0.048, 16, 64),
        black,
        0,
        0,
        0.084 * s,
      );
      mesh(
        wheel,
        new T.TorusGeometry(0.283, 0.012, 12, 64),
        chrome,
        0,
        0,
        0.125 * s,
      );
      mesh(
        wheel,
        new T.CylinderGeometry(0.084, 0.084, 0.28, 32),
        glass,
      ).rotation.x = Math.PI / 2;
      for (let k = 0; k < 15; k++) {
        const a = (k * Math.PI * 2) / 15;
        block(
          wheel,
          chrome,
          0.17 * Math.cos(a),
          0.17 * Math.sin(a),
          0.122 * s,
          0.224,
          0.021,
          0.014,
        ).rotation.z = a + 0.24 * s;
      }
    }
  }
  block(car, black, 0, 0.335, 0, 4.41, 0.36, 1.63, 0.12);
  block(car, glass, -2.236, 0.363, 0, 0.252, 0.276, 1.51, 0.057);
  block(car, pearl, -2.22, 0.216, 0, 0.32, 0.06, 1.74, 0.03);
  block(car, black, -2.23, 0.17, 0, 0.35, 0.034, 1.78, 0.008);
  block(car, glass, 2.168, 0.514, 0, 0.22, 0.47, 1.787, 0.07);
  block(car, black, 2.194, 0.21, 0, 0.21, 0.12, 1.807, 0.05);
  const floor = metal(0x07101b, 0.31, 0.52);
  floor.transparent = true;
  floor.opacity = 0.77;
  floor.side = T.FrontSide;
  floor.depthWrite = false;
  mesh(scene, new T.PlaneGeometry(100, 70), floor).rotation.x = -Math.PI / 2;
  // Share a single cube and draw call per finish for the repeating architecture and wheel spokes.
  function batch(parent: T.Object3D) {
    const groups = new Map<T.Material, T.Mesh[]>();
    for (const m of parent.children) {
      if (
        !(m instanceof T.Mesh) ||
        m.geometry.type !== "BoxGeometry" ||
        m.geometry instanceof RoundedBoxGeometry
      )
        continue;
      if (!groups.has(m.material)) groups.set(m.material, []);
      groups.get(m.material)!.push(m);
    }
    for (const [material, items] of groups) {
      if (items.length < 4) continue;
      const batch = new T.InstancedMesh(
        new T.BoxGeometry(),
        material,
        items.length,
      );
      items.forEach((item, i) => {
        const { width, height, depth } = (item.geometry as T.BoxGeometry)
          .parameters;
        item.scale.set(width, height, depth);
        item.updateMatrix();
        batch.setMatrixAt(i, item.matrix);
        parent.remove(item);
        item.geometry.dispose();
      });
      parent.add(batch);
    }
  }
  wheels.forEach(batch);
  batch(car);
  const mirror = car.clone();
  mirror.scale.y = -1;
  scene.add(mirror);
  for (let i = -2; i <= 2; i++) {
    const beacon = block(scene, blue, -10, 3.48, i * 1.65, 0.14, 0.14, 0.14);
    beacon.rotation.z = 0.785;
    line(
      scene,
      blue,
      [
        [-10, 3.48, i * 1.65],
        [-10, 4.86, i * 1.65],
      ],
      0.007,
    );
  }
  for (let k = 0; k < 3; k++) {
    const ring = mesh(
      scene,
      new T.TorusGeometry(0.18 + k * 0.109, 0.009, 6, 52),
      blue,
      -10,
      2.86 + k * 0.14,
      0,
    );
    ring.rotation.x = 1.571;
  }
  for (const s of [-1, 1]) {
    block(scene, amber, -10, 0.009, 1.53 * s, 5.6, 0.011, 0.045);
    block(scene, amber, -7.22, 0.009, 1.21 * s, 0.04, 0.012, 0.66);
    for (let i = 0; i < 16; i++) {
      const x = 2 + i * 1.65;
      block(scene, concrete, x, 1.75, s * 11, 0.13, 3.5, 0.13);
      block(scene, white, x, 3.52, s * 10.33, 0.09, 0.044, 1.52);
      block(scene, blue, x, 1.74, s * 10.91, 0.036, 3.5, 0.042);
    }
  }
  for (let i = 0; i < 28; i++)
    for (let j = 0; j < 5; j++)
      block(
        scene,
        (i + j) % 5 ? blue : amber,
        19 + j * 1.5,
        1 + j * 0.44,
        (i - 14) * 1.31,
        0.05,
        0.04,
        0.7,
      );

  for (let i = -15; i <= 15; i++)
    block(scene, black, i * 2, 0.001, 0, 0.014, 0.002, 45);
  for (const s of [-1, 1]) {
    block(scene, concrete, -13, 2.6, 11 * s, 26, 5.2, 0.2);
    block(scene, white, -13, 3.98, 10.84 * s, 26, 0.052, 0.04);
    block(scene, blue, 0, 0.008, s * 2.23, 56, 0.008, 0.024);
    for (let i = -9; i < 13; i++)
      block(scene, chrome, i * 2, 0.006, s * 2.5, 0.78, 0.005, 0.043);
    for (let i = 0; i < 15; i++) {
      block(scene, concrete, -i * 1.8, 2.42, s * 10.73, 0.19, 5, 0.48);
      block(
        scene,
        i % 3 === 0 ? amber : white,
        -i * 1.8,
        2.42,
        s * 10.47,
        0.067,
        4.7,
        0.02,
      );
    }
  }
  block(scene, black, -13, 5, 0, 26, 0.2, 22);
  for (let i = 0; i < 13; i++)
    block(scene, white, -2 * i, 4.86, 0, 0.14, 0.03, 21);
  for (let i = 0; i < 96; i++) {
    const height = 1.6 + Math.sin(i * 43.31) ** 2 * 10,
      x = (i % 32) * 1.29 - 9,
      z = -12 - Math.floor(i / 32) * 3;
    block(scene, concrete, x, height / 2, z, 1.15, height, 1.28);
    block(
      scene,
      i % 4 ? blue : amber,
      x,
      height - 0.24,
      z + 0.65,
      0.62,
      0.042,
      0.04,
    );
  }
  block(scene, concrete, -25, 2.5, 0, 0.1, 5, 22);
  for (let k = -4; k <= 4; k++)
    block(scene, k % 2 ? amber : blue, -24.9, 2, k * 2, 0.04, 3, 0.06);
  const lettering = document.createElement("canvas");
  lettering.width = 768;
  lettering.height = 192;
  const ctx = lettering.getContext("2d")!;
  ctx.font = "600 110px sans-serif";
  ctx.fillStyle = "#f5e6d3";
  ctx.fillText("BAY   03", 90, 139);
  const label = new T.CanvasTexture(lettering);
  mesh(
    scene,
    new T.PlaneGeometry(7, 1.75),
    new T.MeshBasicMaterial({ map: label, transparent: true }),
    -10,
    2.4,
    -10.36,
  );
  const sun = new T.DirectionalLight(0xb1dbff, 1.16);
  sun.position.set(-3, 6, 3);
  scene.add(sun);
  const key = new T.PointLight(0x67baff, 34, 10);
  key.position.set(0, 3, 0);
  scene.add(key);
  const tail = new T.PointLight(0xff641c, 9, 5);
  tail.position.set(2.6, 0.48, 0);
  car.add(tail);
  const lamp = new T.SpotLight(0xbdfaff, 45, 9, 0.56, 0.7);
  lamp.position.set(-2.31, 0.5, 0);
  lamp.target.position.set(-6, 0, 0);
  car.add(lamp, lamp.target);
  const shadow = mesh(
    car,
    new T.PlaneGeometry(6, 3),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v;void main(){gl_FragColor=vec4(0.,.005,.01,.93*(1.-smoothstep(.3,.5,length(v-.5))));}",
    }),
    0,
    0.016,
    0,
  );
  shadow.rotation.x = -Math.PI / 2;
  const radar = mesh(car, new T.RingGeometry(1.98, 2, 96), blue, 0, 0.023, 0);
  radar.rotation.x = -Math.PI / 2;
  batch(scene);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    progress = 0,
    elapsed = 0,
    from = 0,
    destination = 0,
    travelTime = 0,
    last = 0,
    visible = false,
    dirty = true;
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    gl.setPixelRatio(Math.min(1.4, devicePixelRatio, 1350 / w));
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  });
  resize.observe(canvas);
  function draw(now: number) {
    if (!visible) return;
    frame = requestAnimationFrame(draw);
    const dt = Math.min(0.09, (now - last) / 1000);
    if (control.stop !== destination) {
      from = progress;
      destination = control.stop;
      travelTime = 0;
      dirty = true;
    }
    if (!dirty && !control.running && progress === destination) return;
    if (!dirty && dt < 0.033) return;
    last = now;
    dirty = false;
    if (control.running) elapsed += dt;
    travelTime += dt;
    const u =
      reduced.matches || !control.running
        ? 1
        : Math.min(1, travelTime / (destination === 0 ? 2.8 : 2.55));
    progress =
      u === 1 ? destination : from + (destination - from) * u * u * (3 - 2 * u);
    const x = 10 - progress * 10;
    car.position.x = mirror.position.x = x;
    wheels.forEach((w) => (w.rotation.z = -x / 0.372));
    const theta = -0.97 + progress * 0.98 + 0.095 * Math.sin(elapsed * 1.16);
    const dist = Math.max(7.63, 11.96 / camera.aspect);
    camera.position.set(
      x + Math.sin(theta) * dist,
      1.48 + 0.69 * progress + 0.16 * Math.sin(elapsed * 0.95),
      Math.cos(theta) * dist * 0.85,
    );
    camera.lookAt(x - 0.09, 0.56, 0);
    radar.scale.setScalar(
      1.29 + (reduced.matches ? 0 : 0.13 * Math.sin(elapsed * 3)),
    );
    mirror.children.forEach((o, i) => {
      o.rotation.copy(car.children[i].rotation);
    });
    gl.render(scene, camera);
    canvas.dataset.ready = "true";
  }
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(frame);
    dirty = true;
    if (visible) frame = requestAnimationFrame(draw);
    else delete canvas.dataset.ready;
  });
  io.observe(canvas);
  return () => {
    cancelAnimationFrame(frame);
    io.disconnect();
    resize.disconnect();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        if (o instanceof T.InstancedMesh) o.dispose();
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    label.dispose();
    env.dispose();
    gl.dispose();
  };
}

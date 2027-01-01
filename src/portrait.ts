import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export async function portrait(
  canvas: HTMLCanvasElement,
  state: { progress: number; angle: number; active: number; still: boolean },
) {
  const { scene: head } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync("/portrait.glb");
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
    preserveDrawingBuffer: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 30);
  scene.add(head);
  const clock = { value: 0 },
    reveal = { value: 1 },
    zone = { value: 0 };
  const uniforms = { clock, reveal, zone };
  const shell = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: `
 varying vec3 n,p;
 void main(){n=normalize(normalMatrix*normal);p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `
 varying vec3 n,p;uniform float clock,reveal;
 void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-p);
 float rim=pow(1.-max(0.,dot(N,V)),2.);
 vec3 R=reflect(-V,N);
 float band=pow(max(0.,dot(R,normalize(vec3(-.55,.4,.8)))),12.);
 float strip=exp(-abs(R.x+.7)*23.)+.6*exp(-abs(R.y-.69)*16.);
 float sheet=max(0.,dot(N,normalize(vec3(.83,.45,-.2))));
 float scan=pow(.5+.5*cos(310.*p.y+clock*1.4),8.);
 vec3 col=vec3(.02,.1,.21)+vec3(.06,.54,.79)*(sheet+.14*scan)+vec3(.28,.68,.92)*band+vec3(.58,.91,1.)*(strip*.57+rim*1.48);
 float opacity=mix(.96,.24,smoothstep(.04,.38,p.y)*reveal);
 gl_FragColor=vec4(col,smoothstep(-2.,-1.15,p.y)*min(1.,opacity+rim));
 }`,
  });
  head.traverse((m) => {
    if (m instanceof T.Mesh) {
      m.geometry.computeVertexNormals();
      m.material.dispose();
      m.material = shell;
    }
  });
  // Fold two hemispheres around a central fissure. Sample the same surface for axon endpoints.
  let seed = 19;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function cortex(a: number, b: number, sign: number) {
    const x = Math.sin(a) * Math.cos(b),
      y = Math.sin(a) * Math.sin(b),
      z = Math.cos(a);
    const fold =
      0.93 +
      0.049 * Math.sin(12 * z + 4 * Math.sin(6 * y) + 6 * x) +
      0.039 * Math.cos(15 * y + Math.sin(7 * z) * 3 + 4 * x);
    return new T.Vector3(
      sign * (0.296 + 0.31 * x * fold),
      0.592 + 0.435 * y * fold - 0.06 * z,
      -0.07 + 0.811 * z * fold,
    );
  }
  const coords: number[] = [],
    signal: number[] = [];
  for (let i = 0; i < 15500; i++) {
    const p = cortex(Math.acos(2 * rand() - 1), rand() * 6.283, i % 2 ? 1 : -1);
    coords.push(...p.toArray());
    signal.push(rand(), i % 2, 0);
  }
  for (let j = 0; j < 96; j++) {
    const start = cortex(rand() * 3, rand() * 6.28, j % 2 ? 1 : -1),
      end = cortex(rand() * 3, rand() * 6.28, j % 3 ? 1 : -1);
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 0.12 * rand();
    const curve = new T.QuadraticBezierCurve3(start, mid, end);
    curve.getPoints(66).forEach((p, i) => {
      coords.push(...p.toArray());
      signal.push(i / 66, j, 1);
    });
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geo.setAttribute("pulse", new T.Float32BufferAttribute(signal, 3));
  const neural = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 attribute vec3 pulse; uniform float clock,reveal,zone; varying vec4 light;
 void main(){
 vec3 p=position;
 float wave=sin(clock*2.7+p.z*7.+p.x*6.+zone);
 float spark=pow(max(0.,wave),12.);
 float charge=pow(max(0.,cos(6.283*pulse.x-clock*4.+pulse.y)),22.);
 p.y+=.01*wave+(1.-reveal)*.32*sin(pulse.x*811.);
 vec4 v=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*v;
 gl_PointSize=(pulse.z>.5?1.4+charge*3.2:1.+pulse.x*1.6+spark)*5./-v.z;
 light=reveal*(pulse.z>.5?vec4(1.,.76,.46,.095+.72*charge):vec4(.22+.77*spark,.64,.98,.16+.33*pulse.x));
 }`,
    fragmentShader: `varying vec4 light;void main(){gl_FragColor=vec4(light.rgb,light.a*(1.-smoothstep(.03,.5,length(gl_PointCoord-.5))));}`,
  });
  const brain = new T.Points(geo, neural);
  brain.renderOrder = 3;
  head.add(brain);
  let last = 0,
    id = 0,
    visible = false,
    dirty = true,
    previous = "";
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, w < 480 ? 1.35 : 1.6, 900 / h),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  });
  resize.observe(canvas);
  function draw(now: number) {
    if (!visible) return;
    id = requestAnimationFrame(draw);
    const key = [state.progress, state.angle, state.active, state.still].join();
    if (!dirty && key === previous && (state.still || now - last < 33)) return;
    previous = key;
    dirty = false;
    if (!state.still) clock.value += Math.min(0.065, (now - last) / 1000);
    last = now;
    const t = state.progress;
    camera.position.set(
      0,
      -0.29,
      Math.max(5.04, 3.3 / camera.aspect) + 1.45 * (1 - t),
    );
    head.rotation.set(
      -0.085,
      -0.94 + state.angle + 0.42 * (1 - t) + 0.09 * Math.sin(clock.value * 0.5),
      0.016,
    );
    reveal.value = Math.min(1, Math.max(0, (t - 0.16) * 1.65));
    zone.value = state.active;
    renderer.render(scene, camera);
    canvas.dataset.lit = "true";
  }
  const observer = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    dirty = true;
    if (!visible) delete canvas.dataset.lit;
    cancelAnimationFrame(id);
    if (visible) id = requestAnimationFrame(draw);
  });
  observer.observe(canvas);
  return () => {
    observer.disconnect();
    resize.disconnect();
    cancelAnimationFrame(id);
    head.traverse((m) => {
      if (m instanceof T.Mesh) m.geometry.dispose();
    });
    geo.dispose();
    neural.dispose();
    shell.dispose();
    renderer.dispose();
  };
}

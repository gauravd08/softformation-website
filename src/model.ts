import {
  WebGLRenderer,
  PerspectiveCamera,
  Mesh,
  ShaderMaterial,
  Scene,
  CatmullRomCurve3,
  Vector3,
  TubeGeometry,
} from "three";

// Three closed paths sampled at equal arc intervals keep the surface details evenly spaced.
function shell(mode: number) {
  const points = Array.from({ length: 144 }, (_, i) => {
    const t = (i * Math.PI) / 72,
      { sin, cos } = Math;
    if (mode === 1)
      return new Vector3(2.12 * cos(t), 1.14 * sin(2 * t), 0.93 * sin(t));
    if (mode === 2)
      return new Vector3(1.73 * cos(t), 1.73 * sin(t), 1.08 * cos(4 * t + 0.5));
    return new Vector3(
      1.42 * sin(2 * t) + 0.78 * sin(t),
      1.42 * cos(2 * t) - 0.78 * cos(t),
      -0.86 * sin(3 * t),
    );
  });
  const geo = new TubeGeometry(
    new CatmullRomCurve3(points, true),
    320,
    [0.63, 0.63, 0.52][mode],
    56,
    true,
  );
  // Sculpt the circular tube into a twisting oval around its Frenet frame.
  const pos = geo.attributes.position,
    radial = new Vector3(),
    axis = new Vector3();
  for (let i = 0; i <= 320; i++) {
    const ring = geo.parameters.path.getPointAt(i / 320);
    const spin = (i * Math.PI * 4) / 320;
    axis
      .copy(geo.normals[i])
      .multiplyScalar(Math.cos(spin))
      .addScaledVector(geo.binormals[i], Math.sin(spin));
    for (let j = 0; j <= 56; j++) {
      const k = i * 57 + j;
      radial.fromBufferAttribute(pos, k).sub(ring);
      radial.addScaledVector(axis, -0.47 * radial.dot(axis)).add(ring);
      pos.setXYZ(k, radial.x, radial.y, radial.z);
    }
  }
  geo.computeVertexNormals();
  geo.center();
  return geo;
}
const vertexShader = `
varying vec3 vN,vView;
varying vec2 vUv;
void main(){
vUv=uv;
vN=normalMatrix*normal;
vec4 p=modelViewMatrix*vec4(position,1.);
vView=-p.xyz;
gl_Position=projectionMatrix*p;
}`;
const fragmentShader = `
uniform float phase;
varying vec3 vN,vView;
varying vec2 vUv;
float band(float x,float center,float width){
return exp(-pow(abs((x-center)/width),2.0));}
void main(){
vec3 N=normalize(vN),V=normalize(vView);
vec3 R=reflect(-V,N);
float rim=1.-max(0.,dot(N,V));
float angle=R.y+.27*R.x+.18*sin(4.*R.z+phase*.8);
float u=vUv.x;
float thread=40.*vUv.y+9.*u;float seam=fract(thread);
float glint=.5+.5*cos(6.283185*(u*3.-phase*.21));
float aa=max(.002,fwidth(thread));
float cut=1.-smoothstep(.03,.03+aa,min(seam,1.-seam));
float steel=smoothstep(-.03,.62,sin(12.56637*u+phase*.29)+.5*cos(6.28318*vUv.y));
vec3 dark=mix(vec3(.012,.035,.19),vec3(.018,.044,.095),steel);
vec3 mid=mix(vec3(.005,.19,.98),vec3(.43,.57,.78),steel);
vec3 light=mix(vec3(.17,.87,1.),vec3(.95,.995,1.),steel);
vec3 color=mix(dark,mid,.24+.7*smoothstep(-.28,.75,angle));
color=mix(color,light,.89*band(angle,.69,.26)+.62*band(angle,-.43,.12));
color*=1.-.8*band(angle,.12,.105);
color+=vec3(.9,.96,1.)*(.85*band(angle,.31,.036)+.58*band(angle,-.63,.036)+.55*band(R.x,-.8,.085));
color+=pow(rim,2.)*vec3(.48,.78,1.);
color*=1.-cut*.22;
color+=vec3(.61,.81,1.)*band(seam,.12,.071)*(.11+.37*glint)*(1.-smoothstep(.22,.9,aa));
color+=vec3(.11,.38,.95)*pow(glint,18.)*.54;
gl_FragColor=vec4(color,1.);
}`;
export function renderModel(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  ready: () => void,
) {
  let position = 0,
    first = true;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    alpha: true,
    powerPreference: "low-power",
  });
  const scene = new Scene(),
    camera = new PerspectiveCamera(37, 1, 0.1, 40);
  camera.position.z = 10.65;
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { phase: { value: 0 } },
  });
  const shapes = [shell(0)];
  const object = new Mesh(shapes[0], material);
  scene.add(object);
  let frame = 0,
    last = 0,
    t = 0,
    visible = false,
    running = false,
    mode = 0,
    wanted = 0,
    progress = 1;
  let yaw = 0,
    pitch = 0,
    turn = 0,
    tilt = 0;
  function draw(now: number) {
    frame = 0;
    if (!visible) return;
    const dt = Math.min(0.062, (now - last) / 1000);
    if (running && dt < 0.03) {
      schedule();
      return;
    }
    last = now;
    if (running) t += dt;
    progress = running ? Math.min(1, progress + dt * 1.3) : 1;
    if (wanted !== mode && (progress >= 0.5 || !running)) {
      mode = wanted;
      shapes[mode] ??= shell(mode);
      object.geometry = shapes[mode];
    }
    const easing = running ? 1 - Math.exp(-dt * 9) : 1;
    yaw += (turn - yaw) * easing;
    pitch += (tilt - pitch) * easing;
    const wave = Math.sin(t * 0.71);
    const scroll = running ? position : 0;
    object.rotation.set(
      -0.18 + pitch + 0.27 * wave + 0.5 * scroll,
      0.23 +
        yaw +
        0.51 * Math.sin(t * 0.58) +
        Math.PI * 2 * (progress * progress * (3 - 2 * progress)),
      0.29 + t * 0.18 + scroll,
    );
    object.scale.setScalar(
      (1 - 0.83 * Math.pow(Math.sin(progress * Math.PI), 6)) *
        (1 + 0.1 * scroll),
    );
    material.uniforms.phase.value = t;
    renderer.render(scene, camera);
    if (first) {
      ready();
      first = false;
    }
    if (running) schedule();
  }
  function schedule() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  return (m: import("./sculpture").Command) => {
    if (m.type === "dispose") {
      cancelAnimationFrame(frame);
      shapes.forEach((g) => g.dispose());
      material.dispose();
      renderer.dispose();
      return;
    }
    if (m.type === "view") {
      visible = m.visible;
      position = m.scroll;
      if (m.side && m.side !== canvas.width)
        renderer.setSize(m.side, m.side, false);
    }
    if (m.type === "rotate") {
      turn += m.x;
      tilt += m.y;
    }
    if (m.type === "mode") {
      if (m.index !== wanted) {
        wanted = m.index;
        progress = 0;
      }
      running = m.play;
    }
    schedule();
  };
}

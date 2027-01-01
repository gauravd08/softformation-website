import {
  WebGLRenderer,
  PerspectiveCamera,
  Points,
  ShaderMaterial,
  Scene,
  BufferGeometry,
  Float32BufferAttribute,
  AdditiveBlending,
} from "three";

function shell(mode: number) {
  const vertices: number[] = [],
    params: number[] = [];
  const { sin, cos, PI } = Math;
  let seed = 783;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < 270; i++) {
    const v = (i / 269) * PI,
      count = Math.floor(510 * sin(v)) + 1;
    for (let j = 0; j < count; j++) {
      const u = (j / count) * 2 * PI;
      let x = sin(v) * cos(u),
        y = cos(v),
        z = sin(v) * sin(u);
      const wave =
        sin(6 * x + 3 * z + sin(y * 7)) +
        cos(5 * y - 4 * z) +
        0.4 * sin(12 * y + 7 * z);
      const r = 2.05 + 0.14 * wave + 0.015 * rand();
      if (mode === 1) {
        const ring = 1.8 + 0.68 * cos(v * 2);
        x = ring * cos(u);
        z = ring * sin(u);
        y = 0.76 * sin(v * 2) + 0.44 * sin(3 * u);
      } else if (mode === 2) {
        x *= 2.45;
        y *= 1.85;
        z *= 1.95;
        y += 0.23 * sin(9 * x + z);
      } else {
        x *= r;
        y *= r;
        z *= r;
      }
      vertices.push(x, y, z);
      params.push(u / 6.283 + v * 0.15, rand(), 0);
    }
  }
  for (let i = 0; i < 16; i++) {
    const angle = i * 0.39,
      radius = 2.35 + rand() * 0.83;
    for (let k = 0; k < 1200; k++) {
      const u = (k / 1200) * 2 * PI,
        a = radius * cos(u),
        b = radius * sin(u);
      vertices.push(
        a * cos(angle) - b * 0.32 * sin(angle),
        a * sin(angle) + b * 0.32 * cos(angle),
        b * 0.95,
      );
      params.push(k / 1200 + i * 0.27, rand(), 1);
    }
  }
  for (let i = 0; i < 3800; i++) {
    vertices.push((rand() - 0.5) * 6, (rand() - 0.5) * 6, (rand() - 0.5) * 4);
    params.push(rand(), rand(), 2);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geo.setAttribute("signal", new Float32BufferAttribute(params, 3));
  return geo;
}
const vertexShader = `
uniform float phase,scalePx;
attribute vec3 signal;
varying vec3 tint;
void main(){
vec3 p=position;
if(signal.z<.5)p*=1.+.04*sin(phase+3.*p.y+p.x);
vec4 mv=modelViewMatrix*vec4(p,1.);
gl_Position=projectionMatrix*mv;
float front=smoothstep(-2.,2.,mv.z+10.65);
float pulse=pow(.5+.5*cos(6.283*signal.x-phase*1.4),160.);
float light=signal.y*signal.y;
vec3 hue=mix(vec3(.045,.25,1.),vec3(.1,.96,1.),smoothstep(-1.9,1.3,p.y-p.x*.65));
hue=mix(hue,vec3(.55,.18,1.),smoothstep(.1,2.6,p.x-p.y));
float size=1.9+light;
float power=(.21+.72*light)*(.17+front);
if(signal.z>.5){size=1.65+3.*pulse;power=(.19+1.7*pulse)*(.38+front);}
if(signal.z>1.5){size=1.+3.*light;power=light*.67*(1.-smoothstep(2.7,3.3,length(p))); }
gl_PointSize=max(1.,size*scalePx*10.65/-mv.z);
tint=(hue+vec3(.34)*pulse)*power;
}`;
const fragmentShader = `
varying vec3 tint;
void main(){float d=length(gl_PointCoord-.5);
gl_FragColor=vec4(tint,1.-smoothstep(.02,.5,d));}`;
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
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { scalePx: { value: 1 }, phase: { value: 0 } },
  });
  const shapes = [shell(0)];
  const object = new Points(shapes[0], material);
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
      0.29 + t * 0.045 + scroll,
    );
    object.scale.setScalar(
      (1 - 0.83 * Math.pow(Math.sin(progress * Math.PI), 6)) *
        (1 + 0.1 * scroll),
    );
    material.uniforms.phase.value = t;
    material.uniforms.scalePx.value = canvas.width / 800;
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

import {
  WebGLRenderer,
  PerspectiveCamera,
  PlaneGeometry,
  ShaderMaterial,
  Mesh,
  Scene,
  Vector2,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  DoubleSide,
  AdditiveBlending,
} from "three";
import type { Command } from "./sculpture";

// A logarithmic depth grid concentrates detail in the near banks of the valley.
function valley() {
  const geo = new PlaneGeometry(2, 2, 460, 300);
  const p = geo.attributes.position;
  let seed = 55;
  const values = Float32Array.from(
    { length: 65536 },
    () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  );
  function noise(x: number, y: number) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const sample = (a: number, b: number) =>
      values[(a & 255) + ((b & 255) << 8)];
    const mix = (a: number, b: number, t: number) =>
      a + (b - a) * t * t * (3 - 2 * t);
    return mix(
      mix(sample(i, j), sample(i + 1, j), x - i),
      mix(sample(i, j + 1), sample(i + 1, j + 1), x - i),
      y - j,
    );
  }
  for (let i = 0; i < p.count; i++) {
    const d = 1.55 * Math.pow(64, 0.5 + 0.5 * p.getY(i)),
      x = p.getX(i) * d * 1.7;
    const s = Math.abs(x / d),
      dist = Math.max(0, s - 0.11);
    let h = 0;
    for (let j = 0, f = 0.18; j < 8; j++, f *= 2.04)
      h += Math.abs(noise(x * f + 21, d * f) - 0.5) * Math.pow(0.52, j);
    const amp =
      Math.min(0.51, dist * 0.84) * Math.min(1, Math.max(0, (d - 2) * 0.16));
    p.setXYZ(i, x, -1.1 + d * amp * (h + 0.09), -d);
  }
  geo.computeVertexNormals();
  return geo;
}
const header = `
uniform float time,travel,mode;
uniform vec2 aim;
float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec3 ice(float t){return mix(vec3(.025,.5,.96),vec3(.32,1.,.96),t);}
`;
const sky =
  header +
  `
varying vec2 v;
uniform float aspect;
void main(){
 vec2 p=(v-.5)*vec2(aspect,1.);
 p.y+=.13-travel*.12;
 p.x+=aim.x*.026;
 float grain=hash(gl_FragCoord.xy);
 float k=length(p*vec2(.42,1.));
 vec3 col=vec3(.008,.026,.053)+vec3(.045,.21,.34)*exp(-k*5.);
 col+=vec3(.18,.55,.68)*exp(-abs(p.y)*18.-abs(p.x)*1.5);
 col+=vec3(.94,.95,.98)*exp(-length(p*vec2(.42,2.))*12.);
 vec2 grid=p*180.;
 float star=hash(floor(grid));
 col+=smoothstep(.985,1.,star)*exp(-length(fract(grid)-.5)*9.)*(.6+.3*sin(time+star*900.));
 float radius=length(p);
 float ring=abs(radius-.458);
 col+=vec3(.12,.43,.62)*(.38*exp(-ring*430.)+.18*exp(-ring*30.))*(1.-smoothstep(.06,.4,p.y));
 col+=(grain-.5)*.033;
 gl_FragColor=vec4(col,1.);
}`;
const earth =
  header +
  `
varying vec3 world,n;
void main(){
 float z=-world.z;
 float x=world.x/z;
 float grit=hash(gl_FragCoord.xy);
 vec3 N=normalize(n);
 float lighting=max(0.,dot(N,normalize(vec3(-sign(x),.15,-1.))));
 float mist=1.-exp(-.019*z);
 vec3 col=vec3(.008,.03,.055)+vec3(.055,.24,.38)*pow(lighting,3.)*(.45+grit);
 float grain=(grit-.5)*.036;
 col+=vec3(.018,.065,.1)*smoothstep(.82,.99,abs(N.y));
 col=mix(col,vec3(.09,.35,.51),mist*.86);
 col+=vec3(.35,.72,.85)*mist*mist*exp(-abs(x)*3.);
 col+=vec3(.22,.47,.53)*exp(-abs(world.y/z)*20.-abs(x)*6.);
 float nearBank=exp(-abs(x)*6.);
 col+=vec3(.015,.12,.16)*nearBank*max(0.,1.-z*.09)*grit;
 gl_FragColor=vec4(col+grain,1.);
}`;
const ribbon =
  header +
  `
varying vec2 v;
void main(){
 float s=v.x;float k=v.y;
 float u=k*63.;
 float thread=abs(fract(u)-.5);
 float id=floor(u);
 float speed=.3+.24*hash(vec2(id,12.));
 float signal=fract(s*1.35+time*speed+hash(vec2(id,4.)));
 float crest=pow(signal,11.);
 float edge=smoothstep(.0,.24,k)*smoothstep(0.,.19,1.-k);
 float width=1.-smoothstep(.025,.08+fwidth(u)*.55,thread);
 float current=.18+.72*pow(.5+.5*cos(21.*k+7.*s-time*.6),4.);
 float energy=edge*(.22+current+1.9*crest);
 vec3 color=ice(.55+.42*cos(10.*k+time*.18+mode));
 color+=vec3(.8,1.,1.)*crest;
 gl_FragColor=vec4(color*energy*(width+.10),1.);
}`;
export function renderModel(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  ready: () => void,
) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: "low-power",
  });
  const scene = new Scene(),
    camera = new PerspectiveCamera(55, 1, 0.05, 140);
  const uniforms = {
    time: { value: 0 },
    travel: { value: 0 },
    aspect: { value: 1 },
    mode: { value: 0 },
    aim: { value: new Vector2() },
  };
  const backdrop = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}`,
      fragmentShader: sky,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -4;
  scene.add(backdrop);
  const ground = new Mesh(
    valley(),
    new ShaderMaterial({
      uniforms,
      vertexShader: `varying vec3 world,n;void main(){world=position;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: earth,
    }),
  );
  scene.add(ground);
  const path =
    header +
    `
vec3 stream(float t,float lane){
 float d=1.57*pow(41.,t);
 float w=sin(t*11.-1.65+mode*.62+time*.09);
 float amplitude=.36*exp(-3.7*t);
 float offset=amplitude*w;
 float spread=(.32+.10*sin(14.*t+time*.24))*exp(-2.65*t);
 float x=d*(offset+lane*spread);
 float y=-.97+.105*sin(t*16.+lane*5.+time*.36)+lane*.2;
 return vec3(x,y,-d);
}`;
  const flow = new Mesh(
    new PlaneGeometry(1, 1, 360, 54),
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexShader:
        path +
        `
varying vec2 v;
void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(stream(uv.x,uv.y-.5),1.);}`,
      fragmentShader: ribbon,
    }),
  );
  flow.frustumCulled = false;
  scene.add(flow);
  const seeds = new BufferGeometry();
  seeds.setAttribute(
    "position",
    new Float32BufferAttribute(
      Float32Array.from({ length: 25000 * 3 }, () => Math.random()),
      3,
    ),
  );
  const sparks = new Points(
    seeds,
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexShader:
        path +
        `
varying float strength;
void main(){
 float t=fract(position.x+time*(.02+.022*position.y));
 vec3 p=stream(t,(position.y-.5)*1.35);
 p.y+=pow(position.z,5.)*.62*(.5+.5*sin(11.*t+position.y*52.+time*.7));
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 gl_PointSize=1.+3.*position.z*exp(-4.*t);
 strength=.35+.65*position.y;
}`,
      fragmentShader: `varying float strength;void main(){gl_FragColor=vec4(.34,.88,1.,strength*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));}`,
    }),
  );
  sparks.frustumCulled = false;
  scene.add(sparks);
  let frame = 0,
    last = 0,
    visible = false,
    running = false,
    first = true,
    travel = 0,
    mode = 0;
  const target = new Vector2();
  function schedule() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!visible) return;
    if (running && now - last < 32) {
      schedule();
      return;
    }
    const dt = Math.min(0.065, (now - last) / 1000);
    last = now;
    if (running) uniforms.time.value += dt;
    const lerp = running ? 1 - Math.exp(-dt * 6) : 1;
    uniforms.travel.value +=
      ((running ? travel : 0) - uniforms.travel.value) * lerp;
    uniforms.mode.value += (mode - uniforms.mode.value) * lerp;
    const a = uniforms.aim.value.lerp(target, lerp),
      t = uniforms.travel.value;
    camera.position.set(
      0.37 * a.x + 0.04 * Math.sin(uniforms.time.value * 0.33),
      a.y * 0.16,
      -t * 1.18,
    );
    camera.rotation.set(0.13 - 0.12 * t, 0.04 * a.x, 0.012 * a.x);
    renderer.render(scene, camera);
    if (first) {
      ready();
      first = false;
    }
    if (running) schedule();
  }
  return (m: Command) => {
    if (m.type === "dispose") {
      cancelAnimationFrame(frame);
      for (const part of [flow, sparks, ground, backdrop]) {
        part.geometry.dispose();
        part.material.dispose();
      }
      renderer.dispose();
      return;
    }
    if (m.type === "view") {
      visible = m.visible;
      travel = m.scroll;
      if (
        m.side &&
        m.height &&
        (canvas.width !== m.side || canvas.height !== m.height)
      ) {
        renderer.setSize(m.side, m.height, false);
        camera.aspect = uniforms.aspect.value = m.side / m.height;
        camera.updateProjectionMatrix();
      }
    }
    if (m.type === "mode") {
      mode = m.index;
      running = m.play;
    }
    if (m.type === "rotate") {
      target.x = Math.max(-1, Math.min(1, target.x + m.x));
      target.y = Math.max(-1, Math.min(1, target.y + m.y));
    }
    schedule();
  };
}

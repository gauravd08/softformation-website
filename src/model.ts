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

const header = `
uniform float time,travel,mode;
uniform vec2 aim;
float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 `;
const sky =
  header +
  `
varying vec2 v;
void main(){
 vec3 col=mix(vec3(.47,.73,.88),vec3(.954,.977,.99),smoothstep(.22,.95,v.y));
 col+=.15*exp(-6.*length(v-vec2(.32,.56)));
 gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.025,1.);
}`;
const ribbon =
  header +
  `
varying vec3 point;
varying vec2 v;
void main(){
 vec3 n=normalize(cross(dFdx(point),dFdy(point)));
 vec3 r=reflect(normalize(point-cameraPosition),n);
 float u=r.y*.76+r.x*.41+.13*sin(r.z*5.+time*.29)+.21*sin(v.y*19.+mode);
 vec3 c=mix(vec3(.009,.052,.138),vec3(.016,.32,.71),smoothstep(-.77,.16,u));
 c=mix(c,vec3(.35,.87,1.),smoothstep(.15,.55,u));
 c=mix(c,vec3(.94,.96,1.),smoothstep(.55,.83,u));
 c+=vec3(.57,.66,.76)*exp(-abs(u+.31)*19.)+vec3(.25,.5,.62)*exp(-abs(u+.13)*65.);
 c+=vec3(.89,.92,.93)*pow(abs(sin(u*6.+.55)),44.);
 float grooves=v.y*150.;
 c*=.84+.16*smoothstep(.0,.23,abs(fract(grooves)-.5));
 c+=.32*pow(.5+.5*cos(40.*v.x-time*1.6+8.*v.y),11.);
 c+=.32*exp(-abs(v.y-.5)*10.);
 gl_FragColor=vec4(c+(hash(gl_FragCoord.xy)-.5)*.03,1.);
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
  const path =
    header +
    `
uniform float aspect;
vec3 stream(float t,float lane){
 float k=(t-.5)*2.;
 float theta=4.7*k+.56*sin(time*.42+mode*2.+k*3.)+aim.x*1.3+mode;
 float a=theta+lane*1.16;
 float x=k*3.8*aspect;
 float y=-.96+.45*sin(theta*.89+.54)+.36*k*k+aim.y*.36;
 return vec3(x,y+lane*1.66*cos(a)+.083*sin(27.*lane+theta),-5.+lane*1.52*sin(a)+.43*cos(theta));
}`;
  const flow = new Mesh(
    new PlaneGeometry(1, 1, 400, 210),
    new ShaderMaterial({
      uniforms,
      side: DoubleSide,

      vertexShader:
        path +
        `
varying vec2 v;
varying vec3 point;void main(){v=uv;point=stream(uv.x,uv.y-.5);gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
      fragmentShader: ribbon,
    }),
  );
  flow.frustumCulled = false;
  scene.add(flow);
  const seeds = new BufferGeometry();
  seeds.setAttribute(
    "position",
    new Float32BufferAttribute(
      Float32Array.from({ length: 6800 * 3 }, () => Math.random()),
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
    camera.rotation.set(0.012 - 0.12 * t, 0.04 * a.x, 0.012 * a.x);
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
      for (const part of [flow, sparks, backdrop]) {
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

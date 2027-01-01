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
uniform float aspect;
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float clouds(vec2 p){
 float n=0.,a=.52;
 for(int i=0;i<7;i++){n+=noise(p)*a;p=mat2(1.72,1.16,-1.16,1.72)*p+17.;a*=.51;}
 return n;
}
void main(){
 float radius=max(.63,aspect*1.05);
 vec2 p=vec2((v.x-.5)*aspect,v.y-.358+radius-travel*.23-aim.y*.046);
 p.x+=.09*aim.x;
 float dist=length(p)-radius;
 float x=atan(p.x,p.y)*radius;
 float sun=x-.14*sin(time*.3+mode*2.)-.26*aim.x;
 float d=length(vec2(sun,dist));
 float hot=exp(-abs(sun)*6.);
 vec3 cold=vec3(.075,.46,1.);
 vec3 light=mix(cold,vec3(1.,.446,.17),smoothstep(.14,.69,hot));
 vec3 col=vec3(.009,.021,.043);
 vec2 grid=p*125.;
 float star=hash(floor(grid));
 col+=smoothstep(.972,1.,star)*exp(-length(fract(grid)-.5)*9.)*(.8+.2*sin(time+star*800.));
 col+=cold*.18*exp(-abs(dist)*5.);
 if(dist<0.){
 float z=sqrt(max(0.,radius*radius-dot(p,p)));
 vec2 uv=vec2(x+time*.009+aim.x*.15+mode*.31,z);
 float terrain=clouds(uv*12.);
 float mist=clouds(uv*21.+terrain*2.+vec2(time*.013,0.));
 float fog=smoothstep(.44,.78,mist);
 float city=smoothstep(.64,.9,noise(uv*480.))*smoothstep(.49,.72,terrain)*(1.-smoothstep(.4,.63,mist));
 col=vec3(.006,.019,.04)+vec3(.2,.36,.49)*fog*(.29+hot)*exp(7.*dist);
 col+=vec3(1.,.59,.24)*city*.95;
 col+=light*(.24+.77*fog)*exp(25.*dist);
 }
 col+=light*(.55*exp(-abs(dist)*43.)+.82*exp(-abs(dist)*175.));
 col+=vec3(.65,.85,1.)*exp(-abs(dist)*620.);
 col+=vec3(1.,.49,.18)*(.83*exp(-d*10.)+1.9*exp(-d*45.));
 col+=vec3(1.,.88,.76)*1.55*exp(-abs(dist)*380.-abs(sun)*9.);
 gl_FragColor=vec4(col+(hash(gl_FragCoord.xy)-.5)*.025,1.);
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
  // Great-circle relay arcs, projected into the same orbital frame as the planet.
  const routes = new BufferGeometry(),
    coords: number[] = [];
  for (let j = 0; j < 24; j++)
    for (let k = 0; k < 460; k++)
      coords.push(k / 459, j / 24, Math.sin(j * 19.4));
  routes.setAttribute("position", new Float32BufferAttribute(coords, 3));
  const sparks = new Points(
    routes,
    new ShaderMaterial({
      uniforms,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      vertexShader:
        header +
        `
 uniform float aspect;
 varying float strength,glow;
 void main(){
 float t=position.x,j=position.y,r=max(.63,aspect*1.05);
 float span=(.12+.28*fract(14.3*j))*min(aspect,1.6);
 float x=position.z*.52*aspect+span*(t-.5)+.04*sin(time*.14+j*23.+mode)+aim.x*.06;
 float y=.358-r+sqrt(max(0.,r*r-x*x))-.11+.20*fract(7.31*j)+(.03+.099*j)*sin(3.14159*t);
 y+=travel*.23+aim.y*.046;
 float phase=fract(time*(.057+.08*j)+j*13.3+mode*.1);
 glow=exp(-abs(t-phase)*180.);
 strength=sin(t*3.14159)*(.125+.9*glow);
 gl_Position=vec4(2.*(x-.09*aim.x)/aspect,2.*y-1.,0.,1.);
 gl_PointSize=1.1+glow*6.;
 }`,
      fragmentShader: `varying float strength,glow;void main(){gl_FragColor=vec4(mix(vec3(.34,.71,1.),vec3(1.,.79,.55),glow),strength*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`,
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
      for (const part of [sparks, backdrop]) {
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

import * as T from 'three'
import { grain } from './textures.js'
export const sun = new T.Vector3(0.234, 0.36, -1).normalize()
const vertexShader = `
attribute vec4 tint;
varying vec4 base;
varying vec3 wp,wn,lp;
varying vec4 shadowPos;
uniform mat4 lightVP;
void main(){
  base=tint;
  lp=position;
  wp=(modelMatrix*vec4(position,1.)).xyz;
  wn=normalize(mat3(modelMatrix)*normal);
  shadowPos=lightVP*vec4(wp+wn*.018,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const air = `
uniform vec3 sun;
uniform sampler2D grain;
vec3 fogColor(vec3 V){
  float h=pow(max(dot(V,sun),0.),6.);
  return mix(vec3(.60,.665,.69),vec3(1.,.642,.341),h)+vec3(.135,.08,.035)*h*h;
}`
const fragmentShader =
  air +
  `
varying vec4 base;
varying vec3 wp,wn,lp;
varying vec4 shadowPos;
uniform sampler2D depthTex,mirror,occlusion;
uniform vec2 screen;
uniform float hit,flash,reflectOn,fast;
uniform vec3 flashPoint;
float shadow(vec4 p){
  vec3 uv=p.xyz*.5+.5;
  if(max(abs(p.x),abs(p.y))>.997)return 1.;
  float z=uv.z-.00037;
  vec2 o=vec2(.00038,0.);
  return .25*(step(z,texture2D(depthTex,uv.xy+o.xy).r)+step(z,texture2D(depthTex,uv.xy-o.xy).r)+
    step(z,texture2D(depthTex,uv.xy+o.yx).r)+step(z,texture2D(depthTex,uv.xy-o.yx).r));
}
void main(){
 vec3 N=normalize(wn),V=normalize(cameraPosition-wp),L=sun;
 float dist=distance(wp,cameraPosition),id=base.w;
 vec3 col=base.rgb;
 #ifdef PROP
 vec3 p=lp*3.;
 #else
 vec3 p=wp;
 #endif
 vec2 uv=abs(N.y)>.65?p.xz:(abs(N.x)>.65?p.zy:p.xy);
 #ifndef FLOOR
 if(fast>.5){
    vec3 key=vec3(1.,.7,.42);
    float lighting=1.;
    #ifndef WEAPON
    vec3 sh=shadowPos.xyz*.5+.5;
    lighting=step(sh.z-.00073,texture2D(depthTex,sh.xy).r);
    #else
    L=normalize(vec3(-.65,.74,-.4));
    #endif
    float shine=max(dot(N,normalize(V+L)),0.);
    shine*=shine;shine*=shine;shine*=shine;shine*=shine;shine*=shine;
    vec3 cheap=col*(vec3(.48,.52,.59)+N.y*.22+lighting*key*sqrt(max(0.,dot(N,L))));
    cheap+=lighting*key*shine*.31;
    if(id>2.5&&id<3.5)cheap=col*1.18;
    #ifdef PROP
    cheap+=vec3(1.,.44,.13)*(hit+flash*.54);
    #else
    cheap*=.81+.36*texture2D(grain,uv*.34).r;
    #endif
    cheap=mix(cheap,fogColor(-V),smoothstep(1.,110.,dist)*.82);
    gl_FragColor=vec4(cheap*1.09-.04,1.);
    return;
 }
 #endif
 vec4 tex=texture2D(grain,uv*.214);
 vec4 detail=texture2D(grain,uv*1.37);
 float noise=detail.g-.5;
 float spec=.18,gloss=45.,ao=1.,lit=1.;
 #ifdef WEAPON
 L=normalize(vec3(-.65,.74,-.4));
 ao*=.83+.17*N.y;
 #else
 lit=shadow(shadowPos);
 #endif
 #ifndef PROP
 ao*=mix(.5,1.,smoothstep(0.,.92,wp.y));
 #endif
 #ifdef FLOOR
 ao=texture2D(occlusion,wp.xz/vec2(42.,50.)+.5).r;
 vec2 panel=abs(fract((wp.xz+vec2(1.5,0.))/vec2(3.,4.))-.5)*vec2(3.,4.);
 float edge=min(1.5-panel.x,2.-panel.y);
 float wet=smoothstep(.25,.66,tex.r*.72+detail.r*.28);
 col*=.65+.38*tex.r+.5*noise;
 float weld=.78*smoothstep(.002,.017,edge)+.22;
 col*=weld;
 col+=.16*(1.-smoothstep(.015,.034,edge))*weld;
 vec2 offset=(tex.ba-.5)*.016+(detail.ba-.5)*.006;
 offset*=1.5-wet;
 N=normalize(N+vec3(offset.x,0.,offset.y)*5.);
 gloss=mix(36.,400.,wet);spec=.86;
 #else
 if(id<.5){
    float leak=texture2D(grain,uv*vec2(1.25,.067)).r;
    vec2 seam=abs(fract(uv/vec2(3.,1.6))-.5);
    float ed=.5-max(seam.x,seam.y);
    col*=.34+tex.r*.52+leak*.49+noise*.31;
    col*=.71+.29*smoothstep(.0,.006,ed);
    spec=.11;gloss=14.;
 }else{
    col*=.78+.38*tex.r+noise*.18;
    spec=id>1.5?.47:.29;gloss=id>1.5?64.:35.;
    if(id>4.5){spec=.05;gloss=12.;}
 }
 #endif
 float ndl=max(0.,dot(N,L)),ndv=max(dot(V,N),0.);
 float fres=pow(1.-ndv,4.);
 float blinn=pow(max(0.,dot(N,normalize(V+L))),gloss);
 vec3 env=mix(vec3(.28,.264,.265),vec3(.63,.766,.87),N.y*.5+.5)+.05*N.x;
 vec3 key=vec3(1.,.66,.36);
 vec3 outColor=col*(env*ao+key*lit*sqrt(ndl)*1.05);
 outColor+=lit*key*(blinn*spec*(1.5+3.*fres)+.033*ndl);
 outColor+=(.03+.32*fres)*spec*vec3(.6,.82,1.)*ao;
 #ifdef FLOOR
 vec2 tuv=gl_FragCoord.xy/screen;
 vec2 mUV=vec2(tuv.x,1.-tuv.y)+offset;
 vec3 refl=texture2D(mirror,mUV).rgb;
 if(reflectOn<.5){
   vec3 rv=reflect(-V,N);
   refl=fogColor(rv)*mix(.25,.88,lit)*(.66+.3*tex.r);
 }
 float k=clamp(.065+fres*.33+wet*.22,0.,.85)*weld;
 outColor=mix(outColor,refl,k*ao);
 outColor+=vec3(.9,.44,.21)*pow(max(dot(reflect(-V,N),L),0.),95.)*lit*(.175+wet*.58);
 #endif
 if(id>2.5&&id<3.5)outColor=base.rgb*1.18;
 #ifdef PROP
 outColor+=vec3(1.,.41,.13)*hit;
 #endif
 outColor+=vec3(1.,.45,.12)*flash/(1.+dot(flashPoint-wp,flashPoint-wp)*2.);
 #ifndef WEAPON
 float fog=1.-exp(-.0125*max(0.,dist-3.));
 outColor=mix(outColor,fogColor(-V),fog);
 #endif
 outColor=1.109*outColor-vec3(.052,.043,.037);
 gl_FragColor=vec4(outColor,1.);
}`
const skyFrag =
  air +
  `
varying vec3 ray;
void main(){
 vec3 v=normalize(ray);
 float alt=max(v.y,0.);
 vec2 uv=v.xz/(alt+.135)*.137;
 vec4 a=texture2D(grain,uv*vec2(.9,1.7));
 float clouds=.65*a.r+.3*texture2D(grain,uv*vec2(2.,5.)+.23).r+.05*a.g;
 float d=length(v-sun);
 float around=exp(-d*2.15);
 vec3 blue=mix(vec3(.77,.795,.76),vec3(.095,.19,.285),smoothstep(.02,.88,alt));
 vec3 c=mix(blue,vec3(1.22,.53,.145),around*.93);
 c+=vec3(.8,.286,.034)*around*around;
 float cloud=smoothstep(.41,.76,clouds);
 c=mix(c,vec3(.155,.195,.255)+vec3(.6,.25,.07)*around,cloud*.77);
 c+=vec3(1.,.53,.21)*smoothstep(.27,.7,clouds)*around*.7;
 float rad=.112;
 float edge=abs(d-rad);
 c+=vec3(1.,.53,.17)*(.013/(.004+edge))*(.6+clouds);
 c=mix(vec3(.094,.054,.059)+vec3(.7,.195,.025)*pow(min(d/rad,1.),8.)*.36,c,smoothstep(rad-.002,rad+.001,d));
 c+=vec3(1.,.59,.21)*exp(-abs(d-rad)*170.)*1.92;
 c+=vec3(1.,.54,.18)*.014/(.002+length(v-sun-vec3(.078,-.078,.0)));
 c+=vec3(1.,.35,.078)*(.12*exp(-abs(v.y-sun.y+.078)*140.)+.04*exp(-abs(v.y-sun.y+.078)*22.))*smoothstep(.63,1.,around);
 c=mix(fogColor(v),c,smoothstep(-.04,.153,v.y));
 gl_FragColor=vec4(c,1.);
}`
export function lights() {
  const depth = new T.WebGLRenderTarget(2048, 2048, { depthTexture: new T.DepthTexture(2048, 2048) })
  const lc = new T.OrthographicCamera(-32, 32, 26, -26, 0.1, 140)
  lc.position.copy(sun).multiplyScalar(69)
  lc.lookAt(0, 1, 0)
  lc.updateMatrixWorld()
  const mirror = new T.WebGLRenderTarget(512, 288),
    g = grain()
  const uniforms = {
    fast: { value: 0 },
    sun: { value: sun },
    lightVP: { value: new T.Matrix4().multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse) },
    depthTex: { value: depth.depthTexture },
    mirror: { value: mirror.texture },
    screen: { value: new T.Vector2() },
    grain: { value: g },
    occlusion: { value: null },
    flash: { value: 0 },
    flashPoint: { value: new T.Vector3() },
    reflectOn: { value: 1 },
  }
  function shader(...names) {
    return new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...uniforms, hit: { value: 0 } },
      defines: Object.fromEntries(names.map((n) => [n, 1])),
    })
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(240, 32, 16),
    new T.ShaderMaterial({
      vertexShader: `
 varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: skyFrag,
      uniforms,
      depthWrite: false,
      side: T.BackSide,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = 3
  return {
    shader,
    uniforms,
    mirror,
    sky,
    bake(r, group) {
      const scene = new T.Scene(),
        parent = group.parent
      scene.add(group)
      scene.overrideMaterial = new T.MeshBasicMaterial({ side: T.DoubleSide })
      r.setRenderTarget(depth)
      r.render(scene, lc)
      r.setRenderTarget(null)
      parent.add(group)
    },
  }
}

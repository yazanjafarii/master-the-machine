// Water shaders for the river bed, kept apart from the scene code.
export const BED_VS = `uniform float t; varying vec2 vU; varying float vD; varying vec3 vW;
      void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.);
        float e=smoothstep(0.,.1,uv.x)*smoothstep(1.,.9,uv.x);
        w.y+=e*(sin((uv.y-t*1.2)*.6+uv.x*4.)*.025+sin(w.x*.3+t*.6)*.02);
        vW=w.xyz; vec4 mv=viewMatrix*w; vD=-mv.z; gl_Position=projectionMatrix*mv; }`;
export const BED_FS = L0 => `#define LAKE0 ${L0.toFixed(1)}
      uniform float t; uniform vec3 fogColor; uniform vec3 a; uniform vec3 b; uniform vec3 c; uniform vec3 moon; varying vec2 vU; varying float vD; varying vec3 vW;
      float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      vec3 wav(vec2 q, float far){ vec3 r=vec3(0.); float k=.7, A=.12;            // many small wind-driven wavelets, travelling every which way like real open water
        for(int i=0;i<14;i++){ float an=float(i)*2.3999+.4; vec2 D=vec2(cos(an),sin(an)*.8+.35); D=normalize(D);
          float ph=dot(D,q)*k-t*sqrt(9.8*k)*.55+float(i)*1.7; float sn=sin(ph), cs=cos(ph); float fa=1./(1.+far*k*.06); r.x+=A*sn; r.yz+=A*k*cs*D*fa; k*=1.27; A*=.8; }
        return r; }
      vec3 skyc(vec3 d){ float y=d.y, sd=max(dot(d,moon),0.), az=pow(max(dot(normalize(d.xz+1e-4),normalize(moon.xz)),0.),3.);
        vec3 hor=mix(vec3(.55,.66,.78),vec3(1.,.6,.28),az);                       // orange only toward the sun, cool blue elsewhere
        vec3 c=mix(hor,vec3(.48,.6,.74),smoothstep(.02,.16,y)); c=mix(c,vec3(.27,.38,.56),smoothstep(.16,.5,y));
        return c+vec3(1.,.55,.2)*pow(sd,8.)*.4+vec3(1.,.72,.4)*pow(sd,60.)*.55; }
      void main(){
        float e=smoothstep(0.,.1,vU.x)*smoothstep(1.,.9,vU.x);
        vec2 q=vW.xz*1.15+vec2(sin(t*.07)*3.,-t*.55);            // world-space ripples, drifting gently with the current
        vec3 W0=wav(q, vD); float h0=W0.x*3.+.5;
        float str=1.15*(.4+.6*e)/(1.+vD*.008);
        vec3 N=normalize(vec3(-W0.y*str, 1., -W0.z*str));
        vec3 V=normalize(cameraPosition-vW);
        float fr=.02+.98*pow(clamp(1.-dot(N,V),0.,1.),5.);
        vec3 R=reflect(-V,N); R.y=abs(R.y);
        vec3 refl=skyc(R);
        float sp=max(dot(R,moon),0.);
        float spec=pow(sp,900.)*2.4+pow(sp,140.)*.22+pow(sp,18.)*.03;
        float glint=step(.985,hs(floor(q*9.+vec2(0.,t*2.))))*pow(max(dot(N,normalize(V+moon)),0.),160.)*.9*exp(-vD*.012);
        float nearB=exp(-vD*.02); vec3 deep=mix(mix(vec3(.03,.08,.15),vec3(.07,.16,.25),h0),mix(vec3(.04,.13,.2),vec3(.08,.2,.28),h0),nearB); float lk=smoothstep(LAKE0-75.,LAKE0-30.,vU.y); deep=mix(deep,mix(vec3(.05,.15,.17),vec3(.1,.24,.25),h0),lk*.85);
        vec3 col=mix(deep,refl,clamp(fr*.9+.05,0.,.85))+(spec+glint)*vec3(1.,.74,.45)*e;
        float foam=(1.-e)*smoothstep(.1,.24,wav(q*1.8+3.,vD).x)*.12;
        col+=foam*vec3(.95,.82,.75);
        float f=1.-exp(-vD*vD*.00011);
        gl_FragColor=vec4(mix(col,fogColor,f),1.); }`;

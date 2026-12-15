"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[175],{9175:(e,t,a)=>{a.r(t),a.d(t,{mount:()=>c});var r=a(1572),o=a(6339),n=a(1664),i=a(6874),l=a(6128),s=a(5381),f=a(7403),x=a(8630);function c(e,t){n.os.registerPlugin(i.u);let a=matchMedia("(max-width: 760px)").matches,c=new r.JeP({canvas:e,alpha:!0,antialias:!0,powerPreference:"high-performance"});c.setPixelRatio(Math.min(a?1.4:2,devicePixelRatio));let d=new o.Z58,h=new o.qUd(-29,29,22,-22,.1,200);h.position.z=82;let w=!a&&c.extensions.has("EXT_color_buffer_float")?new l.s(c):null,b=w?new f.C(new o.I9Y(500,400),.115,.12,.84):null;if(w&&b){w.addPass(new s.A(d,h)),w.addPass(b);let e=new x.X;e.material.fragmentShader=e.material.fragmentShader.replace("// tone mapping",`
 if(gl_FragColor.a<.99){
 float shade=smoothstep(.0003,.025,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));
 gl_FragColor.rgb*=shade;
 gl_FragColor.a*=shade;
 }`),w.addPass(e)}let p=31;function m(){return(p=16807*p%0x7fffffff)/0x7fffffff}let u=function(){let e=new Map,t=(e,t,a)=>[e,t,a].join(",");function a(a,r,o,n){e.set(t(a,r,o),[a,r,o,n])}function r(e,t,o,n,i,l,s,f=0){for(let r=0;r<n;r++)for(let x=0;x<i;x++)for(let c=0;c<l;c++)[Math.min(r,n-r-1),Math.min(x,i-x-1),Math.min(c,l-c-1)].map(e=>Math.max(f-e,0)).reduce((e,t)=>e+t*t,0)<=(f+.16)**2&&a(e+r,t+x,o+c,s)}function o(a=1){let r=[];for(let[o,n,i,l]of e.values())[[1,0,0],[0,1,0],[0,0,1],[0,0,-1],[-1,0,0],[0,-1,0]].every(([a,r,l])=>e.has(t(o+a,n+r,i+l)))||r.push([o*a,n*a,i*a,l]);return e.clear(),{points:r,size:a}}for(let e of(r(-2,11,-1,5,2,4,0xd94605),r(0,12,0,1,5,1,1979478),r(-1,16,-1,3,3,3,0xff7115),r(-1,18,1,1,1,1,0xffde82),r(-10,-2,-7,21,15,15,0xff7115,3),r(-8,-1,6,17,12,3,0xd94605,2),r(-8,0,7,17,11,3,1979478,2),r(-7,0,8,15,10,3,924468,2),[-1,1]))r(1===e?3:-4,4,11,2,4,1,0xf6fbff),r(1===e?5:-6,3,11,2,1,1,0xfa6712),r(1===e?10:-11,1,-3,2,8,7,924468,1),r(1===e?11:-12,2,-2,2,6,5,0xff7115,1),r(12*e,3,-1,1,3,1,0xd94605),r(12*e,3,1,1,3,1,0xd94605);for(let e of(r(-1,3,11,3,1,1,0xff7115),r(-3,-4,-2,7,2,5,924468),r(-6,-11,-4,13,8,10,0xff7115,2),r(-4,-10,5,9,6,1,0xd94605,1),r(-3,-9,6,7,4,1,924468),r(-2,-8,7,3,1,1,0xf6fbff),r(-2,-7,7,1,1,1,0xff7115),r(1,-8,7,2,1,1,0xff7115),[-1,1]))r(1===e?6:-8,-8,-2,3,4,5,1979478,1),r(1===e?8:-12,-9+2*(1!==e),-2,5,6,6,0xff7115,1),r(1===e?9:-11,-11+2*(1!==e),-1,3,2,4,924468),r(1===e?2:-4,-13,-1,3,3,4,924468),r(1===e?1:-6,-16,-2,6,4,8,0xff7115,1),r(1===e?2:-5,-16,-1,4,1,6,0xd94605);let n=o(1);for(let e=-16;e<=16;e++)for(let t=-14;t<=15;t++)for(let r=-14;r<=14;r++){let o=Math.abs(e),n=Math.sin(.58*e+.46*r+1.5*Math.sin(.52*t))+Math.cos(.73*t+1.2*Math.sin(.7*r)-.24*e)+Math.sin(.79*r+Math.cos(.7*e));o>0&&((o-6)/9.6)**2+((t-2)/11.5)**2+(r/14)**2<.94+.125*n&&a(e,t,r,n<-.8?0xd94209:n>1?0xff9d33:0xff7115),t<-4&&o<3&&3>Math.abs(r-2-.3*t)&&a(e,t,r,0xd94605)}let i=o(1.03),l=(e,t,a)=>(e.forEach((a,o)=>[...a].forEach((n,i)=>{" "!==n&&r(2*i-a.length,e.length-2*o,-t,2,2,2*t,"w"===n?0xf6fbff:"b"===n?5672191:0xff7115)})),o(a)),s=l(["        x       ","       xx       ","   xx  xx  ww   ","  xx   x    ww  "," xx   xx     ww ","  xx  x     ww  ","   xx x    ww   ","     xx         ","     x          "],2,1.08);for(let e=-18;e<=18;e++){let t=Math.round(1+(Math.cos(.53*e)+1)*5*(1-.03*Math.abs(e))+Math.sin(.91*e)**2*3);for(let a=-t;a<=t;a++)r(e,a,-2,1,1,5,Math.abs(a)>t-2?0xff9d33:Math.abs(e)%5==0?0xf6fbff:0xff7115)}return[n,i,s,o(.98),l([" bbbbbbbbbbbbbbb ","b               b","b  xx           b","b xxxx          b","b  xx     w     b","b        www    b","b    x  wwwww   b","b   xxxwwwwwww  b","b  xxxxxwwwwwww b","b xxxxxxxwwwwwwwb","bxxxxxxxxxwwwwwwb"," bbbbbbbbbbbbbbb "],1,1)]}(),v=Math.max(...u.map(e=>e.points.length)),g=v+80,M=new o.kn4,y=Array.from({length:4},()=>new o.uWO(new Float32Array(4*g),4)),[z,P,_,E]=y,k=new o.iNn;y.forEach((e,t)=>k.setAttribute(["a","b","ca","cb"][t],e));let A={progress:{value:1},time:{value:0},pointer:{value:new o.I9Y(90,90)},wave:{value:0},scatter:{value:0}},F=new o.BKk({uniforms:A,vertexShader:`
 attribute vec4 a,b,ca,cb;
 uniform float progress,time,wave,scatter;
 uniform vec2 pointer;
 varying vec3 colour,local,n;
 void main(){
 float k=smoothstep(0.,1.,clamp((progress-ca.w*.19)*1.24,0.,1.));
 vec4 v=mix(a,b,k);
 float cloud=sin(k*3.14159);
 vec3 r=fract(vec3(15.23,76.1,135.1)*ca.w)-.5;
 v.xyz+=r*cloud*18.;
 if(a.w<0.){v.w=-v.w;v.y+=sin(time*.85+ca.w*30.)*1.5;v.x+=cos(time*.7+ca.w*20.)*.65;}
 else {
   v.y*=1.+wave*.16*sin(v.x*.56+time*4.);
   v.w*=1.-.47*cloud;
   // Release the upper voxels first. Stable offsets let scrolling back rebuild the same shape.
   float delay=.28*clamp(.5-v.y/34.,0.,1.)+ca.w*.33;
   float drift=smoothstep(delay,delay+.37,scatter);
   v.xyz+=drift*(r*vec3(32.,28.,30.)+vec3(v.x*.5,-5.,0.));
   v.w*=1.-.78*drift;
 }
 vec3 center=(modelMatrix*vec4(v.xyz,1.)).xyz;
 float lift=1.-smoothstep(0.,5.5,length(center.xy-pointer));
 center.y+=lift*.9;center.z+=lift*1.6;
 vec3 pos=center+mat3(modelMatrix)*position*v.w;
 n=mat3(modelMatrix)*normal;
 local=position;
 colour=mix(ca.xyz,cb.xyz,k)*(1.+lift*.22);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,fragmentShader:`
 varying vec3 colour,local,n;
 void main(){
 vec3 N=normalize(n);
 vec3 light=vec3(.84,.68,.58)+max(N.y,0.)*vec3(.17,.74,.81)+max(N.z,0.)*vec3(.19,.34,.31);
 light-=max(-N.x,0.)*vec3(.19,.17,.06);
 vec3 rgb=colour*light;
 rgb+=max(N.y,0.)*vec3(.09,.09,.075);
 vec3 p=abs(local);
 float edge=max(min(p.x,p.y),max(min(p.y,p.z),min(p.x,p.z)));
 rgb*=1.-smoothstep(.45,.505,edge)*.11;
 if(colour.b>.98)rgb=colour*1.1;
 gl_FragColor=vec4(sRGBTransferEOTF(vec4(rgb,1.)).rgb,1.);
 #include <colorspace_fragment>
 }`}),C=new o.ZLX(k,F,g);C.frustumCulled=!1;for(let e=0;e<g;e++)C.setMatrixAt(e,M);d.add(C);let R=Array.from({length:80},(e,t)=>{let a=m()*Math.PI*2,r=17+11*m();return[Math.cos(a)*r,Math.sin(a)*r*.76,35*m()-18,[0xff7926,4087945,0xff8731,2440807][t%4]]}),Y=Array.from({length:g},m);function S(e){let t=u[e];for(let e=0;e<g;e++){let a=e>=v,[r,o,n,i]=a?R[e-v]:t.points[e%t.points.length],l=a?1:1+(Y[e]-.5)*.13,s=a?-(.12+Y[e]**3*1.13):e<t.points.length?.993*t.size:0;P.setXYZW(e,r,o,n,s),E.setXYZW(e,(i>>16)*l/255,(i>>8&255)*l/255,(255&i)*l/255,Y[e])}P.needsUpdate=E.needsUpdate=!0}function I(){z.copyArray(P.array),_.copyArray(E.array),z.needsUpdate=_.needsUpdate=!0}S(0),I();for(let e=0;e<v;e++)z.setXYZW(e,55*m()-27,38*m()-19,35*m()-17,.1);let N={angle:-.52,tilt:.24,scroll:0},X=i.u.create({trigger:e,start:"top 126px",end:"bottom 90px",onUpdate:e=>{N.scroll=e.progress}});N.scroll=X.progress;let U=new o.I9Y;function O(t){let a=e.getBoundingClientRect();U.set((t.clientX-a.left)/a.width-.5,.5-(t.clientY-a.top)/a.height),A.pointer.value.set(U.x*h.right*2,U.y*h.top*2)}function Z(){A.pointer.value.set(90,90),U.set(0,0)}e.addEventListener("pointermove",O),e.addEventListener("pointerleave",Z);let L=!0,W=new ResizeObserver(()=>{let t=e.clientWidth,a=e.clientHeight;if(!t||!a)return;L=!0;let r=Math.max(21.5,25*a/t);h.top=r,h.bottom=-r,h.right=r*t/a,h.left=-h.right,h.updateProjectionMatrix(),c.setSize(t,a,!1),w?.setSize(t,a)});W.observe(e);let B=!0,T=!1,j=0,q=0,J=0,G=!0,H=0,K=new IntersectionObserver(e=>{B=e[0].isIntersecting,j=0});K.observe(e);let V=n.os.timeline({paused:!0});function D(e,t=!1){t||(I(),S(e)),V.clear().fromTo(A.progress,{value:0},{value:1,duration:t?.95:1.22,ease:"power1.inOut"},0).to(N,{angle:[-.52,-.59,-.23,-.32,-.29][e],tilt:e<2?.24:.13,duration:1.2,ease:"sine.inOut"},0).to(A.wave,{value:+(3===e),duration:1},0).restart().pause()}D(0,!0);let Q=new o.I9Y,$=new o.YJl,ee=Array.from({length:3},(e,t)=>{let a=new o.eaF(new o.Ufg(1===t?.37:.49),new o.V9B({color:[0xff8628,7588607,0xffbb68][t]}));return $.add(a),a});d.add($);let et=e=>{if(J=requestAnimationFrame(et),!B||document.hidden||e-j<(a?31:15))return;let r=j?Math.min(.06,(e-j)*.001):.016;if(j=e,!T&&r>(a?.043:.027)?H++:H=Math.max(0,H-1),H>25&&c.getPixelRatio()>1){let e=Math.max(1,c.getPixelRatio()-.3);c.setPixelRatio(e),w?.setPixelRatio(e),H=0}if(T&&1===V.progress()&&!L)return;L=!1,T||(q+=r),V.time(V.time()+r),Q.lerp(U,.08),A.time.value=q,T||(A.scatter.value=N.scroll);let o=Math.sin(A.progress.value*Math.PI);ee.forEach((e,t)=>{let a=q*(.42+.09*t)+2.09*t,r=[-.36,.38,.13][t],n=24*Math.cos(a),i=7*Math.sin(a);e.position.set(n*Math.cos(r)-i*Math.sin(r),n*Math.sin(r)+i*Math.cos(r),24*Math.sin(a)),e.rotation.set(2*a,4*a,a),e.scale.setScalar(1+o)}),C.rotation.set(N.tilt+.23*Q.y,N.angle+.33*o+.4*Q.x+.07*Math.sin(.62*q)+.8*A.scatter.value,.038+.028*Math.sin(.85*q),"XYZ"),C.position.y=.47*Math.sin(1.35*q)-.6,C.scale.setScalar(1-.19*A.scatter.value),w?w.render():c.render(d,h),G&&(G=!1,t())};return J=requestAnimationFrame(et),{transition:D,pause(e){T=e},dispose(){cancelAnimationFrame(J),K.disconnect(),W.disconnect(),X.kill(),V.kill(),e.removeEventListener("pointermove",O),e.removeEventListener("pointerleave",Z),ee.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),k.dispose(),C.dispose(),F.dispose(),w?.passes.forEach(e=>e.dispose()),w?.dispose(),c.dispose()}}}}}]);
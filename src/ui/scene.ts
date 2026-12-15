import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { shapes, type Cell } from './shapes'

export function mount(canvas: HTMLCanvasElement, ready: () => void) {
  gsap.registerPlugin(ScrollTrigger)
  const mobile = matchMedia('(max-width: 760px)').matches
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(mobile ? 1.4 : 2, devicePixelRatio))
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-29, 29, 22, -22, 0.1, 200)
  camera.position.z = 82
  const composer =
    !mobile && renderer.extensions.has('EXT_color_buffer_float')
      ? new EffectComposer(renderer)
      : null
  const bloom = composer
    ? new UnrealBloomPass(new THREE.Vector2(500, 400), 0.115, 0.12, 0.84)
    : null
  if (composer && bloom) {
    composer.addPass(new RenderPass(scene, camera))
    composer.addPass(bloom)
    const output = new OutputPass()
    // Convert faint bloom to a bounded, feathered premultiplied glow.
    output.material.fragmentShader = output.material.fragmentShader.replace(
      '// tone mapping',
      `
 if(gl_FragColor.a<.99){
 float shade=smoothstep(.0003,.025,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));
 gl_FragColor.rgb*=shade;
 gl_FragColor.a*=shade;
 }`,
    )
    composer.addPass(output)
  }
  let seed = 31
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const forms = shapes()
  const total = Math.max(...forms.map((f) => f.points.length))
  const count = total + 80
  const matrices = new THREE.Matrix4()
  const attrs = Array.from(
    { length: 4 },
    () => new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4),
  )
  const [a, b, ca, cb] = attrs
  const geo = new THREE.BoxGeometry()
  attrs.forEach((attr, i) => geo.setAttribute(['a', 'b', 'ca', 'cb'][i], attr))
  const uniforms = {
    progress: { value: 1 },
    time: { value: 0 },
    pointer: { value: new THREE.Vector2(90, 90) },
    wave: { value: 0 },
    scatter: { value: 0 },
  }
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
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
 }`,
    fragmentShader: `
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
 }`,
  })
  const mesh = new THREE.InstancedMesh(geo, mat, count)
  mesh.frustumCulled = false
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, matrices)
  scene.add(mesh)
  const motes: Cell[] = Array.from({ length: 80 }, (_, i) => {
    const angle = rand() * Math.PI * 2,
      r = 17 + rand() * 11
    return [
      Math.cos(angle) * r,
      Math.sin(angle) * r * 0.76,
      rand() * 35 - 18,
      [0xff7926, 0x3e6089, 0xff8731, 0x253e67][i % 4],
    ]
  })
  const offsets = Array.from({ length: count }, rand)
  function write(index: number) {
    const form = forms[index]
    for (let i = 0; i < count; i++) {
      const mote = i >= total
      const [x, y, z, c] = mote
        ? motes[i - total]
        : form.points[i % form.points.length]
      const variation = mote ? 1 : 1 + (offsets[i] - 0.5) * 0.13
      const size = mote
        ? -(0.12 + offsets[i] ** 3 * 1.13)
        : i < form.points.length
          ? form.size * 0.993
          : 0
      b.setXYZW(i, x, y, z, size)
      cb.setXYZW(
        i,
        ((c >> 16) * variation) / 255,
        (((c >> 8) & 255) * variation) / 255,
        ((c & 255) * variation) / 255,
        offsets[i],
      )
    }
    b.needsUpdate = cb.needsUpdate = true
  }
  write(0)
  function sync() {
    a.copyArray(b.array)
    ca.copyArray(cb.array)
    a.needsUpdate = ca.needsUpdate = true
  }
  sync()
  for (let i = 0; i < total; i++)
    a.setXYZW(i, rand() * 55 - 27, rand() * 38 - 19, rand() * 35 - 17, 0.1)
  const state = { angle: -0.52, tilt: 0.24, scroll: 0 }
  const trigger = ScrollTrigger.create({
    trigger: canvas,
    start: 'top 126px',
    end: 'bottom 90px',
    onUpdate: (self) => {
      state.scroll = self.progress
    },
  })
  state.scroll = trigger.progress
  const aim = new THREE.Vector2()
  function pointer(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    aim.set(
      (e.clientX - rect.left) / rect.width - 0.5,
      0.5 - (e.clientY - rect.top) / rect.height,
    )
    uniforms.pointer.value.set(aim.x * camera.right * 2, aim.y * camera.top * 2)
  }
  function reset() {
    uniforms.pointer.value.set(90, 90)
    aim.set(0, 0)
  }
  canvas.addEventListener('pointermove', pointer)
  canvas.addEventListener('pointerleave', reset)
  let dirty = true
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    dirty = true
    const half = Math.max(21.5, (25 * h) / w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * w) / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    composer?.setSize(w, h)
  })
  resize.observe(canvas)
  let active = true,
    paused = false,
    last = 0,
    elapsed = 0,
    frame = 0,
    first = true
  let slowFrames = 0
  const observer = new IntersectionObserver((entries) => {
    active = entries[0].isIntersecting
    last = 0
  })
  observer.observe(canvas)
  const tween = gsap.timeline({ paused: true })
  function transition(index: number, init = false) {
    if (!init) {
      sync()
      write(index)
    }
    tween
      .clear()
      .fromTo(
        uniforms.progress,
        { value: 0 },
        { value: 1, duration: init ? 0.95 : 1.22, ease: 'power1.inOut' },
        0,
      )
      .to(
        state,
        {
          angle: [-0.52, -0.59, -0.23, -0.32, -0.29][index],
          tilt: index < 2 ? 0.24 : 0.13,
          duration: 1.2,
          ease: 'sine.inOut',
        },
        0,
      )
      .to(uniforms.wave, { value: index === 3 ? 1 : 0, duration: 1 }, 0)
      .restart()
      .pause()
  }
  transition(0, true)
  const look = new THREE.Vector2()
  const sparkle = new THREE.Group()
  const glints = Array.from({ length: 3 }, (_, i) => {
    const l = new THREE.Mesh(
      new THREE.OctahedronGeometry(i === 1 ? 0.37 : 0.49),
      new THREE.MeshBasicMaterial({ color: [0xff8628, 0x73caff, 0xffbb68][i] }),
    )
    sparkle.add(l)
    return l
  })
  scene.add(sparkle)
  const animate = (now: number) => {
    frame = requestAnimationFrame(animate)
    if (!active || document.hidden || now - last < (mobile ? 31 : 15)) return
    const dt = last ? Math.min(0.06, (now - last) * 0.001) : 0.016
    last = now
    if (!paused && dt > (mobile ? 0.043 : 0.027)) slowFrames++
    else slowFrames = Math.max(0, slowFrames - 1)
    if (slowFrames > 25 && renderer.getPixelRatio() > 1) {
      const density = Math.max(1, renderer.getPixelRatio() - 0.3)
      renderer.setPixelRatio(density)
      composer?.setPixelRatio(density)
      slowFrames = 0
    }
    if (paused && tween.progress() === 1 && !dirty) return
    dirty = false
    if (!paused) elapsed += dt
    tween.time(tween.time() + dt)
    look.lerp(aim, 0.08)
    uniforms.time.value = elapsed
    if (!paused) uniforms.scatter.value = state.scroll
    const burst = Math.sin(uniforms.progress.value * Math.PI)
    glints.forEach((g, i) => {
      const phase = elapsed * (0.42 + 0.09 * i) + i * 2.09
      const angle = [-0.36, 0.38, 0.13][i]
      const x = Math.cos(phase) * 24,
        y = Math.sin(phase) * 7
      g.position.set(
        x * Math.cos(angle) - y * Math.sin(angle),
        x * Math.sin(angle) + y * Math.cos(angle),
        Math.sin(phase) * 24,
      )
      g.rotation.set(phase * 2, phase * 4, phase)
      g.scale.setScalar(1 + burst)
    })
    mesh.rotation.set(
      state.tilt + look.y * 0.23,
      state.angle +
        burst * 0.33 +
        look.x * 0.4 +
        Math.sin(elapsed * 0.62) * 0.07 +
        uniforms.scatter.value * 0.8,
      0.038 + Math.sin(elapsed * 0.85) * 0.028,
      'XYZ',
    )
    mesh.position.y = Math.sin(elapsed * 1.35) * 0.47 - 0.6
    mesh.scale.setScalar(1 - uniforms.scatter.value * 0.19)
    if (composer) composer.render()
    else renderer.render(scene, camera)
    if (first) {
      first = false
      ready()
    }
  }
  frame = requestAnimationFrame(animate)
  return {
    transition,
    pause(value: boolean) {
      paused = value
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      trigger.kill()
      tween.kill()
      canvas.removeEventListener('pointermove', pointer)
      canvas.removeEventListener('pointerleave', reset)
      glints.forEach((g) => {
        g.geometry.dispose()
        g.material.dispose()
      })
      geo.dispose()
      mesh.dispose()
      mat.dispose()
      composer?.passes.forEach((p) => p.dispose())
      composer?.dispose()
      renderer.dispose()
    },
  }
}

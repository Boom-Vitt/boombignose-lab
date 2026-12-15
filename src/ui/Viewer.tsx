'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
export default function Viewer({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [message, set] = useState('กำลังโหลดโมเดล…')
  useEffect(() => {
    const canvas = ref.current!
    if (!canvas.getContext('webgl2', { antialias: true, alpha: true })) {
      set('เบราว์เซอร์นี้ไม่รองรับ WebGL 2')
      return
    }
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 100)
    const scene = new THREE.Scene()
    const sun = new THREE.DirectionalLight(0xffeeee, 2.6)
    sun.position.set(3, 6, 4)
    scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x788aac, 2.2))
    const controls = new OrbitControls(camera, canvas)
    controls.minDistance = 0.5
    controls.maxDistance = 9
    const render = () => renderer.render(scene, camera)
    const resize = new ResizeObserver(() => {
      if (!canvas.clientHeight) return
      camera.aspect = canvas.clientWidth / canvas.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
      render()
    })
    resize.observe(canvas)
    controls.addEventListener('change', render)
    let live = true
    const manager = new THREE.LoadingManager().setURLModifier((url) => {
      if (url === src || url.startsWith('blob:') || url.startsWith('data:'))
        return url
      throw new Error('Only self-contained GLB or GLTF files are supported')
    })
    function dispose(root: THREE.Object3D) {
      root.traverse((item) => {
        if (item instanceof THREE.Mesh) {
          item.geometry.dispose()
          for (const mat of [item.material].flat()) {
            for (const key of Object.values(mat))
              if (key instanceof THREE.Texture) key.dispose()
            mat.dispose()
          }
        }
      })
    }
    new GLTFLoader(manager)
      .loadAsync(src)
      .then(({ scene: model }) => {
        if (!live) {
          dispose(model)
          return
        }
        const box = new THREE.Box3().setFromObject(model)
        const group = new THREE.Group()
        group.position.copy(box.getCenter(new THREE.Vector3())).negate()
        group.add(model)
        const pivot = new THREE.Group()
        pivot.add(group)
        pivot.scale.setScalar(
          2 / Math.max(box.getSize(new THREE.Vector3()).length(), 0.001),
        )
        scene.add(pivot)
        camera.position.set(1.8, 1.1, 2.7)
        controls.update()
        render()
        set('')
      })
      .catch(() => {
        if (live) set('เปิดโมเดลไม่ได้ โปรดใช้ GLB หรือ GLTF ที่ฝังไฟล์ครบ')
      })
    return () => {
      live = false
      resize.disconnect()
      controls.dispose()
      dispose(scene)
      renderer.dispose()
    }
  }, [src])
  return (
    <div className="viewer">
      <canvas ref={ref} aria-label="3D preview" />
      <small>{message || 'ลากเพื่อหมุน · เลื่อนเพื่อซูม'}</small>
    </div>
  )
}

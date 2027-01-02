import * as THREE from "three"
import { type GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"
import { isReducedMotion } from "./helpers"
import type { DeckStage3d } from "./types"

const MODEL_BASE = "/pocket/models/"
const BURN_WIDTH = 420
const BURN_HEIGHT = 300
const BURN_SPEED = 1.25

interface BurnRig {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  accentLight: THREE.PointLight
  mixer: THREE.AnimationMixer
  action: THREE.AnimationAction | null
  faceMaterials: THREE.MeshStandardMaterial[]
  duration: number
}

const applyNearestFiltering = (root: THREE.Object3D): void => {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    const materials = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const mat of materials) {
      if (!mat) continue
      const std = mat as THREE.MeshStandardMaterial
      for (const tex of [std.map, std.emissiveMap]) {
        if (!tex) continue
        tex.magFilter = THREE.NearestFilter
        tex.minFilter = THREE.NearestFilter
        tex.generateMipmaps = false
        tex.needsUpdate = true
      }
    }
  })
}

const createViewport = (width: number, height: number, fov: number, accentColor?: number) => {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "high-performance"
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setSize(width, height)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block;pointer-events:none;"

  const scene = new THREE.Scene()
  scene.add(new THREE.AmbientLight(0xd9d2ff, 1.4))
  const key = new THREE.DirectionalLight(0xfff1c9, 1.85)
  key.position.set(2.2, 4.0, 2.8)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0x8fd3ff, 0.95)
  rim.position.set(-2.8, 2.2, -2.0)
  scene.add(rim)

  let accentLight: THREE.PointLight | null = null
  if (accentColor !== undefined) {
    accentLight = new THREE.PointLight(accentColor, 2.4, 5)
    accentLight.position.set(0, 0.45, 0.35)
    scene.add(accentLight)
  }

  const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 30)
  return { renderer, scene, camera, accentLight }
}

const frameObject = (
  camera: THREE.PerspectiveCamera,
  root: THREE.Object3D,
  elevationDeg: number,
  fill = 0.72
): void => {
  const box = new THREE.Box3().setFromObject(root)
  root.position.sub(box.getCenter(new THREE.Vector3()))
  const radius = Math.max(box.getBoundingSphere(new THREE.Sphere()).radius, 0.35)
  const vFov = THREE.MathUtils.degToRad(camera.fov)
  const minFov = Math.min(vFov, 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect))
  const dist = radius / (Math.sin(minFov / 2) * fill)
  const elev = THREE.MathUtils.degToRad(elevationDeg)
  camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist)
  camera.lookAt(0, 0, 0)
}

export const createDeckStage3d = (signal?: AbortSignal): DeckStage3d => {
  const loader = new GLTFLoader()
  const texLoader = new THREE.TextureLoader()
  const modelCache = new Map<string, Promise<GLTF>>()
  const texCache = new Map<string, Promise<THREE.Texture>>()
  const loadedTextures: THREE.Texture[] = []

  let boxCleanup: (() => void) | null = null
  let burnRigPromise: Promise<BurnRig> | null = null
  let burnRigInstance: BurnRig | null = null
  let burnPlayToken = 0
  let burnStop: (() => void) | null = null

  const loadModel = (file: string): Promise<GLTF> => {
    const existing = modelCache.get(file)
    if (existing) return existing
    const promise = loader.loadAsync(MODEL_BASE + file)
    modelCache.set(file, promise)
    return promise
  }

  const loadCardTexture = (url: string): Promise<THREE.Texture> => {
    const cached = texCache.get(url)
    if (cached) return cached
    const promise = texLoader.loadAsync(url).then((tex) => {
      tex.flipY = false
      tex.colorSpace = THREE.SRGBColorSpace
      tex.magFilter = THREE.NearestFilter
      tex.minFilter = THREE.NearestFilter
      tex.generateMipmaps = false
      tex.needsUpdate = true
      loadedTextures.push(tex)
      return tex
    })
    texCache.set(url, promise)
    return promise
  }

  const ensureBurnRig = (): Promise<BurnRig> => {
    if (burnRigPromise) return burnRigPromise
    burnRigPromise = loadModel("card-burn.glb").then((gltf) => {
      const { renderer, scene, camera, accentLight } = createViewport(
        BURN_WIDTH,
        BURN_HEIGHT,
        30,
        0xff8c2b
      )
      const root = gltf.scene
      applyNearestFiltering(root)

      const faceMaterials: THREE.MeshStandardMaterial[] = []
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        for (const m of mats) {
          if (m?.name === "face") faceMaterials.push(m as THREE.MeshStandardMaterial)
        }
      })

      scene.add(root)
      const mixer = new THREE.AnimationMixer(root)
      const clip = gltf.animations[0] || null
      let action: THREE.AnimationAction | null = null
      if (clip) {
        action = mixer.clipAction(clip)
        action.setLoop(THREE.LoopOnce, 1)
        action.clampWhenFinished = true
        action.play()
        mixer.update(0)
      }

      frameObject(camera, root, 62, 0.72)
      renderer.compile(scene, camera)

      const rig: BurnRig = {
        renderer,
        scene,
        camera,
        accentLight: accentLight!,
        mixer,
        action,
        faceMaterials,
        duration: clip ? clip.duration / BURN_SPEED : 0.9
      }
      burnRigInstance = rig
      return rig
    })
    return burnRigPromise
  }

  if (!isReducedMotion() && !signal?.aborted) {
    void ensureBurnRig().catch(() => {
      burnRigPromise = null
    })
  }

  const unmountBox = () => {
    boxCleanup?.()
    boxCleanup = null
  }

  const mountBox = (container: HTMLElement) => {
    unmountBox()
    if (isReducedMotion() || signal?.aborted) return

    let active = true
    let frameId = 0
    const { renderer, scene, camera } = createViewport(
      container.clientWidth || 240,
      container.clientHeight || 180,
      28
    )
    container.replaceChildren(renderer.domElement)

    let mixer: THREE.AnimationMixer | null = null
    let root: THREE.Object3D | null = null
    let elapsed = 0
    let lastTime = 0
    let targetRotY = -0.22
    let targetRotX = 0.06

    const onPointer = (e: PointerEvent) => {
      targetRotY = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.7 - 0.15
      targetRotX = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.35 + 0.05
    }
    window.addEventListener("pointermove", onPointer, { passive: true })

    void loadModel("box-animated.glb")
      .then((gltf) => {
        if (!active || signal?.aborted) return
        root = gltf.scene
        applyNearestFiltering(root)
        scene.add(root)
        frameObject(camera, root, 28, 0.72)
        const baseY = root.position.y

        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(root)
          const clip =
            gltf.animations.find((a) => a.name.toLowerCase().includes("open")) || gltf.animations[0]
          if (clip) {
            const action = mixer.clipAction(clip)
            action.setLoop(THREE.LoopOnce, 1)
            action.clampWhenFinished = true
            action.play()
          }
        }

        const tick = (now: number) => {
          if (!active) return
          const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0
          lastTime = now
          elapsed += dt
          mixer?.update(dt)
          if (root) {
            root.rotation.y +=
              (targetRotY + Math.sin(elapsed * 0.8) * 0.12 - root.rotation.y) * 0.08
            root.rotation.x += (targetRotX - root.rotation.x) * 0.08
            root.position.y = baseY + Math.sin(elapsed * 1.6) * 0.03
          }
          renderer.render(scene, camera)
          frameId = requestAnimationFrame(tick)
        }
        frameId = requestAnimationFrame(tick)
      })
      .catch(() => {})

    boxCleanup = () => {
      active = false
      cancelAnimationFrame(frameId)
      window.removeEventListener("pointermove", onPointer)
      mixer?.stopAllAction()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }

  const playBurn = (
    host: ShadowRoot | HTMLElement,
    cardSpriteUrl?: string,
    lightColor = 0xff8c2b
  ) => {
    if (isReducedMotion() || signal?.aborted) return
    burnStop?.()
    burnStop = null
    const token = ++burnPlayToken

    const texPromise = cardSpriteUrl
      ? loadCardTexture(cardSpriteUrl).catch(() => null)
      : Promise.resolve(null)

    void Promise.all([ensureBurnRig(), texPromise])
      .then(([rig, faceTex]) => {
        if (token !== burnPlayToken || signal?.aborted) return

        if (faceTex) {
          for (const mat of rig.faceMaterials) {
            mat.map = faceTex
            mat.needsUpdate = true
          }
        }
        rig.accentLight.color.setHex(lightColor)
        rig.accentLight.intensity = 2.4

        if (rig.action) {
          rig.action.reset()
          rig.action.setEffectiveTimeScale(BURN_SPEED)
          rig.action.play()
          rig.mixer.update(0)
        }

        const overlay = document.createElement("div")
        overlay.style.cssText =
          "position:fixed;inset:0;z-index:260;pointer-events:none;display:grid;place-items:center;opacity:0;transition:opacity 120ms ease;will-change:opacity;"
        const canvasHost = document.createElement("div")
        canvasHost.style.cssText =
          "width:min(460px,90vw);height:min(320px,50vh);transform:translateY(-36px);"
        canvasHost.append(rig.renderer.domElement)
        overlay.append(canvasHost)
        host.append(overlay)

        rig.renderer.render(rig.scene, rig.camera)

        let active = true
        let frameId = 0
        let elapsed = 0
        let lastTime = 0
        let fading = false

        const stop = () => {
          if (!active) return
          active = false
          cancelAnimationFrame(frameId)
          overlay.remove()
          if (burnStop === stop) burnStop = null
        }
        burnStop = stop

        const tick = (now: number) => {
          if (!active) return
          if (!lastTime) {
            overlay.style.opacity = "1"
            lastTime = now
            frameId = requestAnimationFrame(tick)
            return
          }
          const dt = Math.min((now - lastTime) / 1000, 0.05)
          lastTime = now
          elapsed += dt
          rig.mixer.update(dt)
          rig.accentLight.intensity = 2.2 + Math.sin(elapsed * 22) * 0.5
          rig.renderer.render(rig.scene, rig.camera)

          if (!fading && elapsed >= Math.max(0.28, rig.duration - 0.14)) {
            fading = true
            overlay.style.opacity = "0"
          }
          if (elapsed >= rig.duration + 0.06) {
            stop()
            return
          }
          frameId = requestAnimationFrame(tick)
        }
        frameId = requestAnimationFrame(tick)
      })
      .catch(() => {})
  }

  const dispose = () => {
    burnPlayToken++
    unmountBox()
    burnStop?.()
    burnStop = null
    if (burnRigInstance) {
      burnRigInstance.mixer.stopAllAction()
      burnRigInstance.renderer.dispose()
      burnRigInstance = null
    }
    burnRigPromise = null
    for (const tex of loadedTextures) tex.dispose()
    loadedTextures.length = 0
    texCache.clear()
    modelCache.clear()
  }

  signal?.addEventListener("abort", dispose)

  return { mountBox, unmountBox, playBurn, dispose }
}

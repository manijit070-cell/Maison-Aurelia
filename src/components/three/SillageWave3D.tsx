import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { AtelierThemeId } from '../../types/perfume'

const THEME_PALETTES: Record<
  AtelierThemeId,
  { bg: string; crest: string; specular: string; rim: string; alphaDim: number }
> = {
  nocturne: {
    bg: '#070608',
    crest: '#18141c',
    specular: '#f0d8b2',
    rim: '#d4af7a',
    alphaDim: 0.42,
  },
  ivory: {
    bg: '#faf6f0',
    crest: '#eee4d6',
    specular: '#ffffff',
    rim: '#c58f68',
    alphaDim: 0.35,
  },
  emerald: {
    bg: '#06120e',
    crest: '#102820',
    specular: '#f5dc9f',
    rim: '#d89f3c',
    alphaDim: 0.42,
  },
}

const silkVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vElevation;
  varying vec2 vUv;

  float silkHeight(vec2 p, float t, float scroll, vec2 pointer) {
    float waveA = sin(p.x * 0.42 + t * 0.38 + scroll * 1.9) * cos(p.y * 0.36 - t * 0.28) * 0.88;
    float waveB = sin((p.x * 0.62 - p.y * 0.48) + t * 0.31) * 0.42;
    float mist = cos(length(p * 0.38 - vec2(scroll * 0.55, 0.0)) - t * 0.52) * 0.34;

    vec2 pointerWorld = vec2(pointer.x * 5.0, pointer.y * 3.2);
    float dist = length(p - pointerWorld);
    float sillageRipple = exp(-dist * 0.3) * 0.45 * (0.65 + 0.35 * sin(dist * 1.2 - t * 1.8));

    return waveA + waveB + mist + sillageRipple;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float eps = 0.085;
    float h = silkHeight(pos.xy, uTime, uScroll, uPointer);
    float hx = silkHeight(pos.xy + vec2(eps, 0.0), uTime, uScroll, uPointer);
    float hy = silkHeight(pos.xy + vec2(0.0, eps), uTime, uScroll, uPointer);

    pos.z += h;
    vec3 tangentX = normalize(vec3(eps, 0.0, hx - h));
    vec3 tangentY = normalize(vec3(0.0, eps, hy - h));
    vec3 computedNormal = normalize(cross(tangentX, tangentY));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * computedNormal);
    vViewPos = -mvPosition.xyz;
    vElevation = h;

    gl_Position = projectionMatrix * mvPosition;
  }
`

const silkFragmentShader = /* glsl */ `
  uniform float uScroll;
  uniform vec3 uBg;
  uniform vec3 uCrest;
  uniform vec3 uSpecular;
  uniform vec3 uRim;
  uniform float uDim;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vElevation;
  varying vec2 vUv;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPos);

    vec3 keyDir = normalize(vec3(0.32, 0.74, 0.58));
    vec3 rimDir = normalize(vec3(-0.62, 0.46, -0.45));

    float diffuse = max(dot(normal, keyDir), 0.0);
    vec3 halfVec = normalize(keyDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 38.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);
    float rim = max(dot(normal, rimDir), 0.0);

    float ridge = smoothstep(-0.45, 1.18, vElevation);
    vec3 color = mix(uBg, uCrest, diffuse * 0.85 + ridge * 0.42);
    color = mix(color, uSpecular, clamp(spec * 0.44 + fresnel * 0.22, 0.0, 1.0));
    color += uRim * pow(fresnel, 1.7) * rim * 0.28;

    vec2 edge = smoothstep(0.0, 0.22, vUv) * (1.0 - smoothstep(0.78, 1.0, vUv));
    float mask = edge.x * edge.y;
    float scrollDim = 1.0 - smoothstep(0.08, 0.4, uScroll) * uDim;

    gl_FragColor = vec4(mix(uBg, color, mask * scrollDim), 1.0);
  }
`

export function SillageWave3D({
  reducedMotion = false,
  theme = 'nocturne',
}: {
  reducedMotion?: boolean
  theme?: AtelierThemeId
}) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const materialRef = useRef<THREE.ShaderMaterial | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)

  useEffect(() => {
    const palette = THEME_PALETTES[theme]
    if (materialRef.current) {
      materialRef.current.uniforms.uBg.value.set(palette.bg)
      materialRef.current.uniforms.uCrest.value.set(palette.crest)
      materialRef.current.uniforms.uSpecular.value.set(palette.specular)
      materialRef.current.uniforms.uRim.value.set(palette.rim)
      materialRef.current.uniforms.uDim.value = palette.alphaDim
    }
    if (rendererRef.current) {
      rendererRef.current.setClearColor(palette.bg, 1)
    }
  }, [theme])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }
    rendererRef.current = renderer

    const palette = THEME_PALETTES[theme]
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(palette.bg, 1)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60)
    camera.position.set(0, 3.2, 6.4)
    camera.lookAt(0, -0.45, 0)

    const isMobile = window.innerWidth < 768
    const planeGeo = new THREE.PlaneGeometry(24, 18, isMobile ? 110 : 180, isMobile ? 80 : 140)
    const planeMat = new THREE.ShaderMaterial({
      vertexShader: silkVertexShader,
      fragmentShader: silkFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uBg: { value: new THREE.Color(palette.bg) },
        uCrest: { value: new THREE.Color(palette.crest) },
        uSpecular: { value: new THREE.Color(palette.specular) },
        uRim: { value: new THREE.Color(palette.rim) },
        uDim: { value: palette.alphaDim },
      },
    })
    materialRef.current = planeMat

    const waveMesh = new THREE.Mesh(planeGeo, planeMat)
    waveMesh.rotation.x = -Math.PI * 0.42
    waveMesh.position.set(0, -1.25, -0.6)
    scene.add(waveMesh)

    const pointerTarget = new THREE.Vector2(0, 0)
    const pointerSmooth = new THREE.Vector2(0, 0)
    let scrollTarget = 0
    let scrollSmooth = 0
    let rafId: number | null = null
    let elapsed = 0
    let lastNow = performance.now()

    const updateScroll = () => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      scrollTarget = Math.min(Math.max(window.scrollY / maxScroll, 0), 1)
    }

    const handlePointerMove = (event: PointerEvent) => {
      pointerTarget.x = (event.clientX / window.innerWidth) * 2 - 1
      pointerTarget.y = -((event.clientY / window.innerHeight) * 2 - 1)
    }

    const handleResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2)
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(nextDpr)
      renderer.setSize(window.innerWidth, window.innerHeight)
      updateScroll()
    }

    const renderFrame = (now: number) => {
      const delta = Math.min((now - lastNow) / 1000, 0.05)
      lastNow = now

      if (!reducedMotion) {
        elapsed += delta
      }

      pointerSmooth.lerp(pointerTarget, 0.05)
      scrollSmooth += (scrollTarget - scrollSmooth) * 0.07

      planeMat.uniforms.uTime.value = elapsed
      planeMat.uniforms.uScroll.value = scrollSmooth
      planeMat.uniforms.uPointer.value.copy(pointerSmooth)

      camera.position.x += (pointerSmooth.x * 0.34 - camera.position.x) * 0.04
      camera.position.y += (3.2 - scrollSmooth * 0.78 + pointerSmooth.y * 0.16 - camera.position.y) * 0.04
      camera.position.z += (6.4 - scrollSmooth * 0.88 - camera.position.z) * 0.04
      camera.lookAt(0, -0.45 - scrollSmooth * 0.22, 0)

      renderer.render(scene, camera)

      if (!reducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(renderFrame)
      }
    }

    const handleVisibility = () => {
      if (!document.hidden && !reducedMotion && rafId === null) {
        lastNow = performance.now()
        rafId = window.requestAnimationFrame(renderFrame)
      } else if (document.hidden && rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    updateScroll()
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('scroll', updateScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)

    renderFrame(performance.now())

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('scroll', updateScroll)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibility)

      materialRef.current = null
      rendererRef.current = null
      planeGeo.dispose()
      planeMat.dispose()
      renderer.dispose()

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
    // Only recreate WebGL context on reducedMotion change; theme palette updates via uniforms
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    />
  )
}

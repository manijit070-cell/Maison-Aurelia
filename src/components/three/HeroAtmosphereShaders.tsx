import { Component, type ReactNode } from 'react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { GodRays, SmokeRing } from '@paper-design/shaders-react'

class ShaderErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

/**
 * Live Apache-2.0 Paper Shaders atmosphere layer layered under/over the studio flacon:
 * - Stage 2 (0.32 -> 0.74): Volumetric diagonal GodRays synced to sunbeam tilt.
 * - Stage 3 (0.64 -> 1.00): Swirling golden amber SmokeRing mist around the bottle.
 */
export function HeroAtmosphereShaders({
  smoothProgress,
  activeBeat,
  isCinematic,
  reducedMotion,
}: {
  smoothProgress: MotionValue<number>
  activeBeat: 0 | 1 | 2
  isCinematic: boolean
  reducedMotion: boolean
}) {
  const raysOpacity = useTransform(smoothProgress, [0.26, 0.44, 0.66, 0.8], [0, 0.55, 0.55, 0])
  const smokeOpacity = useTransform(smoothProgress, [0.58, 0.78, 1], [0, 0.48, 0.52])

  if (reducedMotion) {
    return null
  }

  return (
    <ShaderErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[11] overflow-hidden mix-blend-screen"
      >
        {/* Beat 2: Diagonal Volumetric Sunbeams */}
        <motion.div
          style={isCinematic ? { opacity: raysOpacity } : { opacity: activeBeat === 1 ? 0.52 : 0 }}
          className="absolute inset-0"
        >
          <GodRays
            colorBack="#00000000"
            colorBloom="#d4af7a"
            colors={['#e8cda045', '#d4af7a30', '#fff4dc28', '#b8864b22']}
            offsetX={-0.68}
            offsetY={-0.72}
            density={0.34}
            spotty={0.28}
            midSize={0.24}
            midIntensity={0.46}
            intensity={0.68}
            bloom={0.42}
            speed={0.42}
            scale={1.08}
            style={{ width: '100%', height: '100%' }}
          />
        </motion.div>

        {/* Beat 3: Swirling Amber Silk Smoke Around Finale Bottle */}
        <motion.div
          style={isCinematic ? { opacity: smokeOpacity } : { opacity: activeBeat === 2 ? 0.48 : 0 }}
          className="absolute inset-0"
        >
          <SmokeRing
            colorBack="#00000000"
            colors={['#e8cda0', '#c79752', '#704b20']}
            noiseScale={2.6}
            noiseIterations={6}
            radius={0.34}
            thickness={0.58}
            innerShape={0.78}
            scale={0.95}
            speed={0.38}
            style={{ width: '100%', height: '100%' }}
          />
        </motion.div>
      </div>
    </ShaderErrorBoundary>
  )
}

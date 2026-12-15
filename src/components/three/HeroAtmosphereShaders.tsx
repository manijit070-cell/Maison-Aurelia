import { Component, type ReactNode } from 'react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { GodRays } from '@paper-design/shaders-react'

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
 * Real transparent-background VP9 Alpha (.webm, yuva420p) atmospheric video layers
 * + Apache-2.0 Paper Shaders GodRays layered cleanly over the 96-frame hero film:
 * - Floating transparent gold embers loop softly throughout the stage.
 * - Volumetric diagonal GodRays swell during Beat 2 (profile tilt).
 * - Transparent amber incense smoke video blooms around the bottle in Beats 2 & 3.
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
  const raysOpacity = useTransform(smoothProgress, [0.24, 0.44, 0.64, 0.78], [0, 0.44, 0.44, 0])
  const smokeOpacity = useTransform(smoothProgress, [0.35, 0.58, 0.85, 1], [0.08, 0.34, 0.58, 0.64])
  const embersOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.42, 0.52, 0.46])

  if (reducedMotion) {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[11] overflow-hidden"
    >
      {/* Real transparent-background VP9 alpha video: floating champagne gold embers */}
      <motion.div
        style={isCinematic ? { opacity: embersOpacity } : { opacity: 0.45 }}
        className="absolute inset-0 mix-blend-screen"
      >
        <video
          src="/videos/gold-embers-alpha.webm"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        />
      </motion.div>

      {/* Beat 2: Diagonal Volumetric Sunbeams */}
      <ShaderErrorBoundary>
        <motion.div
          style={isCinematic ? { opacity: raysOpacity } : { opacity: activeBeat === 1 ? 0.42 : 0 }}
          className="absolute inset-0 mix-blend-screen"
        >
          <GodRays
            colorBack="#00000000"
            colorBloom="#d4af7a"
            colors={['#e8cda042', '#d4af7a2c', '#fff4dc22', '#b8864b1c']}
            offsetX={-0.68}
            offsetY={-0.72}
            density={0.32}
            spotty={0.28}
            midSize={0.24}
            midIntensity={0.44}
            intensity={0.65}
            bloom={0.4}
            speed={0.42}
            scale={1.08}
            style={{ width: '100%', height: '100%' }}
          />
        </motion.div>
      </ShaderErrorBoundary>

      {/* Real transparent-background VP9 alpha video: billowing champagne-amber smoke */}
      <motion.div
        style={
          isCinematic
            ? { opacity: smokeOpacity }
            : { opacity: activeBeat === 2 ? 0.6 : activeBeat === 1 ? 0.3 : 0.08 }
        }
        className="absolute inset-0 mix-blend-screen"
      >
        <video
          src="/videos/amber-smoke-alpha.webm"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover object-bottom"
        />
      </motion.div>
    </div>
  )
}

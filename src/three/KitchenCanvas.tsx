import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { ACESFilmicToneMapping, MathUtils, PCFShadowMap, PMREMGenerator, SRGBColorSpace, Vector3, type PerspectiveCamera } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useKitchenStore } from '../store/kitchenStore'
import type { LightingPreset } from '../types'
import { TOTAL_W } from '../data/layout'
import { KitchenModel } from './KitchenModel'
import { Room } from './Room'

const shared = {
  position: new Vector3(0.05, 1.46, 5.15),
  target: new Vector3(0.05, 1.34, 0),
  owner: -1,
}

function fittedPosition(
  position: [number, number, number],
  target: [number, number, number],
  aspect: number,
  fov: number,
  fitKitchen: boolean,
): Vector3 {
  const next = new Vector3(...position)
  if (!fitKitchen) return next
  const look = new Vector3(...target)
  const offset = next.clone().sub(look)
  const dist = Math.max(offset.length(), 0.001)
  const halfFov = Math.tan((fov * Math.PI) / 360)
  const safeAspect = Math.max(aspect, 0.32)
  const distForWidth = 4.35 / (2 * halfFov * safeAspect)
  const distForHeight = 3.05 / (2 * halfFov)
  const fitted = Math.min(22, Math.max(dist, distForWidth, distForHeight))
  const result = look.clone().add(offset.multiplyScalar(fitted / dist))
  const limitX = TOTAL_W / 2 + 2.7
  if (Math.abs(result.x) > limitX) {
    result.x = Math.sign(result.x || 1) * limitX
    const dx = result.x - look.x
    const dy = result.y - look.y
    const remain = Math.sqrt(Math.max(0.36, fitted * fitted - dx * dx - dy * dy))
    result.z = look.z + Math.sign(offset.z || 1) * remain
  }
  return result
}

function Lighting({ preset }: { preset: LightingPreset }) {
  if (preset === 'daylight') {
    return (
      <>
        <color attach="background" args={['#d7e2ea']} />
        <hemisphereLight args={['#f4f8ff', '#8d8680', 0.7]} />
        <ambientLight intensity={0.35} color="#f7fbff" />
        <directionalLight
          castShadow
          position={[3.2, 5.2, 3.4]}
          intensity={1.55}
          color="#fff7ee"
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={0.5}
          shadow-camera-far={16}
          shadow-camera-left={-4}
          shadow-camera-right={4}
          shadow-camera-top={4}
          shadow-camera-bottom={-4}
          shadow-bias={-0.0002}
          shadow-normalBias={0.025}
        />
      </>
    )
  }
  if (preset === 'studio') {
    return (
      <>
        <color attach="background" args={['#1b1c1e']} />
        <ambientLight intensity={0.28} color="#ffffff" />
        <directionalLight castShadow position={[2.4, 4.2, 3.2]} intensity={1.35} color="#ffffff" shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0002} shadow-normalBias={0.025} />
        <directionalLight position={[-3, 2.4, 1.5]} intensity={0.45} color="#dfe7ff" />
        <directionalLight position={[0.2, 2.2, -2]} intensity={0.35} color="#fff4e4" />
      </>
    )
  }
  return (
    <>
        <color attach="background" args={['#3c342c']} />
        <hemisphereLight args={['#fff1de', '#4a4038', 0.78]} />
        <ambientLight intensity={0.55} color="#ffe6cc" />
        <directionalLight castShadow position={[2.2, 4.4, 2.8]} intensity={1.2} color="#ffe0c2" shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-bias={-0.0002} shadow-normalBias={0.025} />
        <pointLight position={[-1.4, 2.2, 1.6]} intensity={1.05} color="#ffd0a4" distance={7} />
        <pointLight position={[1.8, 1.8, 1.8]} intensity={1.05} color="#ffe6cc" distance={6} />
    </>
  )
}

function StudioEnvironment() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl)
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = environment
    scene.environmentIntensity = 0.62
    return () => {
      scene.environment = null
      environment.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

function ExplodeDriver() {
  useFrame((_, dt) => {
    const state = useKitchenStore.getState()
    const next = MathUtils.damp(state.explode, state.explodeTarget, 4.5, dt)
    if (Math.abs(next - state.explode) > 0.0004) state.setExplode(next)
  })
  return null
}

function CameraRig({ slotIndex }: { slotIndex: number }) {
  const controls = useRef<OrbitControlsImpl>(null)
  const { camera, size } = useThree()
  const goal = useKitchenStore((s) => s.cameraGoal)
  const animating = useRef(true)
  const goalPos = useRef(new Vector3(...goal.position))
  const goalTarget = useRef(new Vector3(...goal.target))

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const fov = (camera as PerspectiveCamera).fov
    goalPos.current.copy(fittedPosition(goal.position, goal.target, aspect, fov, goal.fitKitchen))
    goalTarget.current.set(...goal.target)
    camera.position.copy(goalPos.current)
    if (controls.current) {
      controls.current.target.copy(goalTarget.current)
      controls.current.update()
    }
    shared.position.copy(goalPos.current)
    shared.target.copy(goalTarget.current)
    animating.current = false
    shared.owner = -1
  }, [goal, camera, size.width, size.height])

  useFrame((_, dt) => {
    const orbit = controls.current
    if (!orbit) return
    if (animating.current) {
      camera.position.lerp(goalPos.current, 1 - Math.exp(-5.5 * dt))
      orbit.target.lerp(goalTarget.current, 1 - Math.exp(-5.5 * dt))
      orbit.update()
      shared.position.copy(camera.position)
      shared.target.copy(orbit.target)
      if (camera.position.distanceTo(goalPos.current) < 0.02 && orbit.target.distanceTo(goalTarget.current) < 0.02) {
        animating.current = false
      }
      return
    }
    if (shared.owner !== slotIndex) {
      camera.position.copy(shared.position)
      orbit.target.copy(shared.target)
      orbit.update()
    }
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={0.7}
      maxDistance={24}
      maxPolarAngle={Math.PI * 0.49}
      onStart={() => {
        shared.owner = slotIndex
        animating.current = false
      }}
      onChange={() => {
        if (shared.owner !== slotIndex || !controls.current) return
        shared.position.copy(camera.position)
        shared.target.copy(controls.current.target)
      }}
    />
  )
}

function Scene({ slotIndex }: { slotIndex: number }) {
  const combo = useKitchenStore((s) => s.slots[slotIndex])
  const lighting = useKitchenStore((s) => s.lighting)
  const roomOn = useKitchenStore((s) => s.roomOn)
  const select = useKitchenStore((s) => s.select)

  return (
    <>
      <StudioEnvironment />
      <Lighting preset={lighting} />
      {roomOn && <Room />}
      <KitchenModel combo={combo} />
      <ContactShadows position={[0, 0.005, 0.4]} opacity={0.38} scale={8} blur={2.4} far={3} />
      <CameraRig slotIndex={slotIndex} />
      <ExplodeDriver />
      <mesh
        position={[0, -0.02, 0]}
        onPointerUp={() => select(null)}
        visible={false}
      >
        <boxGeometry args={[20, 0.01, 20]} />
      </mesh>
    </>
  )
}

export function KitchenCanvas({ slotIndex, label }: { slotIndex: number; label?: string }) {
  return (
    <div className="viewport">
      {label && <div className="viewport-label">{label}</div>}
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0.05, 1.46, 5.15], fov: 36, near: 0.05, far: 80 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, outputColorSpace: SRGBColorSpace }}
        onCreated={({ gl }) => {
          gl.shadowMap.type = PCFShadowMap
          gl.toneMapping = ACESFilmicToneMapping
          gl.outputColorSpace = SRGBColorSpace
        }}
        onPointerMissed={() => useKitchenStore.getState().select(null)}
      >
        <Scene slotIndex={slotIndex} />
      </Canvas>
    </div>
  )
}

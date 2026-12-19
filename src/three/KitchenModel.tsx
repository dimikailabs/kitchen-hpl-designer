import { useEffect, useMemo, useReducer, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { MathUtils, PlaneGeometry, type Group } from 'three'
import { COMPONENTS } from '../data/catalog'
import { BACK_Z, FRONT_Z, LAYOUT, MAIN_X0, TALL, TALL_W, TALL_X0, mainDoorWidth } from '../data/layout'
import { useKitchenStore } from '../store/kitchenStore'
import type { Combination } from '../types'
import { fixtureMaterial, materialFor } from './materials'
import { onTextureReady } from '../lib/textures'

type Vec3 = [number, number, number]

function Part({
  id,
  position,
  explode = [0, 0, 0],
  children,
}: {
  id: string
  position: Vec3
  explode?: Vec3
  children: ReactNode
}) {
  const ref = useRef<Group>(null)
  const select = useKitchenStore((s) => s.select)
  const down = useRef<[number, number] | null>(null)

  useFrame((_, dt) => {
    if (!ref.current) return
    const explodeAmt = useKitchenStore.getState().explode
    ref.current.position.x = MathUtils.damp(ref.current.position.x, position[0] + explode[0] * explodeAmt, 7, dt)
    ref.current.position.y = MathUtils.damp(ref.current.position.y, position[1] + explode[1] * explodeAmt, 7, dt)
    ref.current.position.z = MathUtils.damp(ref.current.position.z, position[2] + explode[2] * explodeAmt, 7, dt)
  })

  return (
    <group
      ref={ref}
      position={position}
      onPointerDown={(event) => {
        down.current = [event.clientX, event.clientY]
      }}
      onPointerUp={(event) => {
        if (!down.current) return
        const dx = event.clientX - down.current[0]
        const dy = event.clientY - down.current[1]
        down.current = null
        if (Math.hypot(dx, dy) > 5) return
        event.stopPropagation()
        select(id)
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      {children}
    </group>
  )
}

function SplashFace({
  width,
  height,
  material,
}: {
  width: number
  height: number
  material: ReturnType<typeof materialFor>
}) {
  const geometry = useMemo(() => {
    const geo = new PlaneGeometry(width, height)
    const uv = geo.attributes.uv
    const pos = geo.attributes.position
    const metersPerRepeat = 0.72
    for (let i = 0; i < uv.count; i += 1) {
      uv.setXY(i, (pos.getX(i) + width / 2) / metersPerRepeat, (pos.getY(i) + height / 2) / metersPerRepeat)
    }
    uv.needsUpdate = true
    return geo
  }, [width, height])

  return (
    <mesh geometry={geometry} material={material} castShadow receiveShadow />
  )
}

function Box({
  size,
  position = [0, 0, 0],
  material,
}: {
  size: Vec3
  position?: Vec3
  material: ReturnType<typeof materialFor>
}) {
  return (
    <mesh position={position} castShadow receiveShadow material={material}>
      <boxGeometry args={size} />
    </mesh>
  )
}

let textureEpoch = 0
const epochListeners = new Set<() => void>()
onTextureReady(() => {
  textureEpoch += 1
  for (const listener of epochListeners) listener()
})

function useTextureEpoch(): number {
  const [epoch, bump] = useReducer((_: number) => textureEpoch, textureEpoch)
  useEffect(() => {
    epochListeners.add(bump)
    return () => {
      epochListeners.delete(bump)
    }
  }, [])
  return epoch
}

function useAssignment(combo: Combination, id: string) {
  const selected = useKitchenStore((s) => s.selectedId === id)
  useTextureEpoch()
  return materialFor(combo.assignments[id], selected)
}

function OpenShell({
  w,
  h,
  d,
  material,
  dividers = [],
  shelfY,
}: {
  w: number
  h: number
  d: number
  material: ReturnType<typeof materialFor>
  dividers?: number[]
  shelfY?: number
}) {
  const t = 0.016
  return (
    <group>
      <Box size={[w, h, t]} position={[0, 0, -d / 2 + t / 2]} material={material} />
      <Box size={[w - t, t, d - t]} position={[0, -h / 2 + t / 2, 0]} material={material} />
      <Box size={[w - t, t, d - t]} position={[0, h / 2 - t / 2, 0]} material={material} />
      <Box size={[t, h - t, d - t]} position={[-w / 2 + t / 2, 0, 0]} material={material} />
      <Box size={[t, h - t, d - t]} position={[w / 2 - t / 2, 0, 0]} material={material} />
      {dividers.map((x) => (
        <mesh key={x} position={[x, 0, 0]} material={material} castShadow receiveShadow>
          <boxGeometry args={[t, h - t * 2, d - t * 2]} />
        </mesh>
      ))}
      {shelfY !== undefined && (
        <mesh position={[0, shelfY, 0]} material={material} castShadow receiveShadow>
          <boxGeometry args={[w - t * 2, t, d - t * 2]} />
        </mesh>
      )}
    </group>
  )
}

function Door({
  id,
  combo,
  size,
  position,
  explode,
  hinge = 'left',
  interiorId = 'lower-carcass',
  slide = false,
  children,
}: {
  id: string
  combo: Combination
  size: Vec3
  position: Vec3
  explode: Vec3
  hinge?: 'left' | 'right'
  interiorId?: string
  slide?: boolean
  children?: ReactNode
}) {
  const material = useAssignment(combo, id)
  const lining = useAssignment(combo, interiorId)
  const hingeRef = useRef<Group>(null)
  const half = size[0] / 2
  const hingeX = hinge === 'left' ? -half : half

  useFrame((_, dt) => {
    if (!hingeRef.current) return
    const open = useKitchenStore.getState().interiorOpen
    if (slide) {
      hingeRef.current.position.z = MathUtils.damp(hingeRef.current.position.z, open ? 0.42 : 0, 7, dt)
      hingeRef.current.rotation.y = 0
      return
    }
    const target = open ? (hinge === 'left' ? -1.62 : 1.62) : 0
    hingeRef.current.rotation.y = MathUtils.damp(hingeRef.current.rotation.y, target, 6.2, dt)
  })

  return (
    <Part id={id} position={slide ? position : [position[0] + hingeX, position[1], position[2]]} explode={explode}>
      <group ref={hingeRef}>
        <group position={slide ? [0, 0, 0] : [-hingeX, 0, 0]}>
          <Box size={size} material={material} />
          <mesh position={[0, 0, -size[2] / 2 - 0.002]} material={lining} receiveShadow>
            <boxGeometry args={[Math.max(0.02, size[0] - 0.012), Math.max(0.02, size[1] - 0.012), 0.004]} />
          </mesh>
          {slide ? (
            <>
              <mesh position={[-size[0] / 2 + 0.012, -size[1] / 2 + 0.02, -0.16]} material={fixtureMaterial('steel')}>
                <boxGeometry args={[0.012, 0.018, 0.36]} />
              </mesh>
              <mesh position={[size[0] / 2 - 0.012, -size[1] / 2 + 0.02, -0.16]} material={fixtureMaterial('steel')}>
                <boxGeometry args={[0.012, 0.018, 0.36]} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[hinge === 'left' ? -half + 0.03 : half - 0.03, size[1] * 0.28, -size[2] / 2 - 0.01]} material={fixtureMaterial('steel')}>
                <boxGeometry args={[0.028, 0.055, 0.018]} />
              </mesh>
              <mesh position={[hinge === 'left' ? -half + 0.03 : half - 0.03, -size[1] * 0.28, -size[2] / 2 - 0.01]} material={fixtureMaterial('steel')}>
                <boxGeometry args={[0.028, 0.055, 0.018]} />
              </mesh>
            </>
          )}
          {children}
        </group>
      </group>
    </Part>
  )
}

function SlideGroup({ openZ, children }: { openZ: number; children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!ref.current) return
    const open = useKitchenStore.getState().interiorOpen
    ref.current.position.z = MathUtils.damp(ref.current.position.z, open ? openZ : 0, 7, dt)
  })
  return <group ref={ref}>{children}</group>
}

function InteriorProps() {
  const interiorOpen = useKitchenStore((s) => s.interiorOpen)
  const explode = useKitchenStore((s) => s.explode)
  const white = fixtureMaterial('white')
  const steel = fixtureMaterial('steel')
  const black = fixtureMaterial('black')
  const pink = fixtureMaterial('pink')
  const chrome = fixtureMaterial('chrome')
  const midX = MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2
  const panX = MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW + 0.28
  const gasX = MAIN_X0 + LAYOUT.mainW - 0.42
  const spiceX = MAIN_X0 + LAYOUT.mainW - 0.12

  if (!interiorOpen && explode < 0.08) return null

  return (
    <group>
      <Part id="dish-rack" position={[MAIN_X0 + 0.4, 1.7, -0.02]} explode={[0, 0.08, 0.12]}>
        <mesh position={[0, -0.08, 0]} material={steel}>
          <boxGeometry args={[0.72, 0.02, 0.28]} />
        </mesh>
        <mesh position={[0, 0.08, 0]} material={steel}>
          <boxGeometry args={[0.72, 0.015, 0.28]} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={`rack-plate-${i}`} position={[-0.16 + i * 0.08, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={white}>
            <cylinderGeometry args={[0.09, 0.09, 0.01, 18]} />
          </mesh>
        ))}
      </Part>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={`plate-${i}`} position={[MAIN_X0 + 0.28, 2.34 + i * 0.018, 0]} rotation={[Math.PI / 2, 0, 0]} material={white}>
          <cylinderGeometry args={[0.11, 0.11, 0.012, 20]} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={`bowl-${i}`} position={[MAIN_X0 + 0.52, 2.35 + i * 0.03, 0]} material={white}>
          <cylinderGeometry args={[0.08, 0.06, 0.028, 16]} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={`glass-${i}`} position={[MAIN_X0 + 0.95 + i * 0.1, 1.78, 0]} material={chrome}>
          <cylinderGeometry args={[0.03, 0.025, 0.12, 12]} />
        </mesh>
      ))}
      <mesh position={[MAIN_X0 + 1.55, 1.72, 0]} material={white}>
        <cylinderGeometry args={[0.035, 0.035, 0.16, 12]} />
      </mesh>
      <mesh position={[MAIN_X0 + 1.7, 1.74, 0]} material={black}>
        <cylinderGeometry args={[0.03, 0.03, 0.18, 12]} />
      </mesh>
      <Part id="drawer-rail" position={[midX, 0.62, 0.02]} explode={[0, 0, 0.2]}>
        <mesh position={[0, 0.08, 0]} material={white}>
          <boxGeometry args={[0.5, 0.08, 0.42]} />
        </mesh>
        <mesh position={[0, -0.06, 0]} material={white}>
          <boxGeometry args={[0.5, 0.08, 0.42]} />
        </mesh>
        <mesh position={[-0.26, 0.02, -0.02]} material={steel}>
          <boxGeometry args={[0.012, 0.02, 0.4]} />
        </mesh>
        <mesh position={[0.26, 0.02, -0.02]} material={steel}>
          <boxGeometry args={[0.012, 0.02, 0.4]} />
        </mesh>
      </Part>
      <Part id="pullout-shelf" position={[panX, 0.34, 0]} explode={[0, 0, 0.16]}>
        <SlideGroup openZ={0.28}>
          <mesh material={steel}>
            <boxGeometry args={[0.4, 0.016, 0.42]} />
          </mesh>
          <mesh position={[0, 0.08, 0.02]} rotation={[0, 0, Math.PI / 2]} material={black}>
            <cylinderGeometry args={[0.11, 0.11, 0.04, 20]} />
          </mesh>
          <mesh position={[0.08, 0.06, -0.04]} rotation={[0.2, 0, Math.PI / 2]} material={steel}>
            <cylinderGeometry args={[0.09, 0.09, 0.035, 20]} />
          </mesh>
        </SlideGroup>
      </Part>
      <mesh position={[gasX, 0.38, 0.02]} material={pink}>
        <cylinderGeometry args={[0.13, 0.14, 0.42, 20]} />
      </mesh>
      <mesh position={[gasX, 0.62, 0.02]} material={pink}>
        <cylinderGeometry args={[0.05, 0.08, 0.08, 12]} />
      </mesh>
      <mesh position={[gasX, 0.14, 0.02]} material={white}>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
      </mesh>
      <Part id="spice-rack" position={[spiceX, 0.38, 0.02]} explode={[0.08, 0, 0.18]}>
        <SlideGroup openZ={0.26}>
          {[ -0.1, 0.08 ].map((y) => (
            <mesh key={y} position={[0, y, 0]} material={steel}>
              <boxGeometry args={[0.12, 0.015, 0.3]} />
            </mesh>
          ))}
          {[0, 1, 2].map((i) => (
            <mesh key={`jar-${i}`} position={[0, 0.14, -0.08 + i * 0.08]} material={white}>
              <cylinderGeometry args={[0.022, 0.022, 0.07, 10]} />
            </mesh>
          ))}
        </SlideGroup>
      </Part>
      <Part id="hinge-set" position={[MAIN_X0 + 0.06, 0.72, 0.22]} explode={[-0.04, 0, 0.1]}>
        <mesh material={steel}>
          <boxGeometry args={[0.02, 0.06, 0.02]} />
        </mesh>
      </Part>
      <mesh position={[TALL_X0 + 0.28, 2.4, 0]} material={black}>
        <boxGeometry args={[0.22, 0.24, 0.22]} />
      </mesh>
    </group>
  )
}

function SinkAndFaucet({ combo }: { combo: Combination }) {
  const selectedSink = useKitchenStore((s) => s.selectedId === 'sink')
  const selectedTap = useKitchenStore((s) => s.selectedId === 'faucet')
  const sinkMat = fixtureMaterial('black', selectedSink)
  const chrome = fixtureMaterial('chrome', selectedTap)
  const white = fixtureMaterial('white', selectedTap)
  const x = MAIN_X0 + 0.43
  const counterTop = LAYOUT.counterH + LAYOUT.counterT / 2
  void combo
  return (
    <>
      <Part id="sink" position={[x, counterTop, 0.02]} explode={[0, 0.55, 0]}>
        <mesh position={[0, 0.003, 0]} material={sinkMat} castShadow receiveShadow>
          <boxGeometry args={[0.54, 0.006, 0.42]} />
        </mesh>
        <mesh position={[0, -0.012, 0]} material={sinkMat}>
          <boxGeometry args={[0.48, 0.012, 0.36]} />
        </mesh>
        <mesh position={[0, -0.085, 0]} material={sinkMat} castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.14, 0.34]} />
        </mesh>
        <mesh position={[0, -0.02, 0]} material={fixtureMaterial('black')}>
          <boxGeometry args={[0.42, 0.01, 0.3]} />
        </mesh>
      </Part>
      <Part id="faucet" position={[x, LAYOUT.counterH + 0.02, -0.16]} explode={[0, 0.62, 0]}>
        <mesh position={[0, 0.02, 0]} material={white} castShadow>
          <cylinderGeometry args={[0.025, 0.03, 0.04, 16]} />
        </mesh>
        <mesh position={[0, 0.16, 0]} material={chrome} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.26, 12]} />
        </mesh>
        <mesh position={[0, 0.3, 0.07]} rotation={[Math.PI / 2.4, 0, 0]} material={chrome} castShadow>
          <torusGeometry args={[0.07, 0.011, 10, 20, Math.PI]} />
        </mesh>
        <mesh position={[0.0, 0.22, 0.14]} material={chrome}>
          <cylinderGeometry args={[0.01, 0.012, 0.08, 10]} />
        </mesh>
        <mesh position={[0.035, 0.12, 0]} rotation={[0, 0, 0.6]} material={white}>
          <boxGeometry args={[0.05, 0.012, 0.018]} />
        </mesh>
      </Part>
    </>
  )
}

function Hob() {
  const selected = useKitchenStore((s) => s.selectedId === 'hob')
  const black = fixtureMaterial('black', selected)
  const steel = fixtureMaterial('steel', selected)
  const x = MAIN_X0 + LAYOUT.mainW - 0.5
  return (
    <Part id="hob" position={[x, LAYOUT.counterH + LAYOUT.counterT + 0.008, 0.02]} explode={[0, 0.58, 0]}>
      <Box size={[0.72, 0.016, 0.46]} material={black} />
      {[-0.2, 0, 0.2].map((dx) => (
        <mesh key={dx} position={[dx, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}>
          <torusGeometry args={[0.055, 0.008, 8, 20]} />
        </mesh>
      ))}
      {[-0.16, 0, 0.16].map((dx) => (
        <mesh key={`knob-${dx}`} position={[dx, 0.014, 0.18]} material={steel}>
          <cylinderGeometry args={[0.012, 0.012, 0.012, 10]} />
        </mesh>
      ))}
    </Part>
  )
}

function Hood() {
  const selected = useKitchenStore((s) => s.selectedId === 'hood')
  const black = fixtureMaterial('black', selected)
  const x = MAIN_X0 + LAYOUT.mainW - LAYOUT.hoodW / 2 - 0.02
  return (
    <Part id="hood" position={[x, LAYOUT.upperY0 - 0.02, 0.08]} explode={[0, 0.28, 0.22]}>
      <Box size={[LAYOUT.hoodW, LAYOUT.hoodH, 0.42]} material={black} />
      <mesh position={[0, -0.01, 0.18]} material={black}>
        <boxGeometry args={[LAYOUT.hoodW - 0.04, 0.012, 0.04]} />
      </mesh>
    </Part>
  )
}

function CounterWithSinkOpening({ material }: { material: ReturnType<typeof materialFor> }) {
  const counterW = LAYOUT.mainW + 0.04
  const counterD = LAYOUT.lowerD + 0.06
  const sinkLocalX = 0.43 - LAYOUT.mainW / 2
  const openW = 0.5
  const openD = 0.38
  const leftW = sinkLocalX - openW / 2 + counterW / 2
  const rightW = counterW / 2 - (sinkLocalX + openW / 2)
  const backD = counterD / 2 - openD / 2
  const frontD = counterD / 2 - openD / 2
  return (
    <group>
      <Box size={[leftW, LAYOUT.counterT, counterD]} position={[-counterW / 2 + leftW / 2, 0, 0]} material={material} />
      <Box size={[rightW, LAYOUT.counterT, counterD]} position={[counterW / 2 - rightW / 2, 0, 0]} material={material} />
      <Box size={[openW, LAYOUT.counterT, backD]} position={[sinkLocalX, 0, -counterD / 2 + backD / 2]} material={material} />
      <Box size={[openW, LAYOUT.counterT, frontD]} position={[sinkLocalX, 0, counterD / 2 - frontD / 2]} material={material} />
    </group>
  )
}

function TallTower({
  combo,
  tallCarcass,
  tallSideL,
  tallDivider,
  tallSide,
  shelfTop,
  shelfMicro,
  shelfOven,
  shelf1,
  shelf2,
  shelf3,
  rackDivider,
  tallPlinth,
  tallBack,
  doorT,
}: {
  combo: Combination
  tallCarcass: ReturnType<typeof materialFor>
  tallSideL: ReturnType<typeof materialFor>
  tallDivider: ReturnType<typeof materialFor>
  tallSide: ReturnType<typeof materialFor>
  shelfTop: ReturnType<typeof materialFor>
  shelfMicro: ReturnType<typeof materialFor>
  shelfOven: ReturnType<typeof materialFor>
  shelf1: ReturnType<typeof materialFor>
  shelf2: ReturnType<typeof materialFor>
  shelf3: ReturnType<typeof materialFor>
  rackDivider: ReturnType<typeof materialFor>
  tallPlinth: ReturnType<typeof materialFor>
  tallBack: ReturnType<typeof materialFor>
  doorT: number
}) {
  const panelT = TALL.panelT
  const bayW = LAYOUT.applianceW - panelT * 1.5
  const bayX = TALL_X0 + panelT + bayW / 2
  const tallOhH = LAYOUT.ceiling - TALL.ohY0 - 0.02
  const tallOhY = TALL.ohY0 + tallOhH / 2
  const rackInnerW = TALL.rackW - panelT
  const rackX = TALL_X0 + panelT + rackInnerW / 2
  const bayDepth = LAYOUT.lowerD - 0.04

  return (
    <>
      <Part id="tall-carcass" position={[TALL_X0 + LAYOUT.applianceW / 2, (TALL.ohY0 + LAYOUT.ceiling) / 2, BACK_Z + LAYOUT.lowerD / 2]} explode={[0.02, 0.04, -0.08]}>
        <OpenShell w={LAYOUT.applianceW - panelT} h={LAYOUT.ceiling - TALL.ohY0 - 0.02} d={LAYOUT.lowerD} material={tallCarcass} dividers={[0]} />
      </Part>
      <Part id="tall-carcass" position={[TALL_X0 + LAYOUT.applianceW + LAYOUT.fridgeW / 2, (TALL.ohY0 + LAYOUT.ceiling) / 2, BACK_Z + LAYOUT.lowerD / 2]} explode={[0.04, 0.04, -0.08]}>
        <OpenShell w={LAYOUT.fridgeW - panelT} h={LAYOUT.ceiling - TALL.ohY0 - 0.02} d={LAYOUT.lowerD} material={tallCarcass} dividers={[0]} />
      </Part>

      <Part id="tall-side-l" position={[TALL_X0 + panelT / 2, LAYOUT.ceiling / 2, 0]} explode={[-0.28, 0, 0]}>
        <Box size={[panelT, LAYOUT.ceiling, LAYOUT.lowerD + 0.02]} material={tallSideL} />
      </Part>
      <Part id="tall-divider" position={[TALL_X0 + LAYOUT.applianceW, LAYOUT.ceiling / 2, 0]} explode={[0.06, 0, 0.12]}>
        <Box size={[panelT, LAYOUT.ceiling, LAYOUT.lowerD + 0.02]} material={tallDivider} />
      </Part>
      <Part id="tall-side-r" position={[TALL_X0 + TALL_W - panelT / 2, LAYOUT.ceiling / 2, 0]} explode={[0.3, 0, 0]}>
        <Box size={[panelT, LAYOUT.ceiling, LAYOUT.lowerD + 0.02]} material={tallSide} />
      </Part>

      <Part id="tall-back" position={[bayX, TALL.topShelfY / 2, BACK_Z + 0.012]} explode={[0, 0, -0.22]}>
        <Box size={[bayW, TALL.topShelfY - 0.02, 0.016]} material={tallBack} />
      </Part>

      {[
        { id: 'tall-shelf-top', y: TALL.topShelfY, mat: shelfTop, explode: [0, 0.08, 0.28] as Vec3 },
        { id: 'tall-shelf-micro', y: TALL.shelfMicroY, mat: shelfMicro, explode: [0, 0.02, 0.34] as Vec3 },
        { id: 'tall-shelf-oven', y: TALL.shelfOvenY, mat: shelfOven, explode: [0, -0.02, 0.38] as Vec3 },
      ].map((shelf) => (
        <Part key={shelf.id} id={shelf.id} position={[bayX, shelf.y, 0]} explode={shelf.explode}>
          <Box size={[bayW, TALL.shelfT, bayDepth]} material={shelf.mat} />
        </Part>
      ))}

      <Part id="tall-rack-divider" position={[TALL_X0 + panelT + TALL.rackW, TALL.shelfOvenY / 2, 0]} explode={[0.04, 0, 0.36]}>
        <Box size={[panelT, TALL.shelfOvenY - TALL.plinthH, bayDepth]} material={rackDivider} />
      </Part>
      <Part id="tall-plinth" position={[rackX, TALL.plinthH / 2, 0.02]} explode={[0, -0.04, 0.2]}>
        <Box size={[rackInnerW, TALL.plinthH, bayDepth - 0.06]} material={tallPlinth} />
      </Part>
      {[
        { id: 'tall-shelf-1', y: 0.92, mat: shelf1 },
        { id: 'tall-shelf-2', y: 0.64, mat: shelf2 },
        { id: 'tall-shelf-3', y: 0.36, mat: shelf3 },
      ].map((shelf) => (
        <Part key={shelf.id} id={shelf.id} position={[rackX, shelf.y, 0.01]} explode={[-0.08, 0, 0.34]}>
          <Box size={[rackInnerW - 0.01, TALL.shelfT, bayDepth - 0.04]} material={shelf.mat} />
        </Part>
      ))}

      {[
        { id: 'tall-oh-1', x: TALL_X0 + LAYOUT.applianceW * 0.25, w: LAYOUT.applianceW / 2 - 0.003 },
        { id: 'tall-oh-2', x: TALL_X0 + LAYOUT.applianceW * 0.75, w: LAYOUT.applianceW / 2 - 0.003 },
        { id: 'tall-oh-3', x: TALL_X0 + LAYOUT.applianceW + LAYOUT.fridgeW * 0.25, w: LAYOUT.fridgeW / 2 - 0.003 },
        { id: 'tall-oh-4', x: TALL_X0 + LAYOUT.applianceW + LAYOUT.fridgeW * 0.75, w: LAYOUT.fridgeW / 2 - 0.003 },
      ].map((door) => (
        <Door
          key={door.id}
          id={door.id}
          combo={combo}
          size={[door.w, tallOhH - 0.012, doorT]}
          position={[door.x, tallOhY, BACK_Z + LAYOUT.lowerD + doorT / 2]}
          explode={[0.04, 0.12, 0.5]}
          hinge={door.id.endsWith('1') || door.id.endsWith('3') ? 'left' : 'right'}
          interiorId="tall-carcass"
        />
      ))}
    </>
  )
}

function TallAppliances() {
  const black = fixtureMaterial('black')
  const fridge = fixtureMaterial('fridge')
  const steel = fixtureMaterial('steel')
  const glass = fixtureMaterial('glass')
  const appX = TALL_X0 + LAYOUT.applianceW / 2
  const fridgeX = TALL_X0 + LAYOUT.applianceW + LAYOUT.fridgeW / 2
  return (
    <>
      <Part id="microwave" position={[appX, TALL.microY, 0.02]} explode={[0, 0.05, 0.38]}>
        <Box size={[0.48, 0.28, 0.36]} material={black} />
        <mesh position={[-0.06, 0, 0.185]} material={glass}>
          <boxGeometry args={[0.28, 0.18, 0.01]} />
        </mesh>
        <mesh position={[0.16, 0, 0.185]} material={steel}>
          <boxGeometry args={[0.08, 0.2, 0.012]} />
        </mesh>
      </Part>
      <Part id="oven" position={[appX, TALL.ovenY, 0.02]} explode={[0, 0, 0.38]}>
        <Box size={[0.5, 0.38, 0.38]} material={black} />
        <mesh position={[-0.06, 0, 0.195]} material={glass}>
          <boxGeometry args={[0.3, 0.24, 0.01]} />
        </mesh>
        {[0.08, 0, -0.08].map((y) => (
          <mesh key={y} position={[0.18, y, 0.2]} material={steel}>
            <cylinderGeometry args={[0.018, 0.018, 0.02, 12]} />
          </mesh>
        ))}
      </Part>
      <Part id="dispenser" position={[TALL_X0 + LAYOUT.applianceW - TALL.panelT - 0.16, 0.54, 0.04]} explode={[0.04, 0, 0.42]}>
        <Box size={[0.28, 1.02, 0.32]} material={black} />
        <mesh position={[0, 0.28, 0.165]} material={steel}>
          <boxGeometry args={[0.16, 0.02, 0.02]} />
        </mesh>
        <mesh position={[0, -0.18, 0.1]} material={glass}>
          <boxGeometry args={[0.2, 0.28, 0.08]} />
        </mesh>
      </Part>
      <Part id="fridge" position={[fridgeX, TALL.fridgeH / 2, 0.02]} explode={[0.16, 0, 0.1]}>
        <Box size={[LAYOUT.fridgeW - 0.05, TALL.fridgeH, 0.62]} material={fridge} />
        <mesh position={[0, 0, 0.315]} material={fridge}>
          <boxGeometry args={[0.012, TALL.fridgeH - 0.06, 0.01]} />
        </mesh>
        <mesh position={[-0.16, 0.35, 0.32]} material={steel}>
          <boxGeometry args={[0.025, 0.28, 0.02]} />
        </mesh>
        <mesh position={[0.16, 0.35, 0.32]} material={steel}>
          <boxGeometry args={[0.025, 0.28, 0.02]} />
        </mesh>
        <mesh position={[0.12, 0.55, 0.325]} material={fixtureMaterial('white')}>
          <boxGeometry args={[0.08, 0.12, 0.005]} />
        </mesh>
      </Part>
    </>
  )
}

export function KitchenModel({ combo }: { combo: Combination }) {
  const ledOn = useKitchenStore((s) => s.ledOn)
  const labelsOn = useKitchenStore((s) => s.labelsOn)
  const doorW = mainDoorWidth()
  const lowerH = LAYOUT.counterH - LAYOUT.counterT - LAYOUT.plinthH
  const upperH = LAYOUT.overheadY0 - LAYOUT.upperY0
  const overheadH = LAYOUT.ceiling - LAYOUT.overheadY0 - 0.02
  const doorT = 0.018
  const carcass = useAssignment(combo, 'lower-carcass')
  const upperCarcass = useAssignment(combo, 'upper-carcass')
  const tallCarcass = useAssignment(combo, 'tall-carcass')
  const counter = useAssignment(combo, 'countertop')
  const splash = useAssignment(combo, 'backsplash')
  const plinth = useAssignment(combo, 'lower-plinth')
  const sideL = useAssignment(combo, 'lower-side-l')
  const sideR = useAssignment(combo, 'lower-side-r')
  const tallSide = useAssignment(combo, 'tall-side-r')
  const tallSideL = useAssignment(combo, 'tall-side-l')
  const tallDivider = useAssignment(combo, 'tall-divider')
  const shelfTop = useAssignment(combo, 'tall-shelf-top')
  const shelfMicro = useAssignment(combo, 'tall-shelf-micro')
  const shelfOven = useAssignment(combo, 'tall-shelf-oven')
  const shelf1 = useAssignment(combo, 'tall-shelf-1')
  const shelf2 = useAssignment(combo, 'tall-shelf-2')
  const shelf3 = useAssignment(combo, 'tall-shelf-3')
  const rackDivider = useAssignment(combo, 'tall-rack-divider')
  const tallPlinth = useAssignment(combo, 'tall-plinth')
  const tallBack = useAssignment(combo, 'tall-back')
  const overheadCap = useAssignment(combo, 'overhead-door-1')
  const tallCap = useAssignment(combo, 'tall-oh-1')

  const lowerDoors = useMemo(
    () => [
      { id: 'lower-door-sink-l', x: MAIN_X0 + LAYOUT.sinkW * 0.25, w: LAYOUT.sinkW / 2 - 0.003 },
      { id: 'lower-door-sink-r', x: MAIN_X0 + LAYOUT.sinkW * 0.75, w: LAYOUT.sinkW / 2 - 0.003 },
      { id: 'lower-door-stove-l', x: MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW + LAYOUT.stoveW * 0.25, w: LAYOUT.stoveW / 2 - 0.003 },
      { id: 'lower-door-stove-r', x: MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW + LAYOUT.stoveW * 0.75, w: LAYOUT.stoveW / 2 - 0.003 },
    ],
    [],
  )

  return (
    <group>
      {/* Lower carcass */}
      <Part id="lower-carcass" position={[MAIN_X0 + LAYOUT.mainW / 2, LAYOUT.plinthH + lowerH / 2, 0]} explode={[0, 0, -0.04]}>
        <OpenShell
          w={LAYOUT.mainW - 0.04}
          h={lowerH}
          d={LAYOUT.lowerD - 0.02}
          material={carcass}
          dividers={[-0.7, -0.15, 0.35, 0.85]}
        />
      </Part>
      <Part id="lower-side-l" position={[MAIN_X0 + 0.01, LAYOUT.plinthH + lowerH / 2, 0]} explode={[-0.28, 0, 0]}>
        <Box size={[0.018, lowerH, LAYOUT.lowerD]} material={sideL} />
      </Part>
      <Part id="lower-side-r" position={[MAIN_X0 + LAYOUT.mainW - 0.01, LAYOUT.plinthH + lowerH / 2, 0]} explode={[0.22, 0, 0]}>
        <Box size={[0.018, lowerH, LAYOUT.lowerD]} material={sideR} />
      </Part>
      <Part id="lower-plinth" position={[MAIN_X0 + LAYOUT.mainW / 2, LAYOUT.plinthH / 2, 0.02]} explode={[0, -0.04, 0.22]}>
        <Box size={[LAYOUT.mainW - 0.04, LAYOUT.plinthH, LAYOUT.lowerD - 0.08]} material={plinth} />
      </Part>

      {lowerDoors.map((door, index) => (
        <Door
          key={door.id}
          id={door.id}
          combo={combo}
          size={[door.w, lowerH - 0.02, doorT]}
          position={[door.x, LAYOUT.plinthH + lowerH / 2, FRONT_Z + doorT / 2]}
          explode={[0, 0, 0.55]}
          hinge={index % 2 === 0 ? 'left' : 'right'}
        >
          {door.id === 'lower-door-stove-r' && (
            <mesh position={[0.02, -0.26, doorT / 2 + 0.006]} material={fixtureMaterial('black')}>
              <boxGeometry args={[0.12, 0.045, 0.01]} />
            </mesh>
          )}
        </Door>
      ))}
      <Door
        id="lower-drawer-1"
        combo={combo}
        size={[LAYOUT.midW - 0.001, 0.148, doorT]}
        position={[MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2, LAYOUT.counterH - LAYOUT.counterT - 0.09, FRONT_Z + doorT / 2]}
        explode={[0, 0, 0.58]}
        slide
      />
      <Door
        id="lower-drawer-2"
        combo={combo}
        size={[LAYOUT.midW - 0.001, 0.148, doorT]}
        position={[MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2, LAYOUT.counterH - LAYOUT.counterT - 0.25, FRONT_Z + doorT / 2]}
        explode={[0, 0, 0.62]}
        slide
      />
      <Door
        id="lower-door-mid"
        combo={combo}
        size={[LAYOUT.midW - 0.004, lowerH - 0.34, doorT]}
        position={[MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2, LAYOUT.plinthH + (lowerH - 0.34) / 2, FRONT_Z + doorT / 2]}
        explode={[0, 0, 0.55]}
        hinge="left"
      />

      {/* Countertop with sink opening approximated by a rear slab plus front lip */}
      <Part id="countertop" position={[MAIN_X0 + LAYOUT.mainW / 2, LAYOUT.counterH, 0.02]} explode={[0, 0.48, 0]}>
        <CounterWithSinkOpening material={counter} />
      </Part>
      <SinkAndFaucet combo={combo} />
      <Hob />

      <Part id="backsplash" position={[MAIN_X0 + LAYOUT.mainW / 2, (LAYOUT.counterH + LAYOUT.upperY0) / 2, BACK_Z + 0.01]} explode={[0, 0.06, -0.24]}>
        <SplashFace width={LAYOUT.mainW} height={LAYOUT.upperY0 - LAYOUT.counterH - LAYOUT.counterT} material={splash} />
        <mesh position={[0.02, 0.02, 0.016]} material={fixtureMaterial('white')}>
          <boxGeometry args={[0.12, 0.07, 0.01]} />
        </mesh>
      </Part>

      {/* Upper carcass and doors */}
      <Part id="upper-carcass" position={[MAIN_X0 + LAYOUT.mainW / 2, (LAYOUT.upperY0 + LAYOUT.ceiling) / 2, BACK_Z + LAYOUT.upperD / 2]} explode={[0, 0.16, -0.1]}>
        <OpenShell
          w={LAYOUT.mainW - 0.02}
          h={LAYOUT.ceiling - LAYOUT.upperY0 - 0.02}
          d={LAYOUT.upperD}
          material={upperCarcass}
          dividers={[1, 2, 3, 4, 5].map((i) => MAIN_X0 + doorW * i - (MAIN_X0 + LAYOUT.mainW / 2))}
          shelfY={LAYOUT.overheadY0 - (LAYOUT.upperY0 + LAYOUT.ceiling) / 2}
        />
      </Part>
      {Array.from({ length: 6 }, (_, i) => (
        <Door
          key={`upper-${i}`}
          id={`upper-door-${i + 1}`}
          combo={combo}
          size={[doorW - 0.003, upperH - 0.012, doorT]}
          position={[MAIN_X0 + doorW * (i + 0.5), LAYOUT.upperY0 + upperH / 2, BACK_Z + LAYOUT.upperD + doorT / 2]}
          explode={[0, 0, 0.5]}
          hinge={i % 2 === 0 ? 'left' : 'right'}
          interiorId="upper-carcass"
        />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <Door
          key={`oh-${i}`}
          id={`overhead-door-${i + 1}`}
          combo={combo}
          size={[doorW - 0.003, overheadH - 0.012, doorT]}
          position={[MAIN_X0 + doorW * (i + 0.5), LAYOUT.overheadY0 + overheadH / 2, BACK_Z + LAYOUT.upperD + doorT / 2]}
          explode={[0, 0.1, 0.5]}
          hinge={i % 2 === 0 ? 'left' : 'right'}
          interiorId="upper-carcass"
        />
      ))}

      {ledOn && (
        <group>
          <mesh position={[MAIN_X0 + 0.7, LAYOUT.upperY0 - 0.015, BACK_Z + LAYOUT.upperD - 0.02]}>
            <boxGeometry args={[1.3, 0.012, 0.02]} />
            <meshStandardMaterial color="#ffe2a8" emissive="#ffd59a" emissiveIntensity={2.2} />
          </mesh>
          <pointLight position={[MAIN_X0 + 0.7, LAYOUT.upperY0 - 0.08, 0.05]} color="#ffd2a0" intensity={1.6} distance={2.2} />
        </group>
      )}

      <Part id="overhead-door-1" position={[MAIN_X0 + LAYOUT.mainW / 2, LAYOUT.ceiling - 0.008, BACK_Z + LAYOUT.upperD / 2]} explode={[0, 0.12, -0.1]}>
        <Box size={[LAYOUT.mainW - 0.01, 0.016, LAYOUT.upperD + 0.01]} material={overheadCap} />
      </Part>
      <Part id="tall-oh-1" position={[TALL_X0 + TALL_W / 2, LAYOUT.ceiling - 0.008, BACK_Z + LAYOUT.lowerD / 2]} explode={[0.04, 0.12, -0.08]}>
        <Box size={[TALL_W - 0.02, 0.016, LAYOUT.lowerD + 0.01]} material={tallCap} />
      </Part>

      <Hood />

      {/* Tall tower */}
      <TallTower
        combo={combo}
        tallCarcass={tallCarcass}
        tallSideL={tallSideL}
        tallDivider={tallDivider}
        tallSide={tallSide}
        shelfTop={shelfTop}
        shelfMicro={shelfMicro}
        shelfOven={shelfOven}
        shelf1={shelf1}
        shelf2={shelf2}
        shelf3={shelf3}
        rackDivider={rackDivider}
        tallPlinth={tallPlinth}
        tallBack={tallBack}
        doorT={doorT}
      />
      <TallAppliances />
      <InteriorProps />
      {labelsOn && <Labels combo={combo} />}
    </group>
  )
}

function Labels({ combo }: { combo: Combination }) {
  const explode = useKitchenStore((s) => s.explode)
  const interiorOpen = useKitchenStore((s) => s.interiorOpen)
  const selectedId = useKitchenStore((s) => s.selectedId)
  const visible = COMPONENTS.filter((component) => {
    if (component.id === selectedId) return true
    const keyLabel = ['countertop', 'backsplash', 'lower-carcass', 'upper-carcass', 'tall-carcass', 'hood', 'fridge', 'lower-door-sink-l', 'upper-door-1', 'overhead-door-1'].includes(component.id)
    const hardware = ['hinge-set', 'drawer-rail', 'spice-rack', 'dish-rack', 'pullout-shelf'].includes(component.id)
    if (keyLabel) return true
    return hardware && (interiorOpen || explode >= 0.12)
  })
  return (
    <group>
      {visible.map((component) => {
        const assignment = combo.assignments[component.id]
        const y = component.focus[1] + (component.id.includes('door') || component.id.includes('drawer') ? 0 : explode * 0.15)
        return (
          <Html key={component.id} position={[component.focus[0], y + 0.08, component.focus[2] + explode * 0.2]} center distanceFactor={6} style={{ pointerEvents: 'none' }}>
            <div className="label3d">
              <span className="swatch" style={{ background: assignment?.color ?? '#888' }} />
              <span>
                <strong>{component.name}</strong>
                <em>{assignment ? `${assignment.code} · ${assignment.label}` : 'Fixture'}</em>
              </span>
            </div>
          </Html>
        )
      })}
    </group>
  )
}
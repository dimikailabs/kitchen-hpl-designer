import { useMemo } from 'react'
import { MeshStandardMaterial, RepeatWrapping } from 'three'
import { getFloorTexture } from '../lib/textures'
import { LAYOUT, TOTAL_W } from '../data/layout'

export function Room() {
  const floorMap = useMemo(() => {
    const texture = getFloorTexture()
    texture.wrapS = RepeatWrapping
    texture.wrapT = RepeatWrapping
    texture.repeat.set(7, 5)
    return texture
  }, [])

  const wall = useMemo(() => new MeshStandardMaterial({ color: '#e7e1d8', roughness: 0.92 }), [])
  const curtain = useMemo(() => new MeshStandardMaterial({ color: '#b7b3ad', roughness: 0.86 }), [])
  const floor = useMemo(
    () => new MeshStandardMaterial({ map: floorMap, color: '#c5c7ca', roughness: 0.55, metalness: 0.04 }),
    [floorMap],
  )

  const half = TOTAL_W / 2 + 3.4

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0, 1.6]} receiveShadow material={floor}>
        <planeGeometry args={[16, 12]} />
      </mesh>
      <mesh position={[0, 2.05, -0.42]} receiveShadow material={wall}>
        <boxGeometry args={[half * 2 + 0.8, 4.1, 0.08]} />
      </mesh>
      <mesh position={[-half - 0.15, LAYOUT.ceiling / 2, 1.4]} receiveShadow material={wall}>
        <boxGeometry args={[0.08, LAYOUT.ceiling, 5.2]} />
      </mesh>
      <mesh position={[half + 0.35, LAYOUT.ceiling / 2, 1.4]} receiveShadow material={wall}>
        <boxGeometry args={[0.08, LAYOUT.ceiling, 5.2]} />
      </mesh>
      {[-0.18, -0.08, 0.02, 0.12].map((dx, index) => (
        <mesh key={dx} position={[-half + 0.12 + dx, 1.25, 0.85 + index * 0.02]} material={curtain}>
          <boxGeometry args={[0.07, 2.5, 0.55]} />
        </mesh>
      ))}
    </group>
  )
}

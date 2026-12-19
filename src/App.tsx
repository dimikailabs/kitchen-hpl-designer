import { useEffect } from 'react'
import { KitchenCanvas } from './three/KitchenCanvas'
import { Sidebar } from './ui/Sidebar'
import { useKitchenStore } from './store/kitchenStore'
import type { CameraPreset, CompareMode, LightingPreset } from './types'

const CAMERAS: { id: CameraPreset; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'isometric', label: 'Iso' },
  { id: 'side', label: 'Side' },
  { id: 'top', label: 'Top' },
]
const LIGHTS: { id: LightingPreset; label: string }[] = [
  { id: 'daylight', label: 'Day' },
  { id: 'warm', label: 'Warm' },
  { id: 'studio', label: 'Studio' },
]

function summary(combo: { assignments: Record<string, { label: string; code: string }> }) {
  const doors = combo.assignments['lower-door-sink-l']
  const top = combo.assignments.countertop
  const splash = combo.assignments.backsplash
  return [doors ? `${doors.code}` : null, top?.label, splash?.label].filter(Boolean).join(' · ')
}

export default function App() {
  const sidebarOpen = useKitchenStore((s) => s.sidebarOpen)
  const setSidebarOpen = useKitchenStore((s) => s.setSidebarOpen)
  const lighting = useKitchenStore((s) => s.lighting)
  const setLighting = useKitchenStore((s) => s.setLighting)
  const requestCamera = useKitchenStore((s) => s.requestCamera)
  const explodeTarget = useKitchenStore((s) => s.explodeTarget)
  const setExplodeTarget = useKitchenStore((s) => s.setExplodeTarget)
  const toggleExplode = useKitchenStore((s) => s.toggleExplode)
  const labelsOn = useKitchenStore((s) => s.labelsOn)
  const setLabelsOn = useKitchenStore((s) => s.setLabelsOn)
  const ledOn = useKitchenStore((s) => s.ledOn)
  const setLedOn = useKitchenStore((s) => s.setLedOn)
  const roomOn = useKitchenStore((s) => s.roomOn)
  const setRoomOn = useKitchenStore((s) => s.setRoomOn)
  const interiorOpen = useKitchenStore((s) => s.interiorOpen)
  const setInteriorOpen = useKitchenStore((s) => s.setInteriorOpen)
  const compareMode = useKitchenStore((s) => s.compareMode)
  const setCompareMode = useKitchenStore((s) => s.setCompareMode)
  const activeSlot = useKitchenStore((s) => s.activeSlot)
  const setActiveSlot = useKitchenStore((s) => s.setActiveSlot)
  const copySlot = useKitchenStore((s) => s.copySlot)
  const swapSlots = useKitchenStore((s) => s.swapSlots)
  const saved = useKitchenStore((s) => s.saved)
  const loadSavedIntoSlot = useKitchenStore((s) => s.loadSavedIntoSlot)
  const loadPresetIntoSlot = useKitchenStore((s) => s.loadPresetIntoSlot)
  const status = useKitchenStore((s) => s.status)
  const slots = useKitchenStore((s) => s.slots)

  const views = compareMode === 0 ? [0] : compareMode === 2 ? [0, 1] : [0, 1, 2]

  useEffect(() => {
    const frame = requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
    return () => cancelAnimationFrame(frame)
  }, [compareMode, sidebarOpen])

  useEffect(() => {
    if (window.matchMedia('(max-width: 980px)').matches) setSidebarOpen(false)
  }, [setSidebarOpen])

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <button type="button" className="ghost" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? 'Hide' : 'Panel'}
          </button>
          <div>
            <strong>Porté Kitchen HPL Studio</strong>
            <span>Taco Master Book catalog</span>
          </div>
        </div>
        <div className="mode-toggle" role="tablist" aria-label="View mode">
          <button type="button" className={compareMode === 0 ? 'active' : ''} onClick={() => setCompareMode(0)}>Design</button>
          <button type="button" className={compareMode === 2 ? 'active' : ''} onClick={() => setCompareMode(2 as CompareMode)}>Compare 2</button>
          <button type="button" className={compareMode === 3 ? 'active' : ''} onClick={() => setCompareMode(3 as CompareMode)}>Compare 3</button>
        </div>
      </header>

      <div className={sidebarOpen ? 'workspace' : 'workspace collapsed'}>
        {sidebarOpen && <Sidebar />}
        <main className="stage">
          {compareMode > 0 && (
            <div className="compare-bar">
              {views.map((slot) => (
                <div key={slot} className={activeSlot === slot ? 'slot active' : 'slot'}>
                  <button type="button" className="slot-pick" onClick={() => setActiveSlot(slot)}>
                    <strong>Option {String.fromCharCode(65 + slot)}</strong>
                    <span>{summary(slots[slot])}</span>
                  </button>
                  <select
                    aria-label={`Load design into option ${String.fromCharCode(65 + slot)}`}
                    defaultValue=""
                    onChange={(event) => {
                      const value = event.target.value
                      if (value === 'walnut' || value === 'burnt' || value === 'playful') loadPresetIntoSlot(value, slot)
                      else if (value) loadSavedIntoSlot(value, slot)
                      event.target.value = ''
                    }}
                  >
                    <option value="">Load into {String.fromCharCode(65 + slot)}</option>
                    <option value="walnut">A · Porté Original</option>
                    <option value="burnt">B · Burnt Oak</option>
                    <option value="playful">C · Bamboo Barre</option>
                    {saved.map((item) => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>
              ))}
              <button type="button" onClick={() => copySlot(activeSlot, (activeSlot + 1) % views.length)}>Copy to next</button>
              <button type="button" onClick={() => swapSlots(0, 1)}>Swap A/B</button>
            </div>
          )}
          <div className={compareMode === 0 ? 'views one' : compareMode === 2 ? 'views two' : 'views three'}>
            {views.map((slot) => (
              <KitchenCanvas
                key={slot}
                slotIndex={slot}
                label={compareMode ? slots[slot].name : undefined}
              />
            ))}
          </div>
          <div className="viewport-controls">
            <div className="chip-row">
              {CAMERAS.map((preset) => (
                <button key={preset.id} type="button" onClick={() => requestCamera(preset.id)}>{preset.label}</button>
              ))}
            </div>
            <div className="chip-row">
              {LIGHTS.map((item) => (
                <button key={item.id} type="button" className={lighting === item.id ? 'active' : ''} onClick={() => setLighting(item.id)}>{item.label}</button>
              ))}
              <button type="button" className={ledOn ? 'active' : ''} onClick={() => setLedOn(!ledOn)}>LED</button>
              <button type="button" className={roomOn ? 'active' : ''} onClick={() => setRoomOn(!roomOn)}>Room</button>
            </div>
            <div className="chip-row">
              <button type="button" className={interiorOpen ? 'active' : ''} onClick={() => setInteriorOpen(!interiorOpen)}>Buka Pintu</button>
              <button type="button" className={labelsOn ? 'active' : ''} onClick={() => setLabelsOn(!labelsOn)}>Labels</button>
              <button type="button" className={explodeTarget > 0.5 ? 'active' : ''} onClick={toggleExplode}>Bongkar Pasang</button>
            </div>
          </div>
          <footer className="explode-bar">
            <label>
              Exploded view
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(explodeTarget * 100)}
                onChange={(event) => setExplodeTarget(Number(event.target.value) / 100)}
              />
              <span>{Math.round(explodeTarget * 100)}%</span>
            </label>
            <span className="status">{status}</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

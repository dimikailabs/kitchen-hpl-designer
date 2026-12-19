import { useMemo, useRef, useState, type DragEvent } from 'react'
import { COMPONENT_GROUPS_ORDER, COMPONENTS, GROUPS } from '../data/catalog'
import { matchesCatalogQuery } from '../data/tacoCatalog'
import { allPresets, findPresetById, specForAssignment } from '../lib/catalogIndex'
import { analyzeSwatch, isSupportedImage } from '../lib/imageAnalysis'
import { copySpec } from '../lib/exportSpec'
import { useKitchenStore } from '../store/kitchenStore'
import type { ApplyTarget, Finish, MaterialPreset } from '../types'

const FINISHES: Finish[] = ['matte', 'satin', 'glossy', 'woodgrain']
const TABS = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'inspect', label: 'Inspect' },
  { id: 'upload', label: 'Upload' },
  { id: 'designs', label: 'Designs' },
] as const

type TabId = (typeof TABS)[number]['id']

const SHORTLIST = ['hpl-tulare-walnut', 'hpl-espresso-oak', 'hpl-burnt-oak']

const QUICK: { label: string; target: ApplyTarget; ids: string[] }[] = [
  { label: 'Upper HPL', target: 'upper-hpl', ids: ['hpl-metro-grey', 'hpl-premier-white', 'hpl-jungle-walnut'] },
  { label: 'Lower / Tall HPL', target: 'lower-tall-hpl', ids: ['hpl-burnt-oak', 'hpl-cinnamon-teak', 'hpl-wellington-oak'] },
  { label: 'Backsplash', target: 'backsplash', ids: ['splash-singres', 'splash-clay', 'splash-bamboo'] },
  { label: 'Top table', target: 'top-table', ids: ['top-star-white', 'top-daino', 'top-pietra'] },
  { label: 'Interior', target: 'carcass', ids: ['carcass-ts226', 'carcass-white'] },
]

export function Sidebar() {
  const selectedId = useKitchenStore((s) => s.selectedId)
  const select = useKitchenStore((s) => s.select)
  const applyTarget = useKitchenStore((s) => s.applyTarget)
  const setApplyTarget = useKitchenStore((s) => s.setApplyTarget)
  const applyPreset = useKitchenStore((s) => s.applyPreset)
  const applySwatch = useKitchenStore((s) => s.applySwatch)
  const updateSelected = useKitchenStore((s) => s.updateSelectedAssignment)
  const slots = useKitchenStore((s) => s.slots)
  const activeSlot = useKitchenStore((s) => s.activeSlot)
  const swatches = useKitchenStore((s) => s.swatches)
  const addSwatches = useKitchenStore((s) => s.addSwatches)
  const removeSwatch = useKitchenStore((s) => s.removeSwatch)
  const saved = useKitchenStore((s) => s.saved)
  const saveCurrent = useKitchenStore((s) => s.saveCurrent)
  const loadSaved = useKitchenStore((s) => s.loadSaved)
  const loadSavedIntoSlot = useKitchenStore((s) => s.loadSavedIntoSlot)
  const deleteSaved = useKitchenStore((s) => s.deleteSaved)
  const loadPresetCombo = useKitchenStore((s) => s.loadPresetCombo)
  const customPresets = useKitchenStore((s) => s.customPresets)
  const addCustomPreset = useKitchenStore((s) => s.addCustomPreset)
  const removeCustomPreset = useKitchenStore((s) => s.removeCustomPreset)
  const focusSelected = useKitchenStore((s) => s.focusSelected)
  const focusFull = useKitchenStore((s) => s.focusFull)
  const setStatus = useKitchenStore((s) => s.setStatus)
  const fileRef = useRef<HTMLInputElement>(null)
  const customFileRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [saveName, setSaveName] = useState('My kitchen combination')
  const [tab, setTab] = useState<TabId>('catalog')
  const [query, setQuery] = useState('')
  const [customCode, setCustomCode] = useState('')
  const [customName, setCustomName] = useState('')
  const [customPhoto, setCustomPhoto] = useState<string | null>(null)
  const [customColor, setCustomColor] = useState('#8a684c')

  const combo = slots[activeSlot]
  const selected = selectedId ? COMPONENTS.find((item) => item.id === selectedId) : null
  const assignment = selectedId ? combo.assignments[selectedId] : undefined
  const spec = specForAssignment(assignment)
  const catalog = useMemo(() => {
    void customPresets
    return allPresets().filter((preset) => matchesCatalogQuery(preset, query))
  }, [query, customPresets])

  const grouped = useMemo(() => {
    return COMPONENT_GROUPS_ORDER.map((group) => ({
      group,
      items: COMPONENTS.filter((item) => item.group === group),
    }))
  }, [])

  async function ingest(files: FileList | File[]) {
    const list = Array.from(files).filter(isSupportedImage)
    if (!list.length) {
      setStatus('Please upload JPG, PNG, or WebP photos')
      return
    }
    const analysed = []
    for (const file of list) analysed.push(await analyzeSwatch(file))
    addSwatches(analysed)
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragOver(false)
    void ingest(event.dataTransfer.files)
  }

  async function onCustomPhoto(file: File | undefined) {
    if (!file || !isSupportedImage(file)) {
      setStatus('Choose a JPG, PNG, or WebP reference photo')
      return
    }
    const swatch = await analyzeSwatch(file)
    setCustomPhoto(swatch.dataUrl)
    setCustomColor(swatch.dominant)
    if (!customName) setCustomName(swatch.name)
  }

  function addCode() {
    const id = addCustomPreset({
      code: customCode,
      name: customName || customCode,
      color: customColor,
      textureUrl: customPhoto,
    })
    if (!id) return
    setCustomCode('')
    setCustomName('')
    setCustomPhoto(null)
    setTab('catalog')
    setQuery(customCode)
  }

  function applyQuick(target: ApplyTarget, presetId: string) {
    setApplyTarget(target)
    applyPreset(presetId)
  }

  return (
    <aside className="sidebar">
      <div className="tabs" role="tablist">
        {TABS.map((item) => (
          <button key={item.id} type="button" className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'catalog' && (
        <section>
          <header className="section-head">
            <h2>Taco catalog</h2>
          </header>
          <label className="field">
            Search by Taco code or name
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="TH 053 AA or Metro Grey" />
          </label>
          <div className="shortlist">
            <h3>Shortlist Porté</h3>
            <div className="shortlist-grid">
              {SHORTLIST.map((id) => {
                const preset = findPresetById(id)
                if (!preset) return null
                return (
                  <button
                    key={id}
                    type="button"
                    className={`shortlist-card${preset.badge === 'Pilihan Utama' ? ' primary' : ''}`}
                    onClick={() => applyPreset(preset.id)}
                    title={`${preset.code} · ${preset.name}`}
                  >
                    <span className="shortlist-badge">{preset.badge}</span>
                    <span
                      className="shortlist-swatch"
                      style={{
                        background: preset.color,
                        backgroundImage: preset.textureUrl ? `url(${preset.textureUrl})` : undefined,
                      }}
                    />
                    <strong>{preset.code}</strong>
                    <em>{preset.name.replace(/ · .*$/, '')}</em>
                  </button>
                )
              })}
            </div>
            <p className="muted shortlist-hint">Klik untuk menerapkan ke target yang dipilih. Untuk bandingkan, buka Compare 2 / 3 lalu terapkan tiap kandidat ke slot A, B, C.</p>
          </div>
          <div className="combo-row">
            <button type="button" onClick={() => loadPresetCombo('walnut')}>A · Porté</button>
            <button type="button" onClick={() => loadPresetCombo('burnt')}>B · Burnt Oak</button>
            <button type="button" onClick={() => loadPresetCombo('playful')}>C · Bamboo</button>
          </div>
          {QUICK.map((section) => (
            <div key={section.label} className="quick-block">
              <h3>{section.label}</h3>
              <div className="quick-row">
                {section.ids.map((id) => {
                  const preset = findPresetById(id)
                  if (!preset) return null
                  return (
                    <button key={id} type="button" className="quick" onClick={() => applyQuick(section.target, id)} title={`${preset.code} · ${preset.name}`}>
                      <span className="swatch lg" style={{ background: preset.color, backgroundImage: preset.textureUrl ? `url(${preset.textureUrl})` : undefined }} />
                      <span>{preset.code}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          {(['hpl-solid', 'hpl-wood', 'carcass', 'countertop', 'backsplash'] as const).map((category) => {
            const items = catalog.filter((preset) => preset.category === category)
            if (!items.length) return null
            return (
              <div key={category} className="preset-block">
                <h3>{category === 'carcass' ? 'interior sheet' : category.replace('-', ' ')}</h3>
                <div className="preset-grid">
                  {items.map((preset) => (
                    <CatalogCard key={preset.id} preset={preset} onApply={() => applyPreset(preset.id)} onRemove={preset.custom ? () => removeCustomPreset(preset.id) : undefined} />
                  ))}
                </div>
              </div>
            )
          })}
          {catalog.length === 0 && <p className="muted">No catalog match for “{query}”.</p>}
        </section>
      )}

      {tab === 'inspect' && (
        <>
          <section>
            <header className="section-head">
              <h2>Selected material</h2>
            </header>
            {selected && assignment && spec ? (
              <div className="material-edit">
                <p className="muted">{selected.name}</p>
                <dl className="spec-grid">
                  <div><dt>Taco serial</dt><dd>{spec.code}</dd></div>
                  <div><dt>Name</dt><dd>{spec.name}</dd></div>
                  <div><dt>Sheet</dt><dd>{spec.sheet}</dd></div>
                  <div><dt>Thickness</dt><dd>{spec.thickness}</dd></div>
                  <div><dt>Finish</dt><dd>{spec.finishLabel}</dd></div>
                  <div><dt>Edging</dt><dd>{spec.edging}</dd></div>
                </dl>
                <label className="field">Label
                  <input value={assignment.label} onChange={(event) => updateSelected({ label: event.target.value })} />
                </label>
                <label className="field">Code
                  <input value={assignment.code} onChange={(event) => updateSelected({ code: event.target.value })} />
                </label>
                <label className="field">Finish
                  <select value={assignment.finish} onChange={(event) => updateSelected({ finish: event.target.value as Finish })}>
                    {FINISHES.map((finish) => <option key={finish} value={finish}>{finish}</option>)}
                  </select>
                </label>
                <label className="field">Texture scale
                  <input type="range" min={0.4} max={4} step={0.05} value={assignment.textureScale} onChange={(event) => updateSelected({ textureScale: Number(event.target.value) })} />
                </label>
                <label className="field">Texture rotation
                  <input type="range" min={0} max={180} step={1} value={assignment.textureRotation} onChange={(event) => updateSelected({ textureRotation: Number(event.target.value) })} />
                </label>
                <label className="field">Colour
                  <input type="color" value={assignment.color} onChange={(event) => updateSelected({ color: event.target.value, usePhotoTexture: false, texture: assignment.finish === 'woodgrain' ? 'wood' : 'micro' })} />
                </label>
              </div>
            ) : (
              <p className="muted">{selected ? 'This fixture keeps its own finish. Select a cabinet, counter, or backsplash to assign a material.' : 'Click a component in the model or list.'}</p>
            )}
          </section>
          <section>
            <header className="section-head">
              <h2>Components</h2>
              <div className="row">
                <button type="button" onClick={focusSelected}>Zoom</button>
                <button type="button" onClick={focusFull}>Full</button>
              </div>
            </header>
            <label className="field">
              Apply material to
              <select value={applyTarget} onChange={(event) => setApplyTarget(event.target.value as ApplyTarget)}>
                <option value="selected">Selected component</option>
                {GROUPS.map((group) => (
                  <option key={group.id} value={group.id}>{group.name}</option>
                ))}
              </select>
            </label>
            <div className="component-list">
              {grouped.map(({ group, items }) => (
                <div key={group}>
                  <h3>{group}</h3>
                  {items.map((item) => {
                    const assigned = combo.assignments[item.id]
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={selectedId === item.id ? 'comp active' : 'comp'}
                        onClick={() => select(item.id)}
                      >
                        <span className="swatch" style={{ background: assigned?.color ?? '#666' }} />
                        <span>{item.name}</span>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {tab === 'upload' && (
        <section>
          <header className="section-head">
            <h2>Upload</h2>
          </header>
          <div className="custom-form">
            <h3>Add Taco Code + Swatch</h3>
            <label className="field">Serial number
              <input value={customCode} onChange={(event) => setCustomCode(event.target.value)} placeholder="TH 053 AA" />
            </label>
            <label className="field">Name
              <input value={customName} onChange={(event) => setCustomName(event.target.value)} placeholder="Metro Grey" />
            </label>
            <label className="field">Swatch colour
              <input type="color" value={customColor} onChange={(event) => setCustomColor(event.target.value)} />
            </label>
            <button type="button" className="wide" onClick={() => customFileRef.current?.click()}>
              {customPhoto ? 'Replace reference photo' : 'Add reference photo'}
            </button>
            <input
              ref={customFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(event) => {
                void onCustomPhoto(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            {customPhoto && <img className="custom-preview" src={customPhoto} alt="Custom Taco swatch" />}
            <button type="button" className="wide primary" onClick={addCode}>Add Taco Code + Swatch</button>
            <p className="muted">Suffix sets the finish: AA solid matte, NT fine woodgrain, AC woodgrain, J or JG stone, TS … M PVC sheet.</p>
          </div>
          <div
            className={dragOver ? 'drop over' : 'drop'}
            onDragOver={(event) => { event.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileRef.current?.click()}
          >
            Drop JPG, PNG, or WebP samples here, or click to browse
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(event) => {
              if (event.target.files) void ingest(event.target.files)
              event.target.value = ''
            }}
          />
          <div className="swatch-list">
            {swatches.map((swatch) => {
              const match = findPresetById(swatch.matchId)
              return (
                <article key={swatch.id} className="swatch-card">
                  <img src={swatch.dataUrl} alt={swatch.name} />
                  <div>
                    <strong>{swatch.name}</strong>
                    <p>Dominant {swatch.dominant}</p>
                    <p>Closest match: {swatch.matchName}</p>
                    <div className="row">
                      <span className="swatch" style={{ background: swatch.dominant }} />
                      <span className="swatch" style={{ background: match?.color ?? '#888' }} />
                    </div>
                    <div className="row wrap">
                      <button type="button" onClick={() => applySwatch(swatch.id, 'photo')}>Apply photo</button>
                      <button type="button" onClick={() => applySwatch(swatch.id, 'match')}>Apply match</button>
                      <button type="button" onClick={() => applySwatch(swatch.id, 'color')}>Apply colour</button>
                      <button type="button" onClick={() => removeSwatch(swatch.id)}>Remove</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {tab === 'designs' && (
        <section>
          <header className="section-head">
            <h2>Saved designs</h2>
          </header>
          <div className="row">
            <input value={saveName} onChange={(event) => setSaveName(event.target.value)} />
            <button type="button" onClick={() => saveCurrent(saveName.trim() || 'Untitled')}>Save as Design</button>
          </div>
          <button
            type="button"
            className="wide"
            onClick={() => {
              void copySpec(combo).then((ok) => setStatus(ok ? 'Material spec copied' : 'Could not copy spec'))
            }}
          >
            Copy / export material spec
          </button>
          <div className="saved-list">
            {saved.map((item) => (
              <div key={item.id} className="saved-item">
                <strong>{item.name}</strong>
                <div className="row wrap">
                  <button type="button" onClick={() => loadSaved(item.id)}>Load</button>
                  <button type="button" onClick={() => loadSavedIntoSlot(item.id, 0)}>A</button>
                  <button type="button" onClick={() => loadSavedIntoSlot(item.id, 1)}>B</button>
                  <button type="button" onClick={() => loadSavedIntoSlot(item.id, 2)}>C</button>
                  <button type="button" onClick={() => deleteSaved(item.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </aside>
  )
}

function CatalogCard({ preset, onApply, onRemove }: { preset: MaterialPreset; onApply: () => void; onRemove?: () => void }) {
  return (
    <div className="preset-wrap">
      <button type="button" className="preset" onClick={onApply} title={`${preset.code} · ${preset.name}`}>
        <span
          className="swatch lg"
          style={{
            background: preset.color,
            backgroundImage: preset.textureUrl ? `url(${preset.textureUrl})` : undefined,
            backgroundSize: 'cover',
          }}
        />
        <span>
          <strong>{preset.code}{preset.badge ? <b className="badge">{preset.badge}</b> : null}</strong>
          <em>{preset.name}</em>
          <small>{preset.finishLabel ?? preset.finish}{preset.edging && preset.edging !== '—' ? ` · ${preset.edging}` : ''}</small>
        </span>
      </button>
      {onRemove && <button type="button" className="ghost" onClick={onRemove}>Remove</button>}
    </div>
  )
}

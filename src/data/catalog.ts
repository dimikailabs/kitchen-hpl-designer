import type { ComponentGroupId, KitchenComponent } from '../types'
import { LAYOUT, MAIN_X0, TALL, TALL_X0, mainDoorWidth } from './layout'

const doorW = mainDoorWidth()

function doorFocus(index: number, y: number): [number, number, number] {
  return [MAIN_X0 + doorW * (index + 0.5), y, 0.35]
}

export const COMPONENTS: KitchenComponent[] = [
  { id: 'lower-door-sink-l', name: 'Lower Door · Sink Left', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + 0.22, 0.46, 0.4], focusDistance: 1.3 },
  { id: 'lower-door-sink-r', name: 'Lower Door · Sink Right', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + 0.64, 0.46, 0.4], focusDistance: 1.3 },
  { id: 'lower-drawer-1', name: 'Cutlery Drawer · Upper', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2, 0.72, 0.4], focusDistance: 1.15 },
  { id: 'lower-drawer-2', name: 'Cutlery Drawer · Lower', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2, 0.56, 0.4], focusDistance: 1.15 },
  { id: 'lower-door-mid', name: 'Lower Door · Drawer Base', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2, 0.3, 0.4], focusDistance: 1.2 },
  { id: 'lower-door-stove-l', name: 'Lower Door · Stove Left', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW + 0.24, 0.46, 0.4], focusDistance: 1.3 },
  { id: 'lower-door-stove-r', name: 'Lower Door · Gas Cylinder', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + LAYOUT.mainW - 0.24, 0.46, 0.4], focusDistance: 1.3 },
  { id: 'lower-plinth', name: 'Plinth / Toe-kick', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + LAYOUT.mainW / 2, 0.05, 0.4], focusDistance: 1.6 },
  { id: 'lower-side-l', name: 'Lower Side Panel · Left', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0, 0.46, 0.1], focusDistance: 1.4 },
  { id: 'lower-side-r', name: 'Lower Side Panel · Right', group: 'Kabinet Bawah', hpl: true, focus: [MAIN_X0 + LAYOUT.mainW, 0.46, 0.1], focusDistance: 1.4 },
  { id: 'lower-carcass', name: 'Lower Carcass · Laminasi Dalam', group: 'Carcass / Interior', hpl: true, focus: [MAIN_X0 + LAYOUT.mainW / 2, 0.46, 0.1], focusDistance: 1.8 },
  { id: 'countertop', name: 'Top Table / Countertop', group: 'Top Table', hpl: true, focus: [MAIN_X0 + LAYOUT.mainW / 2, 0.88, 0.35], focusDistance: 1.7 },
  { id: 'sink', name: 'Black Inset Sink', group: 'Top Table', hpl: false, focus: [MAIN_X0 + 0.42, 0.86, 0.3], focusDistance: 1.1 },
  { id: 'faucet', name: 'Gooseneck Faucet', group: 'Top Table', hpl: false, focus: [MAIN_X0 + 0.42, 1.05, 0.2], focusDistance: 1.0 },
  { id: 'hob', name: '3-Burner Gas Hob', group: 'Top Table', hpl: false, focus: [MAIN_X0 + LAYOUT.mainW - 0.48, 0.9, 0.3], focusDistance: 1.15 },
  { id: 'backsplash', name: 'Backsplash', group: 'Backsplash', hpl: true, focus: [MAIN_X0 + LAYOUT.mainW / 2, 1.16, 0.1], focusDistance: 1.7 },
  { id: 'upper-door-1', name: 'Upper Door 1', group: 'Kabinet Atas', hpl: true, focus: doorFocus(0, 1.86), focusDistance: 1.15 },
  { id: 'upper-door-2', name: 'Upper Door 2', group: 'Kabinet Atas', hpl: true, focus: doorFocus(1, 1.86), focusDistance: 1.15 },
  { id: 'upper-door-3', name: 'Upper Door 3', group: 'Kabinet Atas', hpl: true, focus: doorFocus(2, 1.86), focusDistance: 1.15 },
  { id: 'upper-door-4', name: 'Upper Door 4', group: 'Kabinet Atas', hpl: true, focus: doorFocus(3, 1.86), focusDistance: 1.15 },
  { id: 'upper-door-5', name: 'Upper Door 5', group: 'Kabinet Atas', hpl: true, focus: doorFocus(4, 1.86), focusDistance: 1.15 },
  { id: 'upper-door-6', name: 'Upper Door 6', group: 'Kabinet Atas', hpl: true, focus: doorFocus(5, 1.86), focusDistance: 1.15 },
  { id: 'overhead-door-1', name: 'Overhead Door 1', group: 'Kabinet Atas', hpl: true, focus: doorFocus(0, 2.48), focusDistance: 1.15 },
  { id: 'overhead-door-2', name: 'Overhead Door 2', group: 'Kabinet Atas', hpl: true, focus: doorFocus(1, 2.48), focusDistance: 1.15 },
  { id: 'overhead-door-3', name: 'Overhead Door 3', group: 'Kabinet Atas', hpl: true, focus: doorFocus(2, 2.48), focusDistance: 1.15 },
  { id: 'overhead-door-4', name: 'Overhead Door 4', group: 'Kabinet Atas', hpl: true, focus: doorFocus(3, 2.48), focusDistance: 1.15 },
  { id: 'overhead-door-5', name: 'Overhead Door 5', group: 'Kabinet Atas', hpl: true, focus: doorFocus(4, 2.48), focusDistance: 1.15 },
  { id: 'overhead-door-6', name: 'Overhead Door 6', group: 'Kabinet Atas', hpl: true, focus: doorFocus(5, 2.48), focusDistance: 1.15 },
  { id: 'upper-carcass', name: 'Upper Carcass · Laminasi Dalam', group: 'Carcass / Interior', hpl: true, focus: [MAIN_X0 + LAYOUT.mainW / 2, 2.05, 0], focusDistance: 1.9 },
  { id: 'hood', name: '90 cm Cooker Hood', group: 'Kabinet Atas', hpl: false, focus: [MAIN_X0 + LAYOUT.mainW - 0.55, 1.5, 0.35], focusDistance: 1.3 },
  { id: 'tall-oh-1', name: 'Tall Overhead Door 1', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.15, 2.32, 0.35], focusDistance: 1.2 },
  { id: 'tall-oh-2', name: 'Tall Overhead Door 2', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.43, 2.32, 0.35], focusDistance: 1.2 },
  { id: 'tall-oh-3', name: 'Tall Overhead Door 3', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + LAYOUT.applianceW + 0.23, 2.32, 0.35], focusDistance: 1.25 },
  { id: 'tall-oh-4', name: 'Tall Overhead Door 4', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + LAYOUT.applianceW + 0.68, 2.32, 0.35], focusDistance: 1.25 },
  { id: 'tall-carcass', name: 'Tall Carcass · Laminasi Dalam', group: 'Carcass / Interior', hpl: true, focus: [TALL_X0 + 0.3, 2.3, 0.1], focusDistance: 1.8 },
  { id: 'tall-side-l', name: 'Tall Side Panel · Left', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0, 1.35, 0.1], focusDistance: 1.6 },
  { id: 'tall-divider', name: 'Tall Divider · Fridge', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + LAYOUT.applianceW, 1.35, 0.1], focusDistance: 1.6 },
  { id: 'tall-side-r', name: 'Tall Side Panel · Right', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + LAYOUT.applianceW + LAYOUT.fridgeW, 1.35, 0.1], focusDistance: 1.6 },
  { id: 'tall-shelf-top', name: 'Appliance Shelf · Top', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.29, TALL.topShelfY, 0.3], focusDistance: 1.1 },
  { id: 'tall-shelf-micro', name: 'Appliance Shelf · Under Microwave', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.29, TALL.shelfMicroY, 0.3], focusDistance: 1.1 },
  { id: 'tall-shelf-oven', name: 'Appliance Shelf · Under Oven', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.29, TALL.shelfOvenY, 0.3], focusDistance: 1.1 },
  { id: 'tall-shelf-1', name: 'Open Shelf · Upper', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.12, 0.92, 0.3], focusDistance: 1.0 },
  { id: 'tall-shelf-2', name: 'Open Shelf · Middle', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.12, 0.64, 0.3], focusDistance: 1.0 },
  { id: 'tall-shelf-3', name: 'Open Shelf · Lower', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.12, 0.36, 0.3], focusDistance: 1.0 },
  { id: 'tall-rack-divider', name: 'Shelf Bay Divider', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + TALL.rackW, 0.66, 0.3], focusDistance: 1.1 },
  { id: 'tall-plinth', name: 'Tall Plinth · Shelf Bay', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.12, 0.04, 0.25], focusDistance: 1.0 },
  { id: 'tall-back', name: 'Tall Niche Back Panel', group: 'Tall Cabinet', hpl: true, focus: [TALL_X0 + 0.29, 1.1, -0.2], focusDistance: 1.4 },
  { id: 'hinge-set', name: 'Soft-close Hinges', group: 'Interior Hardware', hpl: false, focus: [MAIN_X0 + 0.08, 0.7, 0.28], focusDistance: 0.9 },
  { id: 'drawer-rail', name: 'Drawer Rails', group: 'Interior Hardware', hpl: false, focus: [MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW / 2, 0.62, 0.2], focusDistance: 0.9 },
  { id: 'spice-rack', name: 'Sliding Spice Rack', group: 'Interior Hardware', hpl: false, focus: [MAIN_X0 + LAYOUT.mainW - 0.12, 0.4, 0.2], focusDistance: 0.9 },
  { id: 'dish-rack', name: 'Upper Dish Rack', group: 'Interior Hardware', hpl: false, focus: [MAIN_X0 + 0.4, 1.7, 0.15], focusDistance: 1.0 },
  { id: 'pullout-shelf', name: 'Pull-out Shelf', group: 'Interior Hardware', hpl: false, focus: [MAIN_X0 + LAYOUT.sinkW + LAYOUT.midW + 0.28, 0.32, 0.2], focusDistance: 1.0 },
  { id: 'microwave', name: 'Microwave Niche', group: 'Tall Cabinet', hpl: false, focus: [TALL_X0 + 0.29, TALL.microY, 0.3], focusDistance: 1.15 },
  { id: 'oven', name: 'Built-in Oven Niche', group: 'Tall Cabinet', hpl: false, focus: [TALL_X0 + 0.29, TALL.ovenY, 0.3], focusDistance: 1.15 },
  { id: 'dispenser', name: 'Water Dispenser', group: 'Tall Cabinet', hpl: false, focus: [TALL_X0 + 0.4, 0.55, 0.35], focusDistance: 1.2 },
  { id: 'fridge', name: 'Side-by-Side Fridge', group: 'Tall Cabinet', hpl: false, focus: [TALL_X0 + LAYOUT.applianceW + 0.45, TALL.fridgeH / 2, 0.4], focusDistance: 1.8 },
]

export const COMPONENT_BY_ID = Object.fromEntries(COMPONENTS.map((item) => [item.id, item])) as Record<string, KitchenComponent>

export const HPL_COMPONENT_IDS = COMPONENTS.filter((item) => item.hpl && item.id !== 'countertop' && item.id !== 'backsplash' && !item.id.includes('carcass')).map((item) => item.id)

export const CARCASS_IDS = ['lower-carcass', 'upper-carcass', 'tall-carcass']

export const GROUPS: { id: ComponentGroupId; name: string; ids: string[] }[] = [
  {
    id: 'all-lower-doors',
    name: 'All Lower Doors & Drawers',
    ids: ['lower-door-sink-l', 'lower-door-sink-r', 'lower-drawer-1', 'lower-drawer-2', 'lower-door-mid', 'lower-door-stove-l', 'lower-door-stove-r', 'lower-plinth', 'lower-side-l', 'lower-side-r'],
  },
  {
    id: 'all-upper-doors',
    name: 'All Upper Doors',
    ids: ['upper-door-1', 'upper-door-2', 'upper-door-3', 'upper-door-4', 'upper-door-5', 'upper-door-6'],
  },
  {
    id: 'all-overhead-doors',
    name: 'All Overhead Doors',
    ids: ['overhead-door-1', 'overhead-door-2', 'overhead-door-3', 'overhead-door-4', 'overhead-door-5', 'overhead-door-6', 'tall-oh-1', 'tall-oh-2', 'tall-oh-3', 'tall-oh-4'],
  },
  { id: 'top-table', name: 'Top Table', ids: ['countertop'] },
  { id: 'backsplash', name: 'Backsplash', ids: ['backsplash'] },
  {
    id: 'tall-cabinet',
    name: 'Tall Cabinet',
    ids: [
      'tall-oh-1', 'tall-oh-2', 'tall-oh-3', 'tall-oh-4',
      'tall-side-l', 'tall-divider', 'tall-side-r',
      'tall-shelf-top', 'tall-shelf-micro', 'tall-shelf-oven',
      'tall-shelf-1', 'tall-shelf-2', 'tall-shelf-3',
      'tall-rack-divider', 'tall-plinth', 'tall-back',
    ],
  },
  { id: 'carcass', name: 'Carcass / Laminasi Dalam', ids: CARCASS_IDS },
  {
    id: 'upper-hpl',
    name: 'Upper HPL',
    ids: [
      'upper-door-1', 'upper-door-2', 'upper-door-3', 'upper-door-4', 'upper-door-5', 'upper-door-6',
      'overhead-door-1', 'overhead-door-2', 'overhead-door-3', 'overhead-door-4', 'overhead-door-5', 'overhead-door-6',
      'tall-oh-1', 'tall-oh-2', 'tall-oh-3', 'tall-oh-4',
    ],
  },
  {
    id: 'lower-tall-hpl',
    name: 'Lower & Tall HPL',
    ids: [
      'lower-door-sink-l', 'lower-door-sink-r', 'lower-drawer-1', 'lower-drawer-2', 'lower-door-mid',
      'lower-door-stove-l', 'lower-door-stove-r', 'lower-plinth', 'lower-side-l', 'lower-side-r',
      'tall-side-l', 'tall-divider', 'tall-side-r',
      'tall-shelf-top', 'tall-shelf-micro', 'tall-shelf-oven',
      'tall-shelf-1', 'tall-shelf-2', 'tall-shelf-3',
      'tall-rack-divider', 'tall-plinth', 'tall-back',
    ],
  },
]

export const GROUP_BY_ID = Object.fromEntries(GROUPS.map((group) => [group.id, group])) as Record<ComponentGroupId, (typeof GROUPS)[number]>

export const COMPONENT_GROUPS_ORDER = ['Kabinet Bawah', 'Top Table', 'Backsplash', 'Kabinet Atas', 'Tall Cabinet', 'Carcass / Interior', 'Interior Hardware']

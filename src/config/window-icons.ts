import type { ServiceId } from '@/config/site'

export const windowIcons = [
  {
    id: 'double-hung',
    label: 'Double-hung',
    src: '/icons/windows/window-double-hung.jpg',
  },
  {
    id: 'casement',
    label: 'Casement',
    src: '/icons/windows/window-casement.jpg',
  },
  {
    id: 'slider',
    label: 'Slider',
    src: '/icons/windows/window-slider.jpg',
  },
  {
    id: 'bay',
    label: 'Bay',
    src: '/icons/windows/window-bay.jpg',
  },
  {
    id: 'picture',
    label: 'Picture',
    src: '/icons/windows/window-picture.jpg',
  },
  {
    id: 'arched',
    label: 'Arched',
    src: '/icons/windows/window-arched.jpg',
  },
  {
    id: 'awning',
    label: 'Awning',
    src: '/icons/windows/window-awning.jpg',
  },
  {
    id: 'french',
    label: 'French doors',
    src: '/icons/windows/window-french.jpg',
  },
  {
    id: 'screen',
    label: 'Screen',
    src: '/icons/windows/window-screen.jpg',
  },
  {
    id: 'storefront',
    label: 'Storefront',
    src: '/icons/windows/window-storefront.jpg',
  },
] as const

export const residentialWindowIcons = windowIcons.filter(
  (icon) => icon.id !== 'screen' && icon.id !== 'storefront',
)

export const screenTypeIcons = [
  {
    id: 'screen-square',
    label: 'Square',
    src: '/icons/windows/screen-square.jpg',
  },
  {
    id: 'screen-rectangle',
    label: 'Rectangle',
    src: '/icons/windows/screen-rectangle.jpg',
  },
  {
    id: 'screen-sliding-door',
    label: 'Sliding door',
    src: '/icons/windows/screen-sliding-door.jpg',
  },
  {
    id: 'screen-arch-half-moon',
    label: 'Half-moon arch',
    src: '/icons/windows/screen-arch-half-moon.jpg',
  },
] as const

export const gutterGuardProductImage = {
  src: '/images/gutter-guard-micromesh-product.jpg',
  alt: 'Micro-mesh gutter guard with stainless steel mesh and extruded aluminum rails.',
} as const

export const gutterGuardIllustrations = [
  {
    id: 'gutter-guard-tuck',
    label: 'Tuck and seat',
    src: '/icons/windows/gutter-guard-tuck.png',
  },
  {
    id: 'gutter-guard-fasten',
    label: 'Fasten the lip',
    src: '/icons/windows/gutter-guard-fasten.png',
  },
  {
    id: 'gutter-guard-corner',
    label: 'Corner miter',
    src: '/icons/windows/gutter-guard-corner.png',
  },
] as const

export const gutterTypeIcons = [
  {
    id: 'gutter-roofline-horizontal',
    label: 'Roofline run',
    src: '/icons/windows/gutter-roofline-horizontal.jpg',
  },
  {
    id: 'gutter-corner-downspout',
    label: 'Corner downspout',
    src: '/icons/windows/gutter-corner-downspout.jpg',
  },
  {
    id: 'gutter-dormer-side',
    label: 'Dormer gutters',
    src: '/icons/windows/gutter-dormer-side.jpg',
  },
] as const

export const holidayLightTypeIcons = [
  {
    id: 'holiday-roofline',
    label: 'A-frame',
    src: '/icons/windows/holiday-roofline.jpg',
  },
  {
    id: 'holiday-trees',
    label: 'Tree',
    src: '/icons/windows/holiday-trees.jpg',
  },
  {
    id: 'holiday-trim',
    label: 'Reindeer',
    src: '/icons/windows/holiday-trim.jpg',
  },
  {
    id: 'holiday-accent',
    label: 'Candy cane',
    src: '/icons/windows/holiday-accent.jpg',
  },
] as const

export const solarTypeIcons = [
  {
    id: 'solar-ground',
    label: 'Ground mount',
    src: '/icons/windows/solar-ground.jpg',
  },
  {
    id: 'solar-pitched',
    label: 'Pitched panel',
    src: '/icons/windows/solar-pitched.jpg',
  },
] as const

export const commercialWindowIcons = [
  {
    id: 'commercial-entry-surround',
    label: 'Entry surround',
    src: '/icons/windows/commercial-entry-surround.jpg',
  },
  {
    id: 'commercial-storefront-full',
    label: 'Full storefront',
    src: '/icons/windows/commercial-storefront-full.jpg',
  },
  {
    id: 'commercial-office-partition',
    label: 'Office partitions',
    src: '/icons/windows/commercial-office-partition.jpg',
  },
  {
    id: 'commercial-ribbon-windows',
    label: 'Ribbon windows',
    src: '/icons/windows/commercial-ribbon-windows.jpg',
  },
] as const

export const serviceWindowIcons: Record<ServiceId, string> = {
  residential: '/icons/windows/icon-home.jpg',
  commercial: '/icons/windows/icon-shop.jpg',
  screens: '/icons/windows/window-screen.jpg',
  gutters: '/icons/windows/icon-gutter.jpg',
  'gutter-guards': '/icons/windows/icon-gutter-guard.png',
  solar: '/icons/windows/icon-solar.jpg',
  'holiday-lights': '/icons/windows/icon-holiday-lights.jpg',
}

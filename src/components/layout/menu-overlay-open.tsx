import { createContext, useContext } from 'react'

export const MenuOverlayOpenContext = createContext(false)

export function useMenuOverlayOpen() {
  return useContext(MenuOverlayOpenContext)
}
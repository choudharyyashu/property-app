import { useState, useEffect } from 'react';

let drawerOpen = false;
let currentActiveMenu = 'Overview';
const listeners = new Set<(isOpen: boolean) => void>();
const menuListeners = new Set<(menu: string) => void>();

export const drawerStore = {
  isOpen: () => drawerOpen,
  open: (menu?: string) => {
    drawerOpen = true;
    if (menu) currentActiveMenu = menu;
    listeners.forEach((l) => l(true));
  },
  close: () => {
    drawerOpen = false;
    listeners.forEach((l) => l(false));
  },
  toggle: () => {
    drawerOpen = !drawerOpen;
    listeners.forEach((l) => l(drawerOpen));
  },
  getActiveMenu: () => currentActiveMenu,
  setActiveMenu: (menu: string) => {
    currentActiveMenu = menu;
    menuListeners.forEach((l) => l(menu));
  },
};

export function useGlobalDrawer(): [boolean, (open: boolean) => void] {
  const [isOpen, setIsOpen] = useState(drawerOpen);

  useEffect(() => {
    const l = (v: boolean) => setIsOpen(v);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  return [isOpen, (v: boolean) => (v ? drawerStore.open() : drawerStore.close())];
}

export function useActiveDrawerMenu(): [string, (menu: string) => void] {
  const [activeMenu, setActiveMenu] = useState(currentActiveMenu);

  useEffect(() => {
    const l = (m: string) => setActiveMenu(m);
    menuListeners.add(l);
    return () => {
      menuListeners.delete(l);
    };
  }, []);

  return [activeMenu, (m: string) => drawerStore.setActiveMenu(m)];
}

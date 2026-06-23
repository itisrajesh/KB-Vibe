import React, { createContext, useCallback, useContext, useState } from "react";

interface NavContextValue {
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const NavContext = createContext<NavContextValue>({
  drawerOpen: false,
  openDrawer: () => {},
  closeDrawer: () => {},
});

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  return (
    <NavContext.Provider value={{ drawerOpen, openDrawer, closeDrawer }}>
      {children}
    </NavContext.Provider>
  );
}

export function useNav() {
  return useContext(NavContext);
}

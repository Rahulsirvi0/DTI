// src/context/MenuContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMenuItems, subscribeToMenuChanges } from '../services/menuService';

const MenuContext = createContext();

export const useMenu = () => useContext(MenuContext);

export const MenuProvider = ({ children }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load menu items
  const loadMenuItems = useCallback(async () => {
    try {
      const items = await getMenuItems();
      setMenuItems(Array.isArray(items) ? items : []);
    } catch (error) {
      console.error('Failed to load menu items:', error);
      setMenuItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh menu (called after updates)
  const refreshMenu = useCallback(async () => {
    try {
      const items = await getMenuItems();
      const normalizedItems = Array.isArray(items) ? items : [];
      setMenuItems(normalizedItems);
      return normalizedItems;
    } catch (error) {
      console.error('Failed to refresh menu items:', error);
      setMenuItems([]);
      return [];
    }
  }, []);

  useEffect(() => {
  let isMounted = true; // to prevent memory leaks

  loadMenuItems();

  const unsubscribe = subscribeToMenuChanges(async () => {
    if (isMounted) {
      await refreshMenu();
    }
  });

  return () => {
    isMounted = false;
    if (unsubscribe) unsubscribe();
  };
}, []); // remove loadMenuItems and refreshMenu from deps

  return (
    <MenuContext.Provider value={{ menuItems, loading, refreshMenu, setMenuItems }}>
      {children}
    </MenuContext.Provider>
  );
};
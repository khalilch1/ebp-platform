import React, { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addToCart = useCallback((article, quantite = 1) => {
    setItems(prev => {
      const existing = prev.find(i => i.Reference === article.Reference);
      if (existing) {
        return prev.map(i =>
          i.Reference === article.Reference
            ? { ...i, quantite: i.quantite + quantite }
            : i
        );
      }
      return [...prev, { ...article, quantite }];
    });
  }, []);

  const updateQuantite = useCallback((reference, quantite) => {
    if (quantite <= 0) {
      setItems(prev => prev.filter(i => i.Reference !== reference));
    } else {
      setItems(prev =>
        prev.map(i => i.Reference === reference ? { ...i, quantite } : i)
      );
    }
  }, []);

  const removeFromCart = useCallback((reference) => {
    setItems(prev => prev.filter(i => i.Reference !== reference));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalHT = items.reduce((sum, i) => sum + i.PrixVente * i.quantite, 0);
  const totalTVA = items.reduce((sum, i) => sum + i.PrixVente * i.quantite * (i.TauxTVA / 100), 0);
  const totalTTC = totalHT + totalTVA;
  const nbArticles = items.reduce((sum, i) => sum + i.quantite, 0);

  return (
    <CartContext.Provider value={{
      items, addToCart, updateQuantite, removeFromCart, clearCart,
      totalHT, totalTVA, totalTTC, nbArticles,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

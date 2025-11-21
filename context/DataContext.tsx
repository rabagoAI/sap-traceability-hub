
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { RawMovement, ItemStock, Alert, MovementType } from '../types';

type Currency = 'EUR' | 'USD';

interface DataContextType {
  movements: RawMovement[];
  inventory: ItemStock[];
  alerts: Alert[];
  currency: Currency;
  toggleCurrency: () => void;
  formatMoney: (amount: number) => string;
  addMovements: (newMovements: RawMovement[]) => void;
  updateItemSettings: (itemCode: string, settings: Partial<ItemStock>) => void;
  resetData: () => void;
  isLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const EXCHANGE_RATE_EUR_TO_USD = 1.08; // Tasa fija demo

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [movements, setMovements] = useState<RawMovement[]>([]);
  const [inventory, setInventory] = useState<ItemStock[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [currency, setCurrency] = useState<Currency>('EUR');
  const [isLoading, setIsLoading] = useState(false);

  // Load data
  useEffect(() => {
    const savedMovements = localStorage.getItem('sap_movements');
    const savedInventory = localStorage.getItem('sap_inventory');
    const savedCurrency = localStorage.getItem('sap_currency');
    
    if (savedMovements) setMovements(JSON.parse(savedMovements));
    if (savedInventory) setInventory(JSON.parse(savedInventory));
    if (savedCurrency) setCurrency(savedCurrency as Currency);
  }, []);

  const toggleCurrency = () => {
    const newCurrency = currency === 'EUR' ? 'USD' : 'EUR';
    setCurrency(newCurrency);
    localStorage.setItem('sap_currency', newCurrency);
  };

  const formatMoney = (amount: number): string => {
    let value = amount;
    let locale = 'es-ES';
    let currencyCode = 'EUR';

    if (currency === 'USD') {
      value = amount * EXCHANGE_RATE_EUR_TO_USD;
      locale = 'en-US';
      currencyCode = 'USD';
    }

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: 2
    }).format(value);
  };

  const recalculateInventory = useCallback((movs: RawMovement[], currentInv: ItemStock[]) => {
    setIsLoading(true);
    const itemMap = new Map<string, ItemStock>();

    // Preservar configuraciones de usuario
    currentInv.forEach(item => {
      itemMap.set(item.itemCode, {
        ...item,
        totalIn: 0,
        totalOut: 0,
        currentStock: 0,
        totalValue: 0
      });
    });

    movs.forEach(m => {
      if (!itemMap.has(m.itemCode)) {
        itemMap.set(m.itemCode, {
          itemCode: m.itemCode,
          description: m.description,
          group: m.group || 'General',
          totalIn: 0,
          totalOut: 0,
          currentStock: 0,
          avgCost: 0,
          totalValue: 0,
          minStock: 10, 
          coverageDays: 30, 
          lastTransactionDate: m.date
        });
      }
      
      const item = itemMap.get(m.itemCode)!;
      
      if (m.type === MovementType.IN) {
        item.totalIn += m.quantity;
        item.currentStock += m.quantity;
        
        // Calcular coste promedio ponderado
        const currentVal = item.avgCost * (item.currentStock - m.quantity);
        const incomingVal = m.price * m.quantity;
        // Evitar división por cero
        item.avgCost = item.currentStock > 0 ? (currentVal + incomingVal) / item.currentStock : m.price;
      } else {
        item.totalOut += m.quantity;
        item.currentStock -= m.quantity;
      }
      
      item.totalValue = item.currentStock * item.avgCost;
      if (m.description && m.description.length > item.description.length) item.description = m.description;
      item.lastTransactionDate = m.date; 
    });

    const newInventory = Array.from(itemMap.values());
    setInventory(newInventory);
    
    // Generar Alertas
    const newAlerts: Alert[] = [];
    newInventory.forEach(item => {
      if (item.currentStock < item.minStock) {
        newAlerts.push({
          id: Math.random().toString(36),
          type: 'critical',
          message: `Stock Bajo: ${item.description} (${item.currentStock}) inferior al mínimo (${item.minStock})`,
          itemCode: item.itemCode,
          date: new Date().toISOString()
        });
      }
    });
    setAlerts(newAlerts);

    localStorage.setItem('sap_movements', JSON.stringify(movs));
    localStorage.setItem('sap_inventory', JSON.stringify(newInventory));
    setIsLoading(false);
  }, []);

  const addMovements = (newMovements: RawMovement[]) => {
    const combined = [...movements, ...newMovements];
    setMovements(combined);
    recalculateInventory(combined, inventory);
  };

  const updateItemSettings = (itemCode: string, settings: Partial<ItemStock>) => {
    const updatedInventory = inventory.map(item => 
      item.itemCode === itemCode ? { ...item, ...settings } : item
    );
    setInventory(updatedInventory);
    localStorage.setItem('sap_inventory', JSON.stringify(updatedInventory));
    recalculateInventory(movements, updatedInventory);
  };

  const resetData = () => {
    setMovements([]);
    setInventory([]);
    setAlerts([]);
    localStorage.removeItem('sap_movements');
    localStorage.removeItem('sap_inventory');
  };

  return (
    <DataContext.Provider value={{ 
      movements, inventory, alerts, currency, 
      toggleCurrency, formatMoney, 
      addMovements, updateItemSettings, resetData, isLoading 
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};

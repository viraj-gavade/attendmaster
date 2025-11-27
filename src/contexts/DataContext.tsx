'use client';

import { createContext, useContext, useState, useCallback } from 'react';

interface DataContextType {
  refreshTrigger: number;
  refreshData: () => void;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refreshData = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  return (
    <DataContext.Provider value={{ refreshTrigger, refreshData }}>
      {children}
    </DataContext.Provider>
  );
}

export function useDataRefresh() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useDataRefresh must be used within a DataProvider');
  }
  return context;
}
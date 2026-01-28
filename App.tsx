
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppData, Item, Facility, HistoryRecord, ItemCondition, ItemStatus, AppSettings } from './types';
import { loadData, saveData } from './services/db';

import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import ItemList from './views/ItemList';
import ItemDetail from './views/ItemDetail';
import ItemForm from './views/ItemForm';
import FacilityList from './views/FacilityList';
import ScanScreen from './views/ScanScreen';
import Settings from './views/Settings';

const App: React.FC = () => {
  const [data, setData] = useState<AppData>(loadData());

  useEffect(() => {
    saveData(data);
    const root = window.document.documentElement;
    
    // Always light mode
    root.classList.remove('dark');

    // Direction/Language Handling
    if (data.settings?.language === 'ar') {
      root.setAttribute('dir', 'rtl');
      root.setAttribute('lang', 'ar');
    } else {
      root.setAttribute('dir', 'ltr');
      root.setAttribute('lang', 'en');
    }
  }, [data]);

  const addItem = (itemBase: Omit<Item, 'id' | 'dateAdded' | 'lastUpdated'>) => {
    const newItem: Item = {
      ...itemBase,
      id: crypto.randomUUID(),
      dateAdded: Date.now(),
      lastUpdated: Date.now(),
    };
    
    const newHistory: HistoryRecord = {
      id: crypto.randomUUID(),
      itemId: newItem.id,
      type: 'CREATION',
      newValue: 'Initial Registry',
      timestamp: Date.now(),
    };

    setData(prev => ({
      ...prev,
      items: [newItem, ...prev.items],
      history: [newHistory, ...prev.history]
    }));
    return true;
  };

  const updateItem = (id: string, updates: Partial<Item & { note?: string }>) => {
    const { note, ...actualUpdates } = updates;
    
    setData(prev => {
      const item = prev.items.find(i => i.id === id);
      if (!item) return prev;

      const updatedItems = prev.items.map(i => 
        i.id === id ? { ...i, ...actualUpdates, lastUpdated: Date.now() } : i
      );

      const newHistoryRecords: HistoryRecord[] = [];
      
      if (actualUpdates.facilityId && actualUpdates.facilityId !== item.facilityId) {
        newHistoryRecords.push({
          id: crypto.randomUUID(),
          itemId: id,
          type: 'LOCATION',
          oldValue: prev.facilities.find(f => f.id === item.facilityId)?.name || 'Unknown',
          newValue: prev.facilities.find(f => f.id === actualUpdates.facilityId)?.name || 'New Location',
          timestamp: Date.now(),
          note
        });
      }

      if (actualUpdates.condition && actualUpdates.condition !== item.condition) {
        newHistoryRecords.push({
          id: crypto.randomUUID(),
          itemId: id,
          type: 'CONDITION',
          oldValue: item.condition,
          newValue: actualUpdates.condition,
          timestamp: Date.now(),
          note
        });
      }

      if (actualUpdates.status && actualUpdates.status !== item.status) {
        newHistoryRecords.push({
          id: crypto.randomUUID(),
          itemId: id,
          type: 'STATUS',
          oldValue: item.status,
          newValue: actualUpdates.status,
          timestamp: Date.now(),
          note
        });
      }

      if (note && newHistoryRecords.length === 0) {
        newHistoryRecords.push({
          id: crypto.randomUUID(),
          itemId: id,
          type: 'NOTE',
          newValue: 'Note added',
          timestamp: Date.now(),
          note
        });
      }

      return {
        ...prev,
        items: updatedItems,
        history: [...newHistoryRecords, ...prev.history]
      };
    });
    return true;
  };

  const deleteItem = (id: string) => {
    setData(prev => ({
      ...prev,
      items: prev.items.filter(i => i.id !== id),
      history: prev.history.filter(h => h.itemId !== id)
    }));
  };

  const addFacility = (name: string, location: string) => {
    const newFacility: Facility = {
      id: crypto.randomUUID(),
      name,
      location
    };
    setData(prev => ({
      ...prev,
      facilities: [...prev.facilities, newFacility]
    }));
  };

  const deleteFacility = (id: string) => {
    setData(prev => ({
      ...prev,
      facilities: prev.facilities.filter(f => f.id !== id)
    }));
  };

  const importData = (newData: AppData) => {
    setData(prev => ({
      ...newData,
      settings: prev.settings
    }));
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setData(prev => ({
      ...prev,
      settings: {
        language: prev.settings?.language || 'en',
        ...updates
      }
    }));
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/scan" element={<ScanScreen data={data} />} />
        <Route path="*" element={
          <Layout data={data}>
            <Routes>
              <Route path="/" element={<Dashboard data={data} />} />
              <Route path="/items" element={<ItemList data={data} />} />
              <Route path="/items/new" element={<ItemForm data={data} addItem={addItem} updateItem={updateItem} />} />
              <Route path="/items/edit/:id" element={<ItemForm data={data} addItem={addItem} updateItem={updateItem} />} />
              <Route path="/items/:id" element={<ItemDetail data={data} updateItem={updateItem} deleteItem={deleteItem} />} />
              <Route path="/facilities" element={<FacilityList data={data} addFacility={addFacility} deleteFacility={deleteFacility} />} />
              <Route path="/settings" element={<Settings data={data} updateSettings={updateSettings} importData={importData} />} />
              <Route path="/transfer/:id" element={<ItemForm data={data} addItem={addItem} updateItem={updateItem} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;


import { AppData, Item, Facility, HistoryRecord, ItemCondition, ItemStatus } from '../types';

const STORAGE_KEY = 'scantrack_pro_data';

const initialData: AppData = {
  items: [
    {
      id: '1',
      name: 'MacBook Pro 16"',
      category: 'Electronics',
      barcode: 'MAC-8892-01',
      serialNumber: 'MAC-8892-01',
      condition: ItemCondition.GOOD,
      status: ItemStatus.ASSIGNED,
      facilityId: 'f1',
      dateAdded: Date.now() - 86400000 * 30,
      lastUpdated: Date.now() - 86400000 * 2,
    },
    {
      id: '2',
      name: 'Cisco Router 4331',
      category: 'Network',
      barcode: 'CIS-9921-X',
      serialNumber: 'CIS-9921-X',
      condition: ItemCondition.DAMAGED,
      status: ItemStatus.UNDER_REPAIR,
      facilityId: 'f2',
      dateAdded: Date.now() - 86400000 * 10,
      lastUpdated: Date.now(),
    }
  ],
  facilities: [
    { id: 'f1', name: 'Main Headquarters', location: 'San Francisco, CA' },
    { id: 'f2', name: 'West Warehouse', location: 'Reno, NV' },
    { id: 'f3', name: 'Repair Center', location: 'Austin, TX' }
  ],
  history: [
    { id: 'h1', itemId: '1', type: 'CREATION', newValue: 'Initial Entry', timestamp: Date.now() - 86400000 * 30 },
    { id: 'h2', itemId: '2', type: 'CONDITION', oldValue: 'Good', newValue: 'Damaged', timestamp: Date.now() - 86400000 * 1, note: 'Dropped in transit' }
  ],
  settings: {
    language: 'en'
  }
};

export const loadData = (): AppData => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return initialData;
  try {
    const parsed = JSON.parse(stored);
    if (!parsed.settings) {
      parsed.settings = { language: 'en' };
    }
    return parsed;
  } catch (e) {
    return initialData;
  }
};

export const saveData = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

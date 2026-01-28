
export enum ItemCondition {
  GOOD = 'Good',
  DAMAGED = 'Damaged',
  REPAIRED = 'Repaired'
}

export enum ItemStatus {
  IN_STOCK = 'In Stock',
  ASSIGNED = 'Assigned to Facility',
  UNDER_REPAIR = 'Under Repair'
}

export interface HistoryRecord {
  id: string;
  itemId: string;
  type: 'LOCATION' | 'CONDITION' | 'STATUS' | 'CREATION' | 'NOTE';
  oldValue?: string;
  newValue?: string;
  timestamp: number;
  note?: string;
}

export interface Facility {
  id: string;
  name: string;
  location: string;
}

export interface Item {
  id: string;
  name: string;
  category: string;
  barcode: string;
  serialNumber: string;
  condition: ItemCondition;
  status: ItemStatus;
  facilityId: string;
  dateAdded: number;
  lastUpdated: number;
}

export interface AppSettings {
  language: 'en' | 'ar';
}

export interface AppData {
  items: Item[];
  facilities: Facility[];
  history: HistoryRecord[];
  settings?: AppSettings;
}

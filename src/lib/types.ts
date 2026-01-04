import type { Timestamp } from 'firebase/firestore';

export type UserProfile = {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'user' | 'admin';
};

export type Bin = {
  id: string;
  name: string; // e.g. "MG Road, Bengaluru"
  location: {
    lat: number;
    lng: number;
  };
  wasteLevel: number;
  status: 'Empty' | 'Half' | 'Full';
  lastUpdated: Timestamp;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: Timestamp;
};

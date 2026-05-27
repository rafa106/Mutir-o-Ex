export interface Region {
  id: string;
  name: string;
  description: string;
  iconName: string; // Resolves to Lucide icon string
}

export interface City {
  id: string;
  regionId: string;
  name: string;
  country: string;
  description: string;
  imageUrl?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface Mutirao {
  id: string;
  cityId: string;
  title: string;
  description: string;
  category: 'Environment' | 'Social' | 'Urban' | 'Solidarity' | 'Education' | 'Other';
  date: string;
  time: string;
  locationName: string;
  organizer: string;
  contact: string;
  participantsCount: number;
  maxParticipants?: number;
  isRegistered?: boolean; // dynamic for current user
  coordinates?: {
    lat: number;
    lng: number;
  };
}

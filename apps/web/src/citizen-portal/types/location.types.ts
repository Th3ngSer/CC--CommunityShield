export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MapZone extends Coordinates {
  id: string;
  category: 'Danger Zone' | 'Safe Shelter' | 'Watch Advisory';
  title: string;
  metricLabel: string;
  description: string;
}

export interface Activity {
  id: string;
  title: string;
}

export interface Module {
  id: number;
  title: string;
  docUrl: string;
  slideUrl: string;
  thumbnail?: string;
  description?: string;
  activities?: Activity[];  // ✅ ADD THIS
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  role: 'admin' | 'user';
  created_at: string;
}

export interface TransportTicket {
  id: string;
  user_id: string;
  type: 'bus' | 'metro' | 'tram';
  price: number;
  expires_at: string;
  qr_code: string;
  status: 'active' | 'expired' | 'used';
  created_at: string;
}

export interface ParkingPayment {
  id: string;
  user_id: string;
  zone: string;
  license_plate: string;
  duration_hours: number;
  amount: number;
  expires_at: string;
  status: 'active' | 'expired';
  created_at: string;
}

export interface UtilityBill {
  id: string;
  user_id: string;
  type: 'electricity' | 'gas' | 'water' | 'heating';
  amount: number;
  due_date: string;
  status: 'pending' | 'paid' | 'overdue';
  account_number: string;
  created_at: string;
}

export interface MapLocation {
  id: string;
  name: string;
  type: 'shelter' | 'cnap' | 'hospital' | 'school' | 'parking' | 'transport_stop';
  latitude: number;
  longitude: number;
  address: string;
  description?: string;
  phone?: string;
  working_hours?: string;
  website?: string;
  capacity?: number;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface Petition {
  id: string;
  title: string;
  description: string;
  author_id: string;
  votes_count: number;
  target_votes: number;
  status: 'draft' | 'active' | 'completed' | 'rejected';
  category: string;
  deadline: string;
  created_at: string;
  updated_at: string;
}

export interface PetitionVote {
  id: string;
  petition_id: string;
  user_id: string;
  created_at: string;
}

export interface TransportRoute {
  id: string;
  route_number: string;
  route_name: string;
  transport_type: 'bus' | 'trolleybus' | 'marshrutka' | 'tram';
  start_point: string;
  end_point: string;
  distance_km: number;
  duration_minutes: number;
  price: number;
  color: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TransportStop {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  stop_type: 'bus' | 'trolleybus' | 'marshrutka' | 'tram' | 'mixed';
  has_shelter: boolean;
  has_bench: boolean;
  accessibility: boolean;
  is_active: boolean;
  created_at: string;
}

export interface RouteSchedule {
  id: string;
  route_id: string;
  day_type: 'weekday' | 'saturday' | 'sunday' | 'holiday';
  departure_time: string;
  is_active: boolean;
  created_at: string;
}

export interface ParkingZone {
  id: string;
  name: string;
  zone_code: string;
  address: string;
  latitude: number;
  longitude: number;
  total_spaces: number;
  available_spaces: number;
  is_paid: boolean;
  hourly_rate: number;
  max_duration_hours: number;
  working_hours: string;
  payment_methods: string[];
  features: string[];
  zone_type: 'street' | 'lot' | 'garage' | 'underground';
  description?: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserVehicle {
  id: string;
  user_id: string;
  brand: string;
  model?: string;
  license_plate: string;
  color?: string;
  year?: number;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPaymentMethod {
  id: string;
  user_id: string;
  card_number: string; // Masked format: **** **** **** 1234
  card_holder_name: string;
  expiry_month: number;
  expiry_year: number;
  bank_name?: string;
  card_type: 'visa' | 'mastercard' | 'maestro' | 'american_express';
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserDocument {
  id: string;
  user_id: string;
  document_type: string;
  document_number?: string;
  issue_date?: string;
  expiry_date?: string;
  issuing_authority?: string;
  file_url?: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialStatus {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  benefits?: string;
  is_active: boolean;
  created_at: string;
}

export interface UserSocialStatus {
  id: string;
  user_id: string;
  status_id: string;
  verified: boolean;
  verification_document_id?: string;
  created_at: string;
  social_statuses?: SocialStatus;
}

export interface Module {
  id: string;
  name: string;
  slug: string;
  icon: string;
  color: string;
  is_active: boolean;
  order: number;
  created_at: string;
}
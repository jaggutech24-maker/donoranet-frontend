export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type ReliabilityLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export type DonorStatus = 'AVAILABLE' | 'BUSY' | 'COMMITTED' | 'OFFLINE' | 'CRITICAL';

export type EmergencyStatus = 'PENDING' | 'ACTIVE' | 'MATCHED' | 'IN_TRANSIT' | 'COMPLETED' | 'FAILED';

export type UserRole = 'DONOR' | 'HOSPITAL' | 'ADMIN';

export interface Location {
  lat: number;
  lng: number;
  address: string;
  city: string;
}

export interface ReliabilityScore {
  score: number; // 0-100
  level: ReliabilityLevel;
  responseRate: number; // percentage
  completionRate: number; // percentage
  avgResponseTime: number; // minutes
  totalDonations: number;
  lastActive: Date;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  earnedAt: Date;
  rarity: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
}

export interface Donor {
  id: string;
  name: string;
  bloodType: BloodType;
  location: Location;
  status: DonorStatus;
  reliability: ReliabilityScore;
  points: number;
  badges: Badge[];
  lastDonationDate: Date | null;
  cooldownEnds: Date | null;
  isVerified: boolean;
  phone: string;
  matchScore?: number;
  distance?: number;
  eta?: number;
  isBackup?: boolean;
  commitmentTime?: Date;
}

export interface Hospital {
  id: string;
  name: string;
  location: Location;
  isVerified: boolean;
  activeRequests: number;
  inventory: BloodInventory[];
  rating: number;
}

export interface BloodInventory {
  bloodType: BloodType;
  units: number;
  criticalThreshold: number;
  lastUpdated: Date;
}

export interface EmergencyRequest {
  id: string;
  hospitalId: string;
  hospitalName: string;
  hospitalLocation: Location;
  bloodType: BloodType;
  unitsNeeded: number;
  urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  status: EmergencyStatus;
  createdAt: Date;
  matchedDonors: Donor[];
  primaryDonor: Donor | null;
  backupDonors: Donor[];
  searchRadius: number;
  notes: string;
  patientAge?: number;
  patientCondition?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  message: string;
  timestamp: Date;
  type: 'TEXT' | 'STATUS_UPDATE' | 'SYSTEM';
}

export interface Notification {
  id: string;
  type: 'EMERGENCY' | 'MATCH' | 'STATUS' | 'BADGE' | 'WARNING';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
}

export interface AnalyticsData {
  livesSaved: number;
  avgResponseTime: number;
  successRate: number;
  activeRequests: number;
  availableDonors: number;
  totalDonors: number;
  todayRequests: number;
  todaySuccess: number;
}

export interface LeaderboardEntry {
  rank: number;
  donor: Donor;
  monthlyDonations: number;
  impactScore: number;
}

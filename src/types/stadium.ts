// Stadium Management Types

export interface Stadium {
  id: string;
  name: string;
  nameEn: string;
  code: string;
  type: "football" | "multi-purpose" | "training";
  status: "active" | "inactive" | "maintenance";
  capacity: number;
  area: number; // in square meters
  location: {
    address: string;
    city: string;
    district: string;
    postalCode: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  contact: {
    phone: string;
    email: string;
    manager: string;
    managerPhone: string;
  };
  facilities: StadiumFacility[];
  dimensions: {
    length: number; // in meters
    width: number; // in meters
    grassType: string;
    drainage: boolean;
    lighting: boolean;
  };
  operatingHours: {
    opening: string;
    closing: string;
    days: string[];
  };
  pricing: {
    hourlyRate: number;
    dailyRate: number;
    monthlyRate: number;
    specialEventsRate: number;
  };
  images: string[];
  documents: {
    license: string;
    insurance: string;
    safetyCertificate: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface StadiumFacility {
  id: string;
  name: string;
  type: "dressing-room" | "showers" | "parking" | "stands" | "lighting" | "scoreboard" | "other";
  capacity?: number;
  status: "available" | "unavailable" | "maintenance";
  description: string;
}

export interface Coach {
  id: string;
  name: string;
  nameEn: string;
  nationalId: string;
  phone: string;
  email: string;
  specialization: CoachSpecialization;
  experience: number; // in years
  certifications: CoachCertification[];
  status: "active" | "inactive" | "on-leave";
  rating: number; // 1-5
  hourlyRate: number;
  availability: CoachAvailability[];
  assignedStadiums: string[]; // stadium IDs
  bio: string;
  image?: string;
  joinDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CoachSpecialization {
  id: string;
  name: string;
  nameEn: string;
  category: "football" | "fitness" | "physical-training" | "goalkeeper" | "tactical";
}

export interface CoachCertification {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate: string;
  level: string;
  documentUrl?: string;
}

export interface CoachAvailability {
  day: string; // "sunday", "monday", etc.
  startTime: string;
  endTime: string;
  status: "available" | "busy" | "unavailable";
}

export interface Subscription {
  id: string;
  customerId: string;
  stadiumId: string;
  coachId?: string;
  type: SubscriptionType;
  status: SubscriptionStatus;
  duration: {
    startDate: string;
    endDate: string;
    totalSessions: number;
    usedSessions: number;
  };
  pricing: {
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    currency: string;
  };
  schedule: SubscriptionSchedule[];
  participants: SubscriptionParticipant[];
  paymentMethod: "cash" | "card" | "bank-transfer" | "online";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionType {
  id: string;
  name: string;
  nameEn: string;
  category: "individual" | "group" | "team" | "corporate";
  duration: "monthly" | "quarterly" | "yearly" | "custom";
  includedServices: string[];
  maxParticipants: number;
  basePrice: number;
}

export interface SubscriptionStatus {
  current: "active" | "expired" | "suspended" | "cancelled" | "pending";
  reason?: string;
  lastUpdated: string;
}

export interface SubscriptionSchedule {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  stadiumId: string;
  coachId?: string;
  recurring: boolean;
}

export interface SubscriptionParticipant {
  id: string;
  name: string;
  nationalId: string;
  age: number;
  phone: string;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  medicalConditions?: string;
  photo?: string;
}

export interface StadiumSpace {
  id: string;
  stadiumId: string;
  name: string;
  type: SpaceType;
  area: number; // in square meters
  capacity: number;
  status: "available" | "occupied" | "maintenance" | "reserved";
  equipment: SpaceEquipment[];
  pricing: {
    hourlyRate: number;
    dailyRate: number;
  };
  availability: SpaceAvailability[];
  images: string[];
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface SpaceType {
  id: string;
  name: string;
  nameEn: string;
  category: "field" | "dressing-room" | "meeting-room" | "gym" | "storage" | "parking" | "other";
}

export interface SpaceEquipment {
  id: string;
  name: string;
  quantity: number;
  status: "available" | "damaged" | "maintenance";
  lastMaintenance?: string;
}

export interface SpaceAvailability {
  date: string;
  timeSlots: TimeSlot[];
}

export interface TimeSlot {
  startTime: string;
  endTime: string;
  status: "available" | "booked" | "blocked";
  bookedBy?: string;
  notes?: string;
}

export interface StadiumBooking {
  id: string;
  stadiumId: string;
  spaceId?: string;
  customerId: string;
  coachId?: string;
  type: "training" | "match" | "event" | "maintenance";
  status: BookingStatus;
  schedule: {
    date: string;
    startTime: string;
    endTime: string;
    duration: number; // in hours
  };
  participants: number;
  pricing: {
    basePrice: number;
    additionalFees: number;
    discount: number;
    totalPrice: number;
  };
  payment: {
    status: "pending" | "paid" | "partial" | "refunded";
    method: "cash" | "card" | "bank-transfer" | "online";
    amount: number;
  };
  requirements: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingStatus {
  current: "confirmed" | "pending" | "cancelled" | "completed" | "no-show";
  reason?: string;
  lastUpdated: string;
}

// API Response Interfaces
export interface StadiumsResponse {
  stadiums: Stadium[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface CoachesResponse {
  coaches: Coach[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface SubscriptionsResponse {
  subscriptions: Subscription[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface StadiumSpacesResponse {
  spaces: StadiumSpace[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface BookingsResponse {
  bookings: StadiumBooking[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

// Form Data Interfaces
export interface StadiumFormData {
  name: string;
  nameEn: string;
  code: string;
  type: "football" | "multi-purpose" | "training";
  status: "active" | "inactive" | "maintenance";
  capacity: number;
  area: number;
  location: {
    address: string;
    city: string;
    district: string;
    postalCode: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  contact: {
    phone: string;
    email: string;
    manager: string;
    managerPhone: string;
  };
  dimensions: {
    length: number;
    width: number;
    grassType: string;
    drainage: boolean;
    lighting: boolean;
  };
  operatingHours: {
    opening: string;
    closing: string;
    days: string[];
  };
  pricing: {
    hourlyRate: number;
    dailyRate: number;
    monthlyRate: number;
    specialEventsRate: number;
  };
}

export interface CoachFormData {
  name: string;
  nameEn: string;
  nationalId: string;
  phone: string;
  email: string;
  specialization: string;
  experience: number;
  status: "active" | "inactive" | "on-leave";
  rating: number;
  hourlyRate: number;
  bio: string;
}

export interface SubscriptionFormData {
  customerId: string;
  stadiumId: string;
  coachId?: string;
  type: string;
  duration: {
    startDate: string;
    endDate: string;
    totalSessions: number;
  };
  pricing: {
    totalAmount: number;
    paidAmount: number;
  };
  paymentMethod: "cash" | "card" | "bank-transfer" | "online";
  notes?: string;
}

// Constants and Enums
export const stadiumTypes = [
  { id: "football", name: "كرة قدم", nameEn: "Football" },
  { id: "multi-purpose", name: "متعدد الأغراض", nameEn: "Multi-purpose" },
  { id: "training", name: "تدريب", nameEn: "Training" }
];

export const stadiumStatuses = [
  { id: "active", name: "نشط", nameEn: "Active" },
  { id: "inactive", name: "غير نشط", nameEn: "Inactive" },
  { id: "maintenance", name: "صيانة", nameEn: "Maintenance" }
];

export const coachSpecializations = [
  { id: "football", name: "كرة قدم", nameEn: "Football", category: "football" },
  { id: "fitness", name: "لياقة بدنية", nameEn: "Fitness", category: "fitness" },
  { id: "physical-training", name: "تدريب بدني", nameEn: "Physical Training", category: "physical-training" },
  { id: "goalkeeper", name: "حراسة مرمى", nameEn: "Goalkeeper", category: "goalkeeper" },
  { id: "tactical", name: "تكتيكي", nameEn: "Tactical", category: "tactical" }
];

export const subscriptionTypes = [
  { id: "individual", name: "فردي", nameEn: "Individual", category: "individual" },
  { id: "group", name: "جماعي", nameEn: "Group", category: "group" },
  { id: "team", name: "فريق", nameEn: "Team", category: "team" },
  { id: "corporate", name: "شركات", nameEn: "Corporate", category: "corporate" }
];

export const spaceTypes = [
  { id: "field", name: "ملعب", nameEn: "Field", category: "field" },
  { id: "dressing-room", name: "غرفة تغيير ملابس", nameEn: "Dressing Room", category: "dressing-room" },
  { id: "meeting-room", name: "قاعة اجتماعات", nameEn: "Meeting Room", category: "meeting-room" },
  { id: "gym", name: "صالة رياضية", nameEn: "Gym", category: "gym" },
  { id: "storage", name: "مخزن", nameEn: "Storage", category: "storage" },
  { id: "parking", name: "موقف سيارات", nameEn: "Parking", category: "parking" },
  { id: "other", name: "أخرى", nameEn: "Other", category: "other" }
];

export const bookingTypes = [
  { id: "training", name: "تدريب", nameEn: "Training" },
  { id: "match", name: "مباراة", nameEn: "Match" },
  { id: "event", name: "فعالية", nameEn: "Event" },
  { id: "maintenance", name: "صيانة", nameEn: "Maintenance" }
];

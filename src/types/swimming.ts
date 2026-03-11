// Swimming Pool Management Types

export interface SwimmingPool {
  id: string;
  name: string;
  nameEn: string;
  code: string;
  type: PoolType;
  status: "active" | "inactive" | "maintenance" | "seasonal";
  dimensions: {
    length: number; // in meters
    width: number; // in meters
    depth: {
      shallow: number; // in meters
      deep: number; // in meters
    };
    lanes: number;
    area: number; // in square meters
    volume: number; // in cubic meters
  };
  location: {
    building: string;
    floor: string;
    section: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  facilities: PoolFacility[];
  equipment: PoolEquipment[];
  operatingHours: {
    opening: string;
    closing: string;
    days: string[];
    seasonalHours?: {
      season: string;
      opening: string;
      closing: string;
    }[];
  };
  capacity: {
    maxSwimmers: number;
    maxInstructors: number;
    maxLifeguards: number;
    currentOccupancy: number;
  };
  safety: {
    lifeguards: number;
    firstAidKits: number;
    rescueEquipment: string[];
    lastSafetyInspection: string;
    nextSafetyInspection: string;
  };
  waterQuality: {
    temperature: number; // in Celsius
    phLevel: number;
    chlorineLevel: number;
    lastTestDate: string;
    nextTestDate: string;
    status: "optimal" | "acceptable" | "needs-attention";
  };
  pricing: {
    hourlyRate: number;
    dailyRate: number;
    monthlyRate: number;
    sessionRate: number;
    groupRate: number;
  };
  images: string[];
  documents: {
    license: string;
    healthCertificate: string;
    safetyCertificate: string;
    insurance: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PoolType {
  id: string;
  name: string;
  nameEn: string;
  category: "olympic" | "semi-olympic" | "training" | "recreational" | "therapy" | "children";
  description: string;
}

export interface PoolFacility {
  id: string;
  name: string;
  type: "changing-room" | "showers" | "lockers" | "bleachers" | "diving-board" | "starting-blocks" | "other";
  capacity?: number;
  status: "available" | "unavailable" | "maintenance";
  description: string;
}

export interface PoolEquipment {
  id: string;
  name: string;
  type: "lane-ropes" | "kickboards" | "pull-buoys" | "paddles" | "fins" | "noodles" | "safety-equipment" | "cleaning-equipment";
  quantity: number;
  available: number;
  status: "available" | "damaged" | "maintenance";
  lastMaintenance?: string;
}

// Swimming Instructors/Trainers
export interface SwimmingInstructor {
  id: string;
  name: string;
  nameEn: string;
  nationalId: string;
  phone: string;
  email: string;
  specialization: InstructorSpecialization[];
  experience: number; // in years
  certifications: InstructorCertification[];
  status: "active" | "inactive" | "on-leave" | "suspended";
  rating: number; // 1-5
  hourlyRate: number;
  availability: InstructorAvailability[];
  assignedPools: string[]; // pool IDs
  bio: string;
  image?: string;
  joinDate: string;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface InstructorSpecialization {
  id: string;
  name: string;
  nameEn: string;
  category: "beginner" | "intermediate" | "advanced" | "competitive" | "therapy" | "children" | "adults" | "seniors";
  ageGroups: string[];
  description: string;
}

export interface InstructorCertification {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate: string;
  level: string;
  documentUrl?: string;
  valid: boolean;
}

export interface InstructorAvailability {
  day: string; // "sunday", "monday", etc.
  startTime: string;
  endTime: string;
  status: "available" | "busy" | "unavailable";
  poolId?: string;
}

// Swimming School Management
export interface SwimmingSchool {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  poolId: string;
  headInstructorId: string;
  instructors: string[]; // instructor IDs
  status: "active" | "inactive" | "seasonal";
  programs: SwimmingProgram[];
  schedule: SchoolSchedule[];
  capacity: {
    maxStudents: number;
    currentStudents: number;
    waitlistCount: number;
  };
  pricing: {
    registrationFee: number;
    tuitionPerMonth: number;
    materialFee: number;
    discountForMultipleChildren: number;
  };
  sessionDates: {
    startDate: string;
    endDate: string;
    holidays: string[];
  };
  requirements: string[];
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SwimmingProgram {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  level: "beginner" | "intermediate" | "advanced" | "competitive";
  ageGroup: AgeGroup;
  duration: {
    sessionsCount: number;
    sessionDuration: number; // in minutes
    totalWeeks: number;
  };
  objectives: string[];
  skills: string[];
  prerequisites: string[];
  maxStudents: number;
  price: number;
  status: "active" | "inactive";
}

export interface AgeGroup {
  id: string;
  name: string;
  nameEn: string;
  minAge: number;
  maxAge: number;
  category: "toddler" | "children" | "teen" | "adult" | "senior";
}

export interface SchoolSchedule {
  id: string;
  programId: string;
  day: string;
  startTime: string;
  endTime: string;
  poolId: string;
  instructorId: string;
  recurring: boolean;
  maxStudents: number;
  enrolledStudents: number;
}

// Members and Students
export interface SwimmingMember {
  id: string;
  memberId: string; // reference to main member system
  swimmerId: string; // unique swimming ID
  personalInfo: {
    name: string;
    nameEn: string;
    nationalId: string;
    dateOfBirth: string;
    age: number;
    gender: "male" | "female";
    phone: string;
    email?: string;
    address: string;
  };
  swimmingInfo: {
    skillLevel: "non-swimmer" | "beginner" | "intermediate" | "advanced" | "competitive";
    medicalConditions?: string;
    emergencyContact: {
      name: string;
      phone: string;
      relation: string;
    };
    allergies?: string[];
    swimmingGoals: string[];
  };
  membership: {
    type: "member" | "student" | "visitor";
    status: "active" | "inactive" | "suspended" | "graduated";
    joinDate: string;
    expiryDate?: string;
    schoolId?: string;
    programId?: string;
    instructorId?: string;
  };
  subscriptions: SwimmingSubscription[];
  attendance: AttendanceRecord[];
  progress: ProgressReport[];
  documents: {
    medicalForm: string;
    liabilityWaiver: string;
    photo?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SwimmingSubscription {
  id: string;
  memberId: string;
  type: SubscriptionType;
  category: "general" | "school" | "private" | "group";
  status: SubscriptionStatus;
  duration: {
    startDate: string;
    endDate: string;
    totalSessions: number;
    usedSessions: number;
    remainingSessions: number;
  };
  pricing: {
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    currency: string;
  };
  schedule: SubscriptionSchedule[];
  poolId?: string;
  instructorId?: string;
  schoolId?: string;
  programId?: string;
  paymentMethod: "cash" | "card" | "bank-transfer" | "online";
  autoRenewal: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionType {
  id: string;
  name: string;
  nameEn: string;
  category: "unlimited" | "sessions" | "monthly" | "quarterly" | "yearly" | "school-term";
  includedServices: string[];
  maxSessions?: number;
  validityPeriod: number; // in days
  basePrice: number;
  isActive: boolean;
}

export interface SubscriptionStatus {
  current: "active" | "expired" | "suspended" | "cancelled" | "pending" | "graduated";
  reason?: string;
  lastUpdated: string;
}

export interface SubscriptionSchedule {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  poolId: string;
  instructorId?: string;
  recurring: boolean;
  sessionType: "group" | "private" | "school";
}

// Private Sessions
export interface PrivateSession {
  id: string;
  memberId: string;
  instructorId: string;
  poolId: string;
  type: "private" | "semi-private";
  status: "scheduled" | "in-progress" | "completed" | "cancelled" | "no-show";
  schedule: {
    date: string;
    startTime: string;
    endTime: string;
    duration: number; // in minutes
  };
  participants: PrivateSessionParticipant[];
  objectives: string[];
  notes?: string;
  pricing: {
    basePrice: number;
    additionalFees: number;
    totalPrice: number;
  };
  payment: {
    status: "pending" | "paid" | "partial" | "refunded";
    method: "cash" | "card" | "bank-transfer" | "online";
    amount: number;
  };
  feedback?: SessionFeedback;
  createdAt: string;
  updatedAt: string;
}

export interface PrivateSessionParticipant {
  memberId: string;
  name: string;
  skillLevel: string;
  age: number;
  specialNeeds?: string;
}

export interface SessionFeedback {
  rating: number; // 1-5
  comments: string;
  instructorNotes: string;
  areasForImprovement: string[];
  achievements: string[];
  nextSessionPlan: string;
}

// Attendance and Progress
export interface AttendanceRecord {
  id: string;
  memberId: string;
  sessionId?: string;
  classId?: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: "present" | "absent" | "late" | "excused";
  instructorId?: string;
  notes?: string;
}

export interface ProgressReport {
  id: string;
  memberId: string;
  instructorId: string;
  reportDate: string;
  period: {
    startDate: string;
    endDate: string;
  };
  skillAssessment: SkillAssessment[];
  overallProgress: "excellent" | "good" | "satisfactory" | "needs-improvement";
  recommendations: string[];
  nextGoals: string[];
  instructorComments: string;
  parentComments?: string;
}

export interface SkillAssessment {
  skill: string;
  level: number; // 1-5 scale
  previousLevel: number;
  improvement: number;
  comments: string;
}

// Group Classes
export interface GroupClass {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  programId: string;
  poolId: string;
  instructorId: string;
  schedule: ClassSchedule[];
  participants: GroupClassParticipant[];
  status: "active" | "inactive" | "full" | "cancelled";
  capacity: {
    maxParticipants: number;
    currentParticipants: number;
    waitlistCount: number;
  };
  pricing: {
    perSessionRate: number;
    packageRate: number;
    discountForMultipleSessions: number;
  };
  sessionDates: {
    startDate: string;
    endDate: string;
    totalSessions: number;
    completedSessions: number;
  };
  requirements: string[];
  materials: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ClassSchedule {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  recurring: boolean;
  location?: string;
}

export interface GroupClassParticipant {
  memberId: string;
  name: string;
  enrollmentDate: string;
  status: "active" | "dropped" | "completed" | "transferred";
  attendanceRate: number;
  progress: string;
}

// API Response Interfaces
export interface SwimmingPoolsResponse {
  pools: SwimmingPool[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface SwimmingInstructorsResponse {
  instructors: SwimmingInstructor[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface SwimmingSchoolsResponse {
  schools: SwimmingSchool[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface SwimmingMembersResponse {
  members: SwimmingMember[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface PrivateSessionsResponse {
  sessions: PrivateSession[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

export interface GroupClassesResponse {
  classes: GroupClass[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

// Form Data Interfaces
export interface SwimmingPoolFormData {
  name: string;
  nameEn: string;
  code: string;
  type: string;
  status: "active" | "inactive" | "maintenance" | "seasonal";
  dimensions: {
    length: number;
    width: number;
    depth: {
      shallow: number;
      deep: number;
    };
    lanes: number;
  };
  location: {
    building: string;
    floor: string;
    section: string;
  };
  operatingHours: {
    opening: string;
    closing: string;
    days: string[];
  };
  capacity: {
    maxSwimmers: number;
    maxInstructors: number;
    maxLifeguards: number;
  };
  pricing: {
    hourlyRate: number;
    dailyRate: number;
    monthlyRate: number;
    sessionRate: number;
    groupRate: number;
  };
}

export interface SwimmingInstructorFormData {
  name: string;
  nameEn: string;
  nationalId: string;
  phone: string;
  email: string;
  specialization: string[];
  experience: number;
  status: "active" | "inactive" | "on-leave" | "suspended";
  rating: number;
  hourlyRate: number;
  bio: string;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
}

export interface SwimmingSchoolFormData {
  name: string;
  nameEn: string;
  description: string;
  poolId: string;
  headInstructorId: string;
  instructors: string[];
  status: "active" | "inactive" | "seasonal";
  capacity: {
    maxStudents: number;
  };
  pricing: {
    registrationFee: number;
    tuitionPerMonth: number;
    materialFee: number;
    discountForMultipleChildren: number;
  };
  sessionDates: {
    startDate: string;
    endDate: string;
  };
  requirements: string[];
}

export interface SwimmingMemberFormData {
  personalInfo: {
    name: string;
    nameEn: string;
    nationalId: string;
    dateOfBirth: string;
    gender: "male" | "female";
    phone: string;
    email?: string;
    address: string;
  };
  swimmingInfo: {
    skillLevel: "non-swimmer" | "beginner" | "intermediate" | "advanced" | "competitive";
    medicalConditions?: string;
    emergencyContact: {
      name: string;
      phone: string;
      relation: string;
    };
    allergies?: string[];
    swimmingGoals: string[];
  };
  membership: {
    type: "member" | "student" | "visitor";
    schoolId?: string;
    programId?: string;
    instructorId?: string;
  };
}

// Constants and Enums
export const poolTypes = [
  { id: "olympic", name: "أولمبي", nameEn: "Olympic", category: "olympic" },
  { id: "semi-olympic", name: "شبه أولمبي", nameEn: "Semi-Olympic", category: "semi-olympic" },
  { id: "training", name: "تدريب", nameEn: "Training", category: "training" },
  { id: "recreational", name: "ترفيهي", nameEn: "Recreational", category: "recreational" },
  { id: "therapy", name: "علاجي", nameEn: "Therapy", category: "therapy" },
  { id: "children", name: "أطفال", nameEn: "Children", category: "children" }
];

export const poolStatuses = [
  { id: "active", name: "نشط", nameEn: "Active" },
  { id: "inactive", name: "غير نشط", nameEn: "Inactive" },
  { id: "maintenance", name: "صيانة", nameEn: "Maintenance" },
  { id: "seasonal", name: "موسمي", nameEn: "Seasonal" }
];

export const instructorSpecializations = [
  { id: "beginner", name: "مبتدئين", nameEn: "Beginner", category: "beginner", ageGroups: ["toddler", "children", "adult", "senior"] },
  { id: "intermediate", name: "متوسط", nameEn: "Intermediate", category: "intermediate", ageGroups: ["children", "teen", "adult"] },
  { id: "advanced", name: "متقدم", nameEn: "Advanced", category: "advanced", ageGroups: ["teen", "adult"] },
  { id: "competitive", name: "تنافسي", nameEn: "Competitive", category: "competitive", ageGroups: ["teen", "adult"] },
  { id: "therapy", name: "علاجي", nameEn: "Therapy", category: "therapy", ageGroups: ["adult", "senior"] },
  { id: "children", name: "أطفال", nameEn: "Children", category: "children", ageGroups: ["toddler", "children"] },
  { id: "adults", name: "بالغين", nameEn: "Adults", category: "adults", ageGroups: ["adult", "senior"] },
  { id: "seniors", name: "كبار السن", nameEn: "Seniors", category: "seniors", ageGroups: ["senior"] }
];

export const swimmingSubscriptionTypes = [
  { id: "unlimited", name: "غير محدود", nameEn: "Unlimited", category: "unlimited" },
  { id: "sessions", name: "بالجلسات", nameEn: "Sessions", category: "sessions" },
  { id: "monthly", name: "شهري", nameEn: "Monthly", category: "monthly" },
  { id: "quarterly", name: "ثلث سنوي", nameEn: "Quarterly", category: "quarterly" },
  { id: "yearly", name: "سنوي", nameEn: "Yearly", category: "yearly" },
  { id: "school-term", name: "فصل دراسي", nameEn: "School Term", category: "school-term" }
];

export const ageGroups = [
  { id: "toddler", name: "رضع", nameEn: "Toddler", minAge: 0, maxAge: 3, category: "toddler" },
  { id: "children", name: "أطفال", nameEn: "Children", minAge: 4, maxAge: 12, category: "children" },
  { id: "teen", name: "مراهقون", nameEn: "Teen", minAge: 13, maxAge: 17, category: "teen" },
  { id: "adult", name: "بالغون", nameEn: "Adult", minAge: 18, maxAge: 64, category: "adult" },
  { id: "senior", name: "كبار السن", nameEn: "Senior", minAge: 65, maxAge: 120, category: "senior" }
];

export const skillLevels = [
  { id: "non-swimmer", name: "غير سباح", nameEn: "Non-swimmer" },
  { id: "beginner", name: "مبتدئ", nameEn: "Beginner" },
  { id: "intermediate", name: "متوسط", nameEn: "Intermediate" },
  { id: "advanced", name: "متقدم", nameEn: "Advanced" },
  { id: "competitive", name: "تنافسي", nameEn: "Competitive" }
];

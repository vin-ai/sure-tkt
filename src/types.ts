export interface BookingConfig {
  // Journey Details
  from: string;
  to: string;
  journeyDate: string; // Format: DD-MM-YYYY
  journeyClass: string; // 'AC' | 'Non-AC' | 'Sleeper' | '3A' | '2A' | '1A' etc.
  quota: string; // 'TATKAL' | 'GENERAL' | 'LADIES' etc.
  
  // Passenger Details
  passengers: Passenger[];
  
  // Payment Details
  paymentMode: 'UPI' | 'Debit Card' | 'Credit Card' | 'Net Banking';
  
  // Preferences
  trainNumber?: string; // Optional: specific train number
  preferredCoach?: string;
  berthPreference?: string; // 'Lower' | 'Middle' | 'Upper' | 'Side Lower' | 'Side Upper'
  
  // Auto-booking settings
  autoBook: boolean;
  isTatkal: boolean;
  isAC: boolean; // For Tatkal: AC trains book at 10 AM, Non-AC at 11 AM
}

export interface Passenger {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Transgender';
  berthPreference?: string;
  nationality: string;
  idCardType?: string; // 'Aadhar' | 'PAN' | 'Voter ID' | 'Passport' | 'Driving License'
  idCardNumber?: string;
}

export interface Credentials {
  username: string;
  password: string;
}

export interface ScheduleConfig {
  enableScheduledBooking: boolean;
  tatkalACTime: string; // HH:MM format
  tatkalNonACTime: string; // HH:MM format
}

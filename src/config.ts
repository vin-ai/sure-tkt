import { BookingConfig } from './types';

/**
 * Sample booking configuration
 * Copy this file and modify according to your booking needs
 */
export const bookingConfig: BookingConfig = {
  // Journey Details
  from: 'NDLS', // New Delhi
  to: 'Mumbai Central', // Mumbai
  journeyDate: '15-02-2026', // DD-MM-YYYY
  journeyClass: '3A', // 3AC
  quota: 'TATKAL',
  
  // Passenger Details
  passengers: [
    {
      name: 'John Doe',
      age: 30,
      gender: 'Male',
      berthPreference: 'Lower',
      nationality: 'Indian',
      idCardType: 'Aadhar',
      idCardNumber: '123456789012'
    },
    {
      name: 'Jane Doe',
      age: 28,
      gender: 'Female',
      berthPreference: 'Lower',
      nationality: 'Indian',
      idCardType: 'Aadhar',
      idCardNumber: '123456789013'
    }
  ],
  
  // Payment Details
  paymentMode: 'UPI',
  
  // Preferences
  trainNumber: '12951', // Optional: Mumbai Rajdhani
  preferredCoach: '',
  berthPreference: 'Lower',
  
  // Auto-booking Settings
  autoBook: true,
  isTatkal: true,
  isAC: true // AC Tatkal books at 10:00 AM, Non-AC at 11:00 AM
};

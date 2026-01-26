import * as dotenv from 'dotenv';
import * as readlineSync from 'readline-sync';
import { BookingScheduler } from './scheduler';
import { bookingConfig } from './config';
import { Credentials, ScheduleConfig } from './types';

// Load environment variables
dotenv.config();

function getCredentials(): Credentials {
  // Check if credentials are in environment variables
  const envUsername = process.env.IRCTC_USERNAME;
  const envPassword = process.env.IRCTC_PASSWORD;

  if (envUsername && envPassword && envUsername !== 'your_username') {
    console.log('✅ Using credentials from .env file\n');
    return {
      username: envUsername,
      password: envPassword
    };
  }

  // If not in env, ask user for credentials
  console.log('═══════════════════════════════════════');
  console.log('🔐 IRCTC Login Credentials');
  console.log('═══════════════════════════════════════\n');

  const username = readlineSync.question('Enter IRCTC Username: ');
  const password = readlineSync.question('Enter IRCTC Password: ', {
    hideEchoBack: true
  });

  return { username, password };
}

function getScheduleConfig(): ScheduleConfig {
  const enableScheduled = process.env.ENABLE_SCHEDULED_BOOKING === 'true';
  const tatkalACTime = process.env.TATKAL_AC_TIME || '10:00';
  const tatkalNonACTime = process.env.TATKAL_NON_AC_TIME || '11:00';

  return {
    enableScheduledBooking: enableScheduled,
    tatkalACTime,
    tatkalNonACTime
  };
}

function displayBookingSummary() {
  console.log('\n═══════════════════════════════════════');
  console.log('📋 Booking Summary');
  console.log('═══════════════════════════════════════');
  console.log(`From: ${bookingConfig.from}`);
  console.log(`To: ${bookingConfig.to}`);
  console.log(`Date: ${bookingConfig.journeyDate}`);
  console.log(`Class: ${bookingConfig.journeyClass}`);
  console.log(`Quota: ${bookingConfig.quota}`);
  console.log(`Passengers: ${bookingConfig.passengers.length}`);
  
  if (bookingConfig.isTatkal) {
    const bookingType = bookingConfig.isAC ? 'AC Tatkal (10:00 AM)' : 'Non-AC Tatkal (11:00 AM)';
    console.log(`Type: ${bookingType}`);
  }
  
  console.log('═══════════════════════════════════════\n');
}

function showMenu(): string {
  console.log('═══════════════════════════════════════');
  console.log('📱 Booking Options');
  console.log('═══════════════════════════════════════');
  console.log('1. Book Now (Immediate)');
  console.log('2. Schedule for Tatkal Time (Cron-based)');
  console.log('3. Precise Time Execution (Best for Tatkal)');
  console.log('4. Exit');
  console.log('═══════════════════════════════════════\n');

  return readlineSync.question('Select option (1-4): ');
}

async function main() {
  console.clear();
  console.log('\n╔═══════════════════════════════════════╗');
  console.log('║   🎫 IRCTC Ticket Booking Automation ║');
  console.log('║      Tatkal & Regular Booking Tool   ║');
  console.log('╚═══════════════════════════════════════╝\n');

  // Get credentials
  const credentials = getCredentials();
  const scheduleConfig = getScheduleConfig();

  // Display booking summary
  displayBookingSummary();

  // Show menu
  const choice = showMenu();

  // Create scheduler instance
  const scheduler = new BookingScheduler(bookingConfig, credentials, scheduleConfig);

  switch (choice) {
    case '1':
      console.log('\n⚡ Starting immediate booking...\n');
      await scheduler.executeImmediate();
      break;

    case '2':
      console.log('\n⏰ Scheduling booking for Tatkal time...\n');
      await scheduler.scheduleBooking();
      break;

    case '3':
      console.log('\n🎯 Preparing for precise time execution...\n');
      await scheduler.executePreciseTime();
      break;

    case '4':
      console.log('\n👋 Goodbye!\n');
      process.exit(0);
      break;

    default:
      console.log('\n❌ Invalid option. Please run again and select 1-4.\n');
      process.exit(1);
  }
}

// Handle errors
process.on('unhandledRejection', (error) => {
  console.error('\n❌ Unhandled error:', error);
  process.exit(1);
});

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Booking cancelled by user');
  process.exit(0);
});

// Run the application
main().catch((error) => {
  console.error('\n❌ Application error:', error);
  process.exit(1);
});

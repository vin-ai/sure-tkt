import cron from 'node-cron';
import { IRCTCBooking } from './booking';
import { BookingConfig, Credentials, ScheduleConfig } from './types';

export class BookingScheduler {
  private bookingInstance: IRCTCBooking;
  private config: BookingConfig;
  private credentials: Credentials;
  private scheduleConfig: ScheduleConfig;

  constructor(
    config: BookingConfig,
    credentials: Credentials,
    scheduleConfig: ScheduleConfig
  ) {
    this.bookingInstance = new IRCTCBooking();
    this.config = config;
    this.credentials = credentials;
    this.scheduleConfig = scheduleConfig;
  }

  private parseTime(timeStr: string): { hour: number; minute: number } {
    const [hour, minute] = timeStr.split(':').map(Number);
    return { hour, minute };
  }

  private getCronExpression(timeStr: string): string {
    const { hour, minute } = this.parseTime(timeStr);
    // Cron format: minute hour * * *
    return `${minute} ${hour} * * *`;
  }

  private calculateWaitTime(targetTime: string): number {
    const now = new Date();
    const { hour, minute } = this.parseTime(targetTime);
    
    const target = new Date();
    target.setHours(hour, minute, 0, 0);
    
    // If target time has passed today, schedule for tomorrow
    if (target <= now) {
      target.setDate(target.getDate() + 1);
    }
    
    return target.getTime() - now.getTime();
  }

  async scheduleBooking() {
    if (!this.config.isTatkal) {
      console.log('⚠️  Not a Tatkal booking, executing immediately...');
      await this.bookingInstance.completeBooking(this.config, this.credentials);
      return;
    }

    const targetTime = this.config.isAC
      ? this.scheduleConfig.tatkalACTime
      : this.scheduleConfig.tatkalNonACTime;

    const bookingType = this.config.isAC ? 'AC Tatkal' : 'Non-AC Tatkal';
    
    console.log('\n═══════════════════════════════════════');
    console.log(`⏰ Scheduling ${bookingType} Booking`);
    console.log(`📅 Target Time: ${targetTime}`);
    console.log('═══════════════════════════════════════\n');

    const waitTime = this.calculateWaitTime(targetTime);
    const waitMinutes = Math.floor(waitTime / 60000);
    
    if (waitMinutes > 0) {
      console.log(`⏳ Waiting ${waitMinutes} minutes until booking time...`);
      console.log(`📍 Current time: ${new Date().toLocaleTimeString()}`);
      console.log(`🎯 Booking will start at: ${targetTime}\n`);
    }

    // Schedule the booking
    const cronExpression = this.getCronExpression(targetTime);
    
    const task = cron.schedule(cronExpression, async () => {
      console.log(`\n🔔 Booking time reached! Starting ${bookingType} booking...`);
      try {
        await this.bookingInstance.completeBooking(this.config, this.credentials);
        task.stop(); // Stop the cron job after booking
      } catch (error) {
        console.error('❌ Scheduled booking failed:', error);
      }
    });

    console.log('✅ Booking scheduled successfully!');
    console.log('   Press Ctrl+C to cancel the scheduled booking\n');

    // Keep the process running
    return new Promise(() => {}); // Runs indefinitely until manual stop
  }

  async executeImmediate() {
    console.log('\n═══════════════════════════════════════');
    console.log('⚡ Executing Immediate Booking');
    console.log('═══════════════════════════════════════\n');
    
    await this.bookingInstance.completeBooking(this.config, this.credentials);
  }

  // Execute booking at a precise time (useful for last-second Tatkal booking)
  async executePreciseTime() {
    if (!this.config.isTatkal) {
      await this.executeImmediate();
      return;
    }

    const targetTime = this.config.isAC
      ? this.scheduleConfig.tatkalACTime
      : this.scheduleConfig.tatkalNonACTime;

    const bookingType = this.config.isAC ? 'AC Tatkal' : 'Non-AC Tatkal';
    
    console.log('\n═══════════════════════════════════════');
    console.log(`⏰ Precise Time Execution for ${bookingType}`);
    console.log(`🎯 Target Time: ${targetTime}`);
    console.log('═══════════════════════════════════════\n');

    const waitTime = this.calculateWaitTime(targetTime);
    
    if (waitTime > 0) {
      const waitSeconds = Math.floor(waitTime / 1000);
      console.log(`⏳ Waiting ${waitSeconds} seconds until booking time...`);
      console.log(`📍 Current time: ${new Date().toLocaleTimeString()}`);
      
      // Start browser initialization 30 seconds before
      if (waitTime > 30000) {
        console.log('\n🔄 Will initialize browser 30 seconds before booking time...\n');
        await new Promise(resolve => setTimeout(resolve, waitTime - 30000));
        
        console.log('🚀 Pre-initializing browser and logging in...');
        await this.bookingInstance.initialize();
        await this.bookingInstance.login(this.credentials);
        
        const remainingWait = 30000;
        console.log(`⏳ Waiting final ${remainingWait / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, remainingWait));
      } else {
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }

    console.log('\n🔔 Booking time reached! Starting booking...\n');
    await this.bookingInstance.searchTrains(this.config);
    await this.bookingInstance.selectTrain(this.config);
    await this.bookingInstance.fillPassengerDetails(this.config);
    await this.bookingInstance.proceedToPayment(this.config);
  }
}

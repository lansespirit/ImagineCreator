/**
 * Date and time utilities for the application
 */
export class DateUtil {
  /**
   * Get current timestamp in UTC
   */
  static now(): Date {
    return new Date();
  }

  /**
   * Get current timestamp in ISO string format
   */
  static nowISO(): string {
    return new Date().toISOString();
  }

  /**
   * Get current Unix timestamp in seconds
   */
  static nowUnix(): number {
    return Math.floor(Date.now() / 1000);
  }

  /**
   * Add time to a date
   */
  static addTime(
    date: Date,
    amount: number,
    unit: 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'years',
  ): Date {
    const result = new Date(date);
    
    switch (unit) {
      case 'seconds':
        result.setSeconds(result.getSeconds() + amount);
        break;
      case 'minutes':
        result.setMinutes(result.getMinutes() + amount);
        break;
      case 'hours':
        result.setHours(result.getHours() + amount);
        break;
      case 'days':
        result.setDate(result.getDate() + amount);
        break;
      case 'weeks':
        result.setDate(result.getDate() + (amount * 7));
        break;
      case 'months':
        result.setMonth(result.getMonth() + amount);
        break;
      case 'years':
        result.setFullYear(result.getFullYear() + amount);
        break;
    }
    
    return result;
  }

  /**
   * Subtract time from a date
   */
  static subtractTime(
    date: Date,
    amount: number,
    unit: 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'years',
  ): Date {
    return this.addTime(date, -amount, unit);
  }

  /**
   * Check if a date is in the past
   */
  static isPast(date: Date): boolean {
    return date < new Date();
  }

  /**
   * Check if a date is in the future
   */
  static isFuture(date: Date): boolean {
    return date > new Date();
  }

  /**
   * Check if a date is today
   */
  static isToday(date: Date): boolean {
    const today = new Date();
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  }

  /**
   * Check if a date is expired (past current time)
   */
  static isExpired(expirationDate: Date): boolean {
    return this.isPast(expirationDate);
  }

  /**
   * Get the start of day (00:00:00)
   */
  static startOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  }

  /**
   * Get the end of day (23:59:59.999)
   */
  static endOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
  }

  /**
   * Get the start of week (Monday 00:00:00)
   */
  static startOfWeek(date: Date): Date {
    const result = new Date(date);
    const dayOfWeek = result.getDay();
    const difference = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday as start of week
    result.setDate(result.getDate() + difference);
    return this.startOfDay(result);
  }

  /**
   * Get the end of week (Sunday 23:59:59.999)
   */
  static endOfWeek(date: Date): Date {
    const startOfWeek = this.startOfWeek(date);
    return this.endOfDay(this.addTime(startOfWeek, 6, 'days'));
  }

  /**
   * Get the start of month
   */
  static startOfMonth(date: Date): Date {
    const result = new Date(date);
    result.setDate(1);
    return this.startOfDay(result);
  }

  /**
   * Get the end of month
   */
  static endOfMonth(date: Date): Date {
    const result = new Date(date);
    result.setMonth(result.getMonth() + 1, 0);
    return this.endOfDay(result);
  }

  /**
   * Format date for different use cases
   */
  static format(
    date: Date,
    format: 'date' | 'time' | 'datetime' | 'iso' | 'relative' | 'custom',
    customFormat?: string,
  ): string {
    switch (format) {
      case 'date':
        return date.toLocaleDateString();
      case 'time':
        return date.toLocaleTimeString();
      case 'datetime':
        return date.toLocaleString();
      case 'iso':
        return date.toISOString();
      case 'relative':
        return this.formatRelative(date);
      case 'custom':
        return customFormat ? this.formatCustom(date, customFormat) : date.toISOString();
      default:
        return date.toISOString();
    }
  }

  /**
   * Format relative time (e.g., "2 hours ago", "in 3 days")
   */
  static formatRelative(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (Math.abs(diffSeconds) < 60) {
      return diffSeconds === 0 ? 'now' : diffSeconds > 0 ? `${diffSeconds} seconds ago` : `in ${Math.abs(diffSeconds)} seconds`;
    } else if (Math.abs(diffMinutes) < 60) {
      return diffMinutes > 0 ? `${diffMinutes} minutes ago` : `in ${Math.abs(diffMinutes)} minutes`;
    } else if (Math.abs(diffHours) < 24) {
      return diffHours > 0 ? `${diffHours} hours ago` : `in ${Math.abs(diffHours)} hours`;
    } else if (Math.abs(diffDays) < 30) {
      return diffDays > 0 ? `${diffDays} days ago` : `in ${Math.abs(diffDays)} days`;
    } else if (Math.abs(diffMonths) < 12) {
      return diffMonths > 0 ? `${diffMonths} months ago` : `in ${Math.abs(diffMonths)} months`;
    } else {
      return diffYears > 0 ? `${diffYears} years ago` : `in ${Math.abs(diffYears)} years`;
    }
  }

  /**
   * Format with custom format string
   */
  static formatCustom(date: Date, format: string): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    return format
      .replace('YYYY', year.toString())
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  }

  /**
   * Parse various date formats
   */
  static parse(dateString: string): Date {
    // Try ISO format first
    if (dateString.includes('T') || dateString.includes('Z')) {
      return new Date(dateString);
    }

    // Try common formats
    const formats = [
      /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
      /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY
      /^\d{2}-\d{2}-\d{4}$/, // MM-DD-YYYY
    ];

    for (const format of formats) {
      if (format.test(dateString)) {
        return new Date(dateString);
      }
    }

    // Fallback to Date constructor
    const parsed = new Date(dateString);
    if (isNaN(parsed.getTime())) {
      throw new Error(`Invalid date format: ${dateString}`);
    }

    return parsed;
  }

  /**
   * Get time zone offset in hours
   */
  static getTimezoneOffset(): number {
    return -new Date().getTimezoneOffset() / 60;
  }

  /**
   * Convert to UTC
   */
  static toUTC(date: Date): Date {
    return new Date(date.getTime() + date.getTimezoneOffset() * 60000);
  }

  /**
   * Get age from birth date
   */
  static getAge(birthDate: Date): number {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  /**
   * Check if year is leap year
   */
  static isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  /**
   * Get number of days in month
   */
  static getDaysInMonth(year: number, month: number): number {
    return new Date(year, month, 0).getDate();
  }

  /**
   * Get business days between two dates (excluding weekends)
   */
  static getBusinessDaysBetween(startDate: Date, endDate: Date): number {
    let count = 0;
    const current = new Date(startDate);
    
    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) or Saturday (6)
        count++;
      }
      current.setDate(current.getDate() + 1);
    }
    
    return count;
  }
}
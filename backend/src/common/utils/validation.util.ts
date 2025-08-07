import { validate as uuidValidate, version as uuidVersion } from 'uuid';

/**
 * Validation utilities for the application
 */
export class ValidationUtil {
  /**
   * Validate email address format
   */
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    return emailRegex.test(email);
  }

  /**
   * Validate UUID format
   */
  static isValidUUID(uuid: string, version?: number): boolean {
    if (!uuidValidate(uuid)) {
      return false;
    }
    
    if (version && uuidVersion(uuid) !== version) {
      return false;
    }
    
    return true;
  }

  /**
   * Validate password strength
   */
  static validatePassword(password: string): {
    isValid: boolean;
    errors: string[];
    strength: 'weak' | 'medium' | 'strong' | 'very-strong';
  } {
    const errors: string[] = [];
    let strength: 'weak' | 'medium' | 'strong' | 'very-strong' = 'weak';
    let score = 0;

    // Length check
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    } else {
      score += 1;
    }

    // Uppercase letter check
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    } else {
      score += 1;
    }

    // Lowercase letter check
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    } else {
      score += 1;
    }

    // Number check
    if (!/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    } else {
      score += 1;
    }

    // Special character check
    if (!/[^a-zA-Z0-9]/.test(password)) {
      errors.push('Password must contain at least one special character');
    } else {
      score += 1;
    }

    // Additional length bonus
    if (password.length >= 12) {
      score += 1;
    }

    // Determine strength
    if (score >= 5) {
      strength = 'very-strong';
    } else if (score >= 4) {
      strength = 'strong';
    } else if (score >= 3) {
      strength = 'medium';
    }

    return {
      isValid: errors.length === 0,
      errors,
      strength,
    };
  }

  /**
   * Validate phone number (basic international format)
   */
  static isValidPhoneNumber(phone: string): boolean {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Check if it's a valid length (7-15 digits for international numbers)
    return cleaned.length >= 7 && cleaned.length <= 15;
  }

  /**
   * Validate URL format
   */
  static isValidURL(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Validate date string
   */
  static isValidDate(dateString: string): boolean {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  }

  /**
   * Validate JSON string
   */
  static isValidJSON(jsonString: string): boolean {
    try {
      JSON.parse(jsonString);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Validate credit card number using Luhn algorithm
   */
  static isValidCreditCard(cardNumber: string): boolean {
    const cleaned = cardNumber.replace(/\D/g, '');
    
    if (cleaned.length < 13 || cleaned.length > 19) {
      return false;
    }

    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i], 10);

      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }

      sum += digit;
      isEven = !isEven;
    }

    return sum % 10 === 0;
  }

  /**
   * Validate IP address (IPv4 and IPv6)
   */
  static isValidIPAddress(ip: string): boolean {
    // IPv4 pattern
    const ipv4Pattern = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    
    // IPv6 pattern (simplified)
    const ipv6Pattern = /^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    
    return ipv4Pattern.test(ip) || ipv6Pattern.test(ip);
  }

  /**
   * Validate MAC address
   */
  static isValidMacAddress(mac: string): boolean {
    const macPattern = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
    return macPattern.test(mac);
  }

  /**
   * Validate file extension
   */
  static isValidFileExtension(
    filename: string,
    allowedExtensions: string[],
  ): boolean {
    const extension = filename.toLowerCase().split('.').pop();
    return extension ? allowedExtensions.includes(extension) : false;
  }

  /**
   * Validate mime type
   */
  static isValidMimeType(
    mimeType: string,
    allowedMimeTypes: string[],
  ): boolean {
    return allowedMimeTypes.includes(mimeType);
  }

  /**
   * Validate string length
   */
  static isValidLength(
    str: string,
    min: number = 0,
    max: number = Number.MAX_SAFE_INTEGER,
  ): boolean {
    return str.length >= min && str.length <= max;
  }

  /**
   * Validate numeric range
   */
  static isInRange(
    value: number,
    min: number = Number.MIN_SAFE_INTEGER,
    max: number = Number.MAX_SAFE_INTEGER,
  ): boolean {
    return value >= min && value <= max;
  }

  /**
   * Validate array length
   */
  static isValidArrayLength<T>(
    array: T[],
    min: number = 0,
    max: number = Number.MAX_SAFE_INTEGER,
  ): boolean {
    return array.length >= min && array.length <= max;
  }

  /**
   * Validate enum value
   */
  static isValidEnumValue<T>(
    value: string,
    enumObject: Record<string, T>,
  ): boolean {
    return Object.values(enumObject).includes(value as T);
  }

  /**
   * Validate regular expression pattern
   */
  static matchesPattern(value: string, pattern: RegExp): boolean {
    return pattern.test(value);
  }

  /**
   * Validate required fields in object
   */
  static hasRequiredFields<T extends Record<string, any>>(
    object: T,
    requiredFields: (keyof T)[],
  ): boolean {
    return requiredFields.every(field => 
      object[field] !== undefined && 
      object[field] !== null && 
      object[field] !== ''
    );
  }

  /**
   * Validate color hex code
   */
  static isValidHexColor(color: string): boolean {
    const hexPattern = /^#([0-9A-Fa-f]{3}){1,2}$/;
    return hexPattern.test(color);
  }

  /**
   * Validate timezone
   */
  static isValidTimezone(timezone: string): boolean {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: timezone });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Validate locale
   */
  static isValidLocale(locale: string): boolean {
    try {
      new Intl.Locale(locale);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Sanitize string to prevent XSS
   */
  static sanitizeString(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remove angle brackets
      .replace(/javascript:/gi, '') // Remove javascript: URLs
      .replace(/on\w+=/gi, '') // Remove event handlers
      .trim();
  }

  /**
   * Validate and sanitize HTML
   */
  static sanitizeHTML(html: string, allowedTags: string[] = []): string {
    // Basic HTML sanitization - in production, use a library like DOMPurify
    let sanitized = html;
    
    if (allowedTags.length === 0) {
      // Remove all HTML tags
      sanitized = html.replace(/<[^>]*>/g, '');
    } else {
      // Remove tags not in allowed list
      sanitized = html.replace(/<(?!\/?(${allowedTags.join('|')})\b)[^>]*>/gi, '');
    }
    
    return sanitized.trim();
  }

  /**
   * Validate base64 string
   */
  static isValidBase64(str: string): boolean {
    const base64Pattern = /^[A-Za-z0-9+/]*={0,2}$/;
    return base64Pattern.test(str) && str.length % 4 === 0;
  }
}
import * as crypto from 'crypto';
import * as bcrypt from 'bcrypt';

/**
 * Cryptographic utilities for the application
 */
export class CryptoUtil {
  // Default salt rounds for bcrypt
  private static readonly SALT_ROUNDS = 12;

  /**
   * Hash a password using bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  /**
   * Verify a password against a hash
   */
  static async verifyPassword(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  /**
   * Generate a secure random token
   */
  static generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate a UUID v4
   */
  static generateUUID(): string {
    return crypto.randomUUID();
  }

  /**
   * Generate a secure random string with custom alphabet
   */
  static generateRandomString(
    length: number = 16,
    alphabet: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  ): string {
    let result = '';
    const alphabetLength = alphabet.length;
    
    for (let i = 0; i < length; i++) {
      const randomIndex = crypto.randomInt(0, alphabetLength);
      result += alphabet[randomIndex];
    }
    
    return result;
  }

  /**
   * Generate a cryptographically secure OTP
   */
  static generateOTP(length: number = 6): string {
    const digits = '0123456789';
    let otp = '';
    
    for (let i = 0; i < length; i++) {
      const randomIndex = crypto.randomInt(0, digits.length);
      otp += digits[randomIndex];
    }
    
    return otp;
  }

  /**
   * Create HMAC signature
   */
  static createHMACSignature(
    data: string,
    secret: string,
    algorithm: string = 'sha256',
  ): string {
    return crypto
      .createHmac(algorithm, secret)
      .update(data)
      .digest('hex');
  }

  /**
   * Verify HMAC signature
   */
  static verifyHMACSignature(
    data: string,
    signature: string,
    secret: string,
    algorithm: string = 'sha256',
  ): boolean {
    const expectedSignature = this.createHMACSignature(data, secret, algorithm);
    return crypto.timingSafeEqual(
      Buffer.from(signature, 'hex'),
      Buffer.from(expectedSignature, 'hex'),
    );
  }

  /**
   * Encrypt data using AES-256-GCM
   */
  static encrypt(data: string, key: string): {
    encrypted: string;
    iv: string;
    authTag: string;
  } {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher('aes-256-gcm', key);
    cipher.setAAD(Buffer.from('ImagineCreator', 'utf8'));
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
    };
  }

  /**
   * Decrypt data using AES-256-GCM
   */
  static decrypt(
    encrypted: string,
    key: string,
    iv: string,
    authTag: string,
  ): string {
    const decipher = crypto.createDecipher('aes-256-gcm', key);
    decipher.setAuthTag(Buffer.from(authTag, 'hex'));
    decipher.setAAD(Buffer.from('ImagineCreator', 'utf8'));
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  /**
   * Generate a deterministic hash (useful for data integrity)
   */
  static generateHash(
    data: string,
    algorithm: string = 'sha256',
  ): string {
    return crypto
      .createHash(algorithm)
      .update(data)
      .digest('hex');
  }

  /**
   * Generate a time-based one-time password (TOTP) secret
   */
  static generateTOTPSecret(): string {
    return crypto.randomBytes(20).toString('base32');
  }

  /**
   * Mask sensitive data for logging
   */
  static maskSensitiveData(
    data: string,
    visibleChars: number = 4,
    maskChar: string = '*',
  ): string {
    if (data.length <= visibleChars * 2) {
      return maskChar.repeat(data.length);
    }
    
    const start = data.substring(0, visibleChars);
    const end = data.substring(data.length - visibleChars);
    const masked = maskChar.repeat(data.length - visibleChars * 2);
    
    return `${start}${masked}${end}`;
  }

  /**
   * Generate a secure session ID
   */
  static generateSessionId(): string {
    const timestamp = Date.now().toString(36);
    const randomPart = this.generateSecureToken(16);
    return `${timestamp}_${randomPart}`;
  }

  /**
   * Validate password strength
   */
  static validatePasswordStrength(password: string): {
    isStrong: boolean;
    score: number;
    issues: string[];
  } {
    const issues: string[] = [];
    let score = 0;

    // Length check
    if (password.length >= 8) {
      score += 1;
    } else {
      issues.push('Password must be at least 8 characters long');
    }

    // Uppercase check
    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      issues.push('Password must contain at least one uppercase letter');
    }

    // Lowercase check
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      issues.push('Password must contain at least one lowercase letter');
    }

    // Number check
    if (/\d/.test(password)) {
      score += 1;
    } else {
      issues.push('Password must contain at least one number');
    }

    // Special character check
    if (/[^A-Za-z0-9]/.test(password)) {
      score += 1;
    } else {
      issues.push('Password must contain at least one special character');
    }

    return {
      isStrong: score >= 4,
      score,
      issues,
    };
  }
}
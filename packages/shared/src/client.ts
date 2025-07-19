// Client-side only exports for ImagineCreator frontend applications

// Types - safe for both client and server
export * from './types';

// Constants - safe for both client and server
export * from './constants';

// Utils - client-safe utilities only
export * from './utils';

// Events - safe for both client and server
export * from './events';

// API interfaces - safe for client
export { API_ENDPOINTS } from './api';
export type { ErrorResponse } from './api';

// User interfaces - types only, no exception classes
export type {
  CreateUserDto,
  LoginDto,
  UpdateUserDto,
  UserResponseDto,
  AuthResponseDto,
  JwtPayload,
} from './interfaces/user.interface';

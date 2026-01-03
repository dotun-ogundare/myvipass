// User roles
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ORG_CHIEF_ADMIN = 'ORG_CHIEF_ADMIN',
  ORG_ADMIN = 'ORG_ADMIN',
  ORG_USER = 'ORG_USER',
  ORG_SECURITY_CONTROL = 'ORG_SECURITY_CONTROL',
}

// Domain status
export enum DomainStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
}

// User status
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  INACTIVE = 'INACTIVE',
}

// Appointment status
export enum AppointmentStatus {
  CREATED = 'CREATED',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  CHECKED_IN = 'CHECKED_IN',
  CHECKED_OUT = 'CHECKED_OUT',
  REVOKED = 'REVOKED',
}

// Access type
export enum AccessType {
  CHECK_IN = 'CHECK_IN',
  CHECK_OUT = 'CHECK_OUT',
}

// Checkout mode
export enum CheckoutMode {
  NORMAL = 'NORMAL',
  ARBITRARY = 'ARBITRARY',
}

// Access method
export enum AccessMethod {
  QR = 'QR',
  SMS_CODE = 'SMS_CODE',
  MANUAL = 'MANUAL',
}

// Visitor conduct
export enum VisitorConduct {
  GOOD = 'GOOD',
  BAD = 'BAD',
}

// Gender
export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}

export interface ApiError {
  success: false
  message: string
  errorCode: string
  details: Record<string, string>
  timestamp: string
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
}

// Auth Types
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  phone?: string
  password: string
  passwordStrengthScore?: number
}

export interface LoginResponse {
  accessToken?: string // Alternative field name
  token?: string // Backend uses 'token' field
  refreshToken?: string
  tokenType?: string
  expiresIn?: number
  accountId: number
  username: string
  email: string
  firstName: string
  lastName: string
  fullName?: string
  phone?: string
  requireDomainSelection: boolean
  requiresDomainSelection?: boolean // Backend uses this field name
  availableDomains: DomainOption[]
  noDomainAccess?: boolean
}

export interface DomainOption {
  domainId: number
  domainName: string
  domainType: DomainType
  roles: string // Comma-separated string from backend
}

export interface SelectDomainRequest {
  accountId: number
  domainId: number
}

export interface SelectDomainResponse {
  token: string
  tokenType: string
  expiresIn: number
  domainId: number
  domainName: string
  domainType?: string
  roles: string
  permissions?: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

// Domain Types
export const DomainType = {
  ESTATE: 'ESTATE',
  OFFICE_COMPLEX: 'OFFICE_COMPLEX',
  SCHOOL: 'SCHOOL',
  HOSPITAL: 'HOSPITAL',
  HOTEL: 'HOTEL',
  EVENT_CENTER: 'EVENT_CENTER',
  FACTORY: 'FACTORY',
  WAREHOUSE: 'WAREHOUSE',
  GOVERNMENT: 'GOVERNMENT',
  OTHER: 'OTHER',
} as const

export type DomainType = (typeof DomainType)[keyof typeof DomainType]

export const DomainStatus = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  ARCHIVED: 'ARCHIVED',
} as const

export type DomainStatus = (typeof DomainStatus)[keyof typeof DomainStatus]

export interface Domain {
  id: number
  name: string
  type: DomainType
  status: DomainStatus
  address: string
  city: string
  state: string
  country: string
  contactEmail: string
  contactPhone?: string
  eventStartDate?: string
  eventEndDate?: string
  activeMemberCount: number
  createdAt: string
  // UI-only fields (may not be in all responses)
  logoUrl?: string
  sector?: string
  phone?: string
  info?: string
  updatedAt?: string
  createdBy?: string
  totalMembers?: number
  totalVisitors?: number
  zipCode?: string
  timezone?: string
  businessHours?: string
  subscriptionEnd?: string
  // Chief admin information
  chiefAdminName?: string
  chiefAdminEmail?: string
  chiefAdminPhone?: string
}

export interface CreateDomainRequest {
  domainName: string
  domainType: DomainType
  address: string
  city: string
  state: string
  country: string
  zipCode?: string
  contactEmail: string
  contactPhone?: string
  timezone: string
  businessHours?: string
}

export interface UpdateDomainRequest {
  domainName?: string
  address?: string
  city?: string
  state?: string
  country?: string
  zipCode?: string
  contactEmail?: string
  contactPhone?: string
  timezone?: string
  businessHours?: string
}

export interface DomainOnboardingRequest {
  domainName: string
  adminEmail: string
  address?: string
  city?: string
  state?: string
  country?: string
  info?: string
  type?: string
  contactPhone?: string
  sector?: string
}

// Account Types
export const AccountStatus = {
  ACTIVE: 'ACTIVE',
  LOCKED: 'LOCKED',
  DEACTIVATED: 'DEACTIVATED',
} as const

export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus]

export interface Account {
  accountId: number
  username: string
  email: string
  firstName: string
  lastName: string
  phoneNumber?: string
  status: AccountStatus
  isEmailVerified: boolean
  isPhoneVerified: boolean
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
  profilePictureUrl?: string
}

export interface CreateAccountRequest {
  username: string
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
  passwordStrengthScore?: number
}

// Membership Types
export const MembershipStatus = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  REVOKED: 'REVOKED',
} as const

export type MembershipStatus =
  (typeof MembershipStatus)[keyof typeof MembershipStatus]

export interface Membership {
  id: number
  membershipId?: number // Alias for backward compatibility
  accountId: number
  domainId: number
  accountFullName: string
  accountEmail: string
  domainName: string
  status: MembershipStatus
  roles: string[]
  joinedAt: string
  lastAccessAt?: string
  suspendedAt?: string
  revokedAt?: string
  profileTitle?: string
  profileDepartment?: string
  profileOfficeLocation?: string
  membershipPosition?: string
  membershipUnit?: string
  addedByName?: string
  createdAt?: string
}

export interface CreateMembershipRequest {
  accountId: number
  roles: string[]
  profileTitle?: string
  profileDepartment?: string
  profileOfficeLocation?: string
}

export interface UpdateMembershipRolesRequest {
  roles: string[]
}

export interface UpdateMembershipProfileRequest {
  premisesNumber?: string
  department?: string
  division?: string
  jobTitle?: string
  nationalId?: string
  dateOfBirth?: string
}

export interface MembershipProfile {
  membershipId: number
  accountId: number
  domainId: number
  accountName: string
  domainName: string
  profileTitle?: string
  profileDepartment?: string
  profileOfficeLocation?: string
  profileBio?: string
  profileSkills?: string[]
  updatedAt: string
}

// User Types (for organization users)
export interface User {
  id: string
  domainId?: string
  domainName?: string
  fullName: string
  email: string
  phone?: string
  role: string
  department?: string
  status: string
  createdAt: string
  updatedAt: string
}

// Bootstrap Types
export interface BootstrapStatus {
  initialized: boolean
  hasAdminAccount: boolean
  adminUsername?: string
  createdAt?: string
}

export interface CreateAdminRequest {
  username: string
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber?: string
}

// Appointment Types
export const AppointmentStatus = {
  ACTIVE: 'ACTIVE',
  CURRENT: 'CURRENT',
  USED: 'USED',
  CANCELED: 'CANCELED',
  EXPIRED: 'EXPIRED',
} as const

export type AppointmentStatus =
  (typeof AppointmentStatus)[keyof typeof AppointmentStatus]

export const Gender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER',
  PREFER_NOT_TO_SAY: 'PREFER_NOT_TO_SAY',
} as const

export type Gender = (typeof Gender)[keyof typeof Gender]

export interface Appointment {
  id: string
  domainId: number
  domainName?: string
  domainLogoUrl?: string
  // Host information
  hostMembershipId: number
  hostName: string
  hostEmail: string
  hostPhone?: string
  hostPosition?: string
  hostLocation?: string
  // Visitor information
  visitorId: number
  visitorName: string
  visitorEmail?: string
  visitorPhone?: string
  visitorGender?: Gender
  // Appointment details
  appointmentStart: string
  appointmentEnd: string
  purpose?: string
  securityNote?: string
  visitorNote?: string
  identityMeans?: string
  // Companion and vehicle details
  permittedCompanionCount: number
  permitVehicle: boolean
  expectedVehicleCount: number
  vehicleDescription?: string
  // Payment (for events)
  isPaidEvent: boolean
  paymentReference?: string
  // Access codes
  useSmsCode: boolean
  smsCode?: string
  qrUuidEncrypted?: string
  // Status
  status: AppointmentStatus
  // Timestamps
  createdAt: string
  updatedAt: string
}

export interface CreateAppointmentRequest {
  // Visitor information
  visitorName: string
  visitorEmail?: string
  visitorPhone?: string
  visitorGender?: string
  // Appointment timing
  appointmentStart: string
  appointmentEnd: string
  // Visit details
  purpose?: string
  securityNote?: string
  visitorNote?: string
  identityMeans?: string
  // Companions and vehicles
  permittedCompanionCount?: number
  permitVehicle?: boolean
  expectedVehicleCount?: number
  vehicleDescription?: string
  // Payment (for paid events)
  isPaidEvent?: boolean
  paymentReference?: string
  // Access method
  useSmsCode?: boolean
  // Save visitor for future use
  saveVisitor?: boolean
  // Nickname/casual name for the visitor (saved in account_contact relationship)
  visitorNickname?: string
}

export interface UpdateAppointmentRequest {
  // Appointment timing
  appointmentStart?: string
  appointmentEnd?: string
  // Visit details
  purpose?: string
  securityNote?: string
  visitorNote?: string
  identityMeans?: string
  // Companions and vehicles
  permittedCompanionCount?: number
  permitVehicle?: boolean
  expectedVehicleCount?: number
  vehicleDescription?: string
  // Payment reference
  paymentReference?: string
}

export const AppointmentEventType = {
  CREATED: 'CREATED',
  UPDATED: 'UPDATED',
  CHECKED_IN: 'CHECKED_IN',
  CHECKED_OUT: 'CHECKED_OUT',
  CANCELED: 'CANCELED',
  EXPIRED: 'EXPIRED',
} as const

export type AppointmentEventType =
  (typeof AppointmentEventType)[keyof typeof AppointmentEventType]

export interface AppointmentEvent {
  id: number
  domainId: number
  appointmentId: number
  eventType: AppointmentEventType
  performedBy?: {
    id: number
    name: string
    email: string
  }
  eventNote?: string
  createdAt: string
}

// Visitor Types
export interface Visitor {
  id: number
  domainId: number
  fullName: string
  email?: string
  phone?: string
  gender?: Gender
  isBlacklisted: boolean
  createdAt: string
  updatedAt: string
}

// Contact Types (cross-domain contacts owned by accounts)
export interface ContactSearchResult {
  id: number
  contactName: string
  email?: string
  phone?: string
  gender?: string
  nickname?: string
  displayLabel: string
}

export interface ContactResponse {
  id: number
  contactName: string
  email?: string
  phone?: string
  gender?: string
  nickname?: string
  linkedAccountsCount: number
  linkedAt?: string
  createdAt?: string
}

export interface UpdateContactRequest {
  contactName?: string
  email?: string
  phone?: string
  gender?: string
  nickname?: string
}

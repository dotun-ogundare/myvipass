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

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  accountId: number
  username: string
  email: string
  firstName: string
  lastName: string
  requireDomainSelection: boolean
  availableDomains: DomainOption[]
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

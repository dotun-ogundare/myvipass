import {
  UserRole,
  DomainStatus,
  UserStatus,
  AppointmentStatus,
  Gender,
  VisitorConduct,
  AccessType,
  AccessMethod,
  CheckoutMode,
} from './enums'

// Domain
export interface Domain {
  id: string
  name: string
  address?: string
  phone?: string
  type?: string
  subType?: string
  info?: string
  logoUrl?: string
  status: DomainStatus
  startDate?: string
  endDate?: string
  createdAt: string
  updatedAt: string
}

// User
export interface User {
  id: string
  domainId?: string
  domainName?: string
  domainLogoUrl?: string
  domainType?: string
  organizationName?: string
  organizationSector?: string
  fullName: string
  email: string
  phone?: string
  role: UserRole
  department?: string
  officeLocation?: string
  officeNumber?: string
  status: UserStatus
  lastLogin?: string
  createdAt: string
  updatedAt: string
}

// Visitor
export interface Visitor {
  id: string
  domainId: string
  fullName: string
  email?: string
  phone?: string
  gender?: Gender
  createdAt: string
  updatedAt: string
}

// Visitor Blacklist
export interface VisitorBlacklist {
  id: string
  domainId: string
  visitorId: string
  visitor?: Visitor
  reason?: string
  blacklistedBy?: string
  createdAt: string
}

// Appointment
export interface Appointment {
  id: string
  domainId: string
  visitorId: string
  visitor?: Visitor
  hostUserId: string
  hostUser?: User
  appointmentStart: string
  appointmentEnd?: string
  purpose?: string
  visitingWith: number
  identityMeans?: string
  securityNote?: string
  visitorNote?: string
  useSmsCode: boolean
  smsCode?: string
  qrPayload: string
  status: AppointmentStatus
  plateNumber?: string
  carDescription?: string
  createdAt: string
  updatedAt: string
}

// Access Log
export interface AccessLog {
  id: string
  appointmentId: string
  domainId: string
  accessType: AccessType
  checkoutMode?: CheckoutMode
  checkoutReason?: string
  accessedBy?: string
  accessedAt: string
  method: AccessMethod
}

// Security Remark
export interface SecurityRemark {
  id: string
  appointmentId: string
  domainId: string
  conduct?: VisitorConduct
  remark?: string
  sharedWithHost: boolean
  createdBy?: string
  createdAt: string
}

// Auth
export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  refreshToken: string
  type: string
  userId: string
  email: string
  fullName: string
  role: UserRole
  domainId?: string
  domainName?: string
  domainLogoUrl?: string
  domainType?: string
}

// API Response
export interface ApiResponse<T> {
  success: boolean
  message?: string
  data?: T
  metadata?: Record<string, any>
  timestamp: string
}

// Page Response
export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
  first: boolean
}

// Error Response
export interface ErrorResponse {
  error: string
  message: string
  status: number
  path: string
  details?: string[]
  timestamp: string
}

// Create/Update DTOs
export interface CreateDomainDto {
  name: string
  address?: string
  phone?: string
  type?: string
  subType?: string
  info?: string
  adminEmail: string
  adminName: string
  adminPhone?: string
}

export interface CreateUserDto {
  fullName: string
  email: string
  phone?: string
  role: UserRole
  department?: string
  officeLocation?: string
  officeNumber?: string
  password: string
}

export interface CreateAppointmentDto {
  visitorName: string
  visitorEmail?: string
  visitorPhone?: string
  visitorGender?: Gender
  appointmentStart: string
  appointmentEnd?: string
  purpose?: string
  visitingWith: number
  identityMeans?: string
  securityNote?: string
  visitorNote?: string
  useSmsCode: boolean
  plateNumber?: string
  carDescription?: string
  saveVisitor?: boolean
}

export interface UpdateAppointmentDto {
  appointmentStart?: string
  appointmentEnd?: string
  purpose?: string
  visitingWith?: number
  identityMeans?: string
  securityNote?: string
  visitorNote?: string
  plateNumber?: string
  carDescription?: string
}

export interface CreateSecurityRemarkDto {
  conduct?: VisitorConduct
  remark?: string
  sharedWithHost: boolean
}

export interface CheckInDto {
  qrPayload?: string
  smsCode?: string
  method: AccessMethod
}

export interface CheckOutDto {
  appointmentId: string
  checkoutMode: CheckoutMode
  checkoutReason?: string
}

// Dashboard Stats
export interface DashboardStats {
  totalDomains?: number
  activeDomains?: number
  suspendedDomains?: number
  totalUsers?: number
  totalAppointments?: number
  todaysAppointments?: number
  pendingCheckIns?: number
  activeVisitors?: number
}

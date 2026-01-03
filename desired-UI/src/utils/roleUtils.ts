import { UserRole } from '@/types/enums'

/**
 * Get role label based on domain type
 */
export const getRoleLabel = (role: UserRole, type?: string): string => {
  if (type === 'Residential Estate') {
    switch (role) {
      case UserRole.ORG_CHIEF_ADMIN:
        return 'Estate Admin'
      case UserRole.ORG_ADMIN:
        return 'Admin'
      case UserRole.ORG_USER:
        return 'Resident'
      case UserRole.ORG_SECURITY_CONTROL:
        return 'Estate Security'
      default:
        return role
    }
  } else if (type === 'Event') {
    switch (role) {
      case UserRole.ORG_CHIEF_ADMIN:
        return 'Chief Host'
      case UserRole.ORG_ADMIN:
        return 'Host Manager'
      case UserRole.ORG_USER:
        return 'Host'
      case UserRole.ORG_SECURITY_CONTROL:
        return 'Access Control'
      default:
        return role
    }
  } else {
    // Enterprise, Public Institution, Other
    switch (role) {
      case UserRole.ORG_CHIEF_ADMIN:
        return 'Chief Admin'
      case UserRole.ORG_ADMIN:
        return 'Admin'
      case UserRole.ORG_USER:
        return 'Internal Host'
      case UserRole.ORG_SECURITY_CONTROL:
        return 'Security'
      default:
        return role
    }
  }
}

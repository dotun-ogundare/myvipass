import { DomainType } from '../types'

/**
 * Maps internal role names to display names based on domain type
 */
export const getRoleDisplayName = (
  role: string,
  domainType: DomainType | string | undefined
): string => {
  // Clean the role name by removing prefixes
  const cleanRole = role.replace('ROLE_', '').replace('DOMAIN_', '').trim()

  // Default to ORGANIZATION if domainType is undefined or unrecognized
  const normalizedDomainType = domainType?.toUpperCase() || 'ORGANIZATION'

  // Map roles based on domain type
  if (normalizedDomainType === 'ESTATE') {
    switch (cleanRole) {
      case 'CHIEF_ADMIN':
        return 'CHIEF ADMIN'
      case 'ADMIN':
        return 'SUPPORTING ADMIN'
      case 'USER':
        return 'RESIDENT'
      case 'SECURITY_CONTROL':
        return 'SECURITY'
      default:
        return cleanRole
          .split('_')
          .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
          .join(' ')
    }
  } else if (
    normalizedDomainType === 'EVENT' ||
    normalizedDomainType === 'EVENT_CENTER'
  ) {
    switch (cleanRole) {
      case 'CHIEF_ADMIN':
        return 'EVENT OWNER'
      case 'ADMIN':
        return 'EVENT CO-OWNER'
      case 'USER':
        return 'EVENT STAKEHOLDER'
      case 'SECURITY_CONTROL':
        return 'SECURITY'
      default:
        return cleanRole
          .split('_')
          .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
          .join(' ')
    }
  } else {
    // Default to ORGANIZATION naming
    switch (cleanRole) {
      case 'CHIEF_ADMIN':
        return 'CHIEF ADMIN'
      case 'ADMIN':
        return 'ADMIN'
      case 'USER':
        return 'STAFF'
      case 'SECURITY_CONTROL':
        return 'SECURITY'
      default:
        return cleanRole
          .split('_')
          .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
          .join(' ')
    }
  }
}

/**
 * Gets the full role title for dashboard header
 */
export const getRoleFullTitle = (
  role: string | string[],
  domainType: DomainType | string | undefined
): string => {
  // Handle array or comma-separated string
  let cleanRole = ''

  if (Array.isArray(role)) {
    // If it's an array, get the highest priority role
    const roleHierarchy: Record<string, number> = {
      DOMAIN_CHIEF_ADMIN: 4,
      CHIEF_ADMIN: 4,
      DOMAIN_ADMIN: 3,
      ADMIN: 3,
      DOMAIN_SECURITY_CONTROL: 2,
      SECURITY_CONTROL: 2,
      DOMAIN_USER: 1,
      USER: 1,
    }

    let highestRole = role[0] || ''
    let highestPriority = 0

    role.forEach((r) => {
      const cleaned = r.replace('ROLE_', '').replace('DOMAIN_', '')
      const priority = roleHierarchy[cleaned] || 0
      if (priority > highestPriority) {
        highestPriority = priority
        highestRole = r
      }
    })

    cleanRole = highestRole.replace('ROLE_', '').replace('DOMAIN_', '').trim()
  } else {
    // If it's a string, check if it contains comma-separated roles
    const roles = role.split(',').map((r) => r.trim())

    if (roles.length > 1) {
      const roleHierarchy: Record<string, number> = {
        DOMAIN_CHIEF_ADMIN: 4,
        CHIEF_ADMIN: 4,
        DOMAIN_ADMIN: 3,
        ADMIN: 3,
        DOMAIN_SECURITY_CONTROL: 2,
        SECURITY_CONTROL: 2,
        DOMAIN_USER: 1,
        USER: 1,
      }

      let highestRole = roles[0]
      let highestPriority = 0

      roles.forEach((r) => {
        const cleaned = r.replace('ROLE_', '').replace('DOMAIN_', '')
        const priority = roleHierarchy[cleaned] || 0
        if (priority > highestPriority) {
          highestPriority = priority
          highestRole = r
        }
      })

      cleanRole = highestRole.replace('ROLE_', '').replace('DOMAIN_', '').trim()
    } else {
      cleanRole = role.replace('ROLE_', '').replace('DOMAIN_', '').trim()
    }
  }

  // Default to ORGANIZATION if domainType is undefined or unrecognized
  const normalizedDomainType = domainType?.toUpperCase() || 'ORGANIZATION'

  // Map roles based on domain type
  if (normalizedDomainType === 'ESTATE') {
    switch (cleanRole) {
      case 'CHIEF_ADMIN':
        return 'CHIEF ADMINISTRATOR'
      case 'ADMIN':
        return 'SUPPORTING ADMINISTRATOR'
      case 'USER':
        return 'RESIDENT'
      case 'SECURITY_CONTROL':
        return 'SECURITY'
      default:
        return cleanRole
          .split('_')
          .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
          .join(' ')
    }
  } else if (
    normalizedDomainType === 'EVENT' ||
    normalizedDomainType === 'EVENT_CENTER'
  ) {
    switch (cleanRole) {
      case 'CHIEF_ADMIN':
        return 'EVENT OWNER'
      case 'ADMIN':
        return 'EVENT CO-OWNER'
      case 'USER':
        return 'EVENT STAKEHOLDER'
      case 'SECURITY_CONTROL':
        return 'SECURITY'
      default:
        return cleanRole
          .split('_')
          .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
          .join(' ')
    }
  } else {
    // Default to ORGANIZATION naming
    switch (cleanRole) {
      case 'CHIEF_ADMIN':
        return 'CHIEF ADMINISTRATOR'
      case 'ADMIN':
        return 'ADMINISTRATOR'
      case 'USER':
        return 'STAFF'
      case 'SECURITY_CONTROL':
        return 'SECURITY'
      default:
        return cleanRole
          .split('_')
          .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
          .join(' ')
    }
  }
}

/**
 * Formats an array of roles, returning the highest priority role's display name
 */
export const formatRoles = (
  roles: string[] | undefined,
  domainType: DomainType | string | undefined
): string => {
  if (!roles || roles.length === 0) {
    return getRoleDisplayName('USER', domainType)
  }

  // Role hierarchy: CHIEF_ADMIN > ADMIN > SECURITY_CONTROL > USER
  const roleHierarchy: Record<string, number> = {
    DOMAIN_CHIEF_ADMIN: 4,
    CHIEF_ADMIN: 4,
    DOMAIN_ADMIN: 3,
    ADMIN: 3,
    DOMAIN_SECURITY_CONTROL: 2,
    SECURITY_CONTROL: 2,
    DOMAIN_USER: 1,
    USER: 1,
  }

  // Find the highest role
  let highestRole = roles[0]
  let highestPriority = 0

  roles.forEach((role) => {
    const cleaned = role.replace('ROLE_', '').replace('DOMAIN_', '')
    const priority = roleHierarchy[cleaned as keyof typeof roleHierarchy] || 0
    if (priority > highestPriority) {
      highestPriority = priority
      highestRole = role
    }
  })

  return getRoleDisplayName(highestRole, domainType)
}

/**
 * Formats a roles string (comma-separated) to display the highest role
 */
export const formatRolesString = (
  rolesString: string,
  domainType: DomainType | string | undefined
): string => {
  if (!rolesString) return getRoleDisplayName('USER', domainType)

  const rolesArray = rolesString.split(',').map((r) => r.trim())
  return formatRoles(rolesArray, domainType)
}

/**
 * Gets available role options for the Add Member form based on domain type and current user's role
 */
export const getAvailableRoleOptions = (
  domainType: DomainType | string | undefined,
  isDomainChiefAdmin: boolean
): Array<{ value: string; label: string }> => {
  const normalizedDomainType = domainType?.toUpperCase() || 'ORGANIZATION'

  if (isDomainChiefAdmin) {
    // Chief admin can add all roles except chief admin itself
    if (normalizedDomainType === 'ESTATE') {
      return [
        { value: 'DOMAIN_ADMIN', label: 'SUPPORTING ADMIN' },
        { value: 'DOMAIN_USER', label: 'RESIDENT' },
        { value: 'DOMAIN_SECURITY_CONTROL', label: 'SECURITY' },
      ]
    } else if (
      normalizedDomainType === 'EVENT' ||
      normalizedDomainType === 'EVENT_CENTER'
    ) {
      return [
        { value: 'DOMAIN_ADMIN', label: 'EVENT CO-OWNER' },
        { value: 'DOMAIN_USER', label: 'EVENT STAKEHOLDER' },
        { value: 'DOMAIN_SECURITY_CONTROL', label: 'SECURITY' },
      ]
    } else {
      // ORGANIZATION and other types
      return [
        { value: 'DOMAIN_ADMIN', label: 'ADMIN' },
        { value: 'DOMAIN_USER', label: 'STAFF' },
        { value: 'DOMAIN_SECURITY_CONTROL', label: 'SECURITY' },
      ]
    }
  } else {
    // Regular domain admin can only add domain users
    if (normalizedDomainType === 'ESTATE') {
      return [{ value: 'DOMAIN_USER', label: 'RESIDENT' }]
    } else if (
      normalizedDomainType === 'EVENT' ||
      normalizedDomainType === 'EVENT_CENTER'
    ) {
      return [{ value: 'DOMAIN_USER', label: 'EVENT STAKEHOLDER' }]
    } else {
      // ORGANIZATION and other types
      return [{ value: 'DOMAIN_USER', label: 'STAFF' }]
    }
  }
}

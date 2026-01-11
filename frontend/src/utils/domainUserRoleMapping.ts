/**
 * Maps domain types to user-friendly role names for DOMAIN_USER role
 */
export const getUserRoleLabel = (domainType: string | undefined): string => {
  if (!domainType) return 'Staff'

  switch (domainType.toUpperCase()) {
    case 'ESTATE':
      return 'Resident'
    case 'EVENT':
    case 'EVENT_CENTER':
      return 'Event Stakeholder'
    case 'ORGANIZATION':
    default:
      return 'Staff'
  }
}

/**
 * Get domain type display name
 */
export const getDomainTypeDisplayName = (
  domainType: string | undefined
): string => {
  if (!domainType) return 'Organization'

  switch (domainType.toUpperCase()) {
    case 'ESTATE':
      return 'Estate'
    case 'EVENT_CENTER':
      return 'Event Center'
    case 'ORGANIZATION':
    default:
      return 'Organization'
  }
}

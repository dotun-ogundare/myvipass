import React, { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { authService } from '../services/authService'
import type { DomainOption, DomainType } from '../types'

interface User {
  accountId: number
  username: string
  email: string
  firstName: string
  lastName: string
  fullName?: string
  phone?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  isSuperAdmin: boolean
  noDomainAccess: boolean
  activeDomain: DomainOption | null
  availableDomains: DomainOption[]
  login: (
    email: string,
    password: string,
  ) => Promise<{
    isSuperAdmin: boolean
    noDomainAccess: boolean
    availableDomains: DomainOption[]
  }>
  selectDomain: (
    domainId: number,
    accountId?: number,
    domainsToUse?: DomainOption[],
  ) => Promise<void>
  logout: () => Promise<void>
  refreshAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    console.error(
      'useAuth called outside of AuthProvider! Check App.tsx structure',
    )
    console.trace('Stack trace:')
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [noDomainAccess, setNoDomainAccess] = useState(false)
  const [activeDomain, setActiveDomain] = useState<DomainOption | null>(null)
  const [availableDomains, setAvailableDomains] = useState<DomainOption[]>([])

  // Helper function to check if user has SUPER_ADMIN role
  const checkSuperAdmin = (domains: DomainOption[]): boolean => {
    return domains.some((domain) => {
      // Roles come as comma-separated string from backend
      const roles = domain.roles
        ? domain.roles.split(',').map((r) => r.trim())
        : []
      console.log('Checking domain:', domain.domainName, 'roles:', roles)
      return roles.includes('SUPER_ADMIN')
    })
  }

  // Load auth state from localStorage on mount
  useEffect(() => {
    const loadAuthState = () => {
      try {
        const token = localStorage.getItem('accessToken')
        const storedUser = localStorage.getItem('user')
        const storedDomain = localStorage.getItem('activeDomain')
        const storedDomains = localStorage.getItem('availableDomains')
        const storedNoDomainAccess = localStorage.getItem('noDomainAccess')

        console.log('AuthContext - Loading from localStorage:', {
          hasToken: !!token,
          hasUser: !!storedUser,
          hasActiveDomain: !!storedDomain,
          hasAvailableDomains: !!storedDomains,
          storedDomainValue: storedDomain,
        })

        if (token && storedUser) {
          setUser(JSON.parse(storedUser))
        }

        if (storedDomain) {
          const parsedDomain = JSON.parse(storedDomain)
          console.log('AuthContext - Setting activeDomain:', parsedDomain)
          setActiveDomain(parsedDomain)
        }

        if (storedDomains) {
          const domains = JSON.parse(storedDomains)
          console.log('AuthContext - Setting availableDomains:', domains)
          setAvailableDomains(domains)
          setIsSuperAdmin(checkSuperAdmin(domains))
        }

        if (storedNoDomainAccess) {
          setNoDomainAccess(JSON.parse(storedNoDomainAccess))
        }
      } catch (error) {
        console.error('Failed to load auth state:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadAuthState()
  }, [])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const response = await authService.login({ email, password })
      const data = response.data

      console.log('AuthContext - Login response data:', data)
      console.log('AuthContext - noDomainAccess:', data.noDomainAccess)

      // Store tokens if provided (for single domain auto-login or no-domain access)
      // Backend uses 'token' field, but we also check 'accessToken' for compatibility
      const authToken = data.token || data.accessToken
      if (authToken) {
        localStorage.setItem('accessToken', authToken)
      }

      // Store user info
      const userData: User = {
        accountId: data.accountId,
        username: data.username,
        email: data.email,
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        fullName:
          data.fullName ||
          `${data.firstName || ''} ${data.lastName || ''}`.trim(),
        phone: data.phone || '', // Use phone from API response, leave empty if not available
      }
      console.log('AuthContext - Created userData:', userData)
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))

      // Check if user has no domain access
      const hasNoDomainAccess =
        data.noDomainAccess === true || data.availableDomains.length === 0
      setNoDomainAccess(hasNoDomainAccess)
      localStorage.setItem('noDomainAccess', JSON.stringify(hasNoDomainAccess))

      // Store available domains
      setAvailableDomains(data.availableDomains || [])
      localStorage.setItem(
        'availableDomains',
        JSON.stringify(data.availableDomains || []),
      )

      // Check if user is super admin (only if they have domains)
      const superAdmin = hasNoDomainAccess
        ? false
        : checkSuperAdmin(data.availableDomains)
      console.log('🔐 Super admin check result:', superAdmin)
      console.log('📋 Available domains:', data.availableDomains)
      setIsSuperAdmin(superAdmin)

      // Don't auto-select domain - always let user select from dialog
      // This avoids race conditions and ensures proper domain context

      return {
        isSuperAdmin: superAdmin,
        noDomainAccess: hasNoDomainAccess,
        availableDomains: data.availableDomains || [],
      }
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const selectDomain = async (
    domainId: number,
    accountId?: number,
    domainsToUse?: DomainOption[],
  ) => {
    setIsLoading(true)
    try {
      // Use the provided accountId or fall back to user.accountId
      const effectiveAccountId = accountId ?? user?.accountId

      if (!effectiveAccountId) {
        throw new Error('No account ID available')
      }

      console.log('AuthContext - selectDomain called:', {
        domainId,
        accountId: effectiveAccountId,
        domainsToUse,
        availableDomains,
      })

      const response = await authService.selectDomain({
        accountId: effectiveAccountId,
        domainId,
      })
      const data = response.data

      console.log('AuthContext - selectDomain response:', data)

      // Update tokens (backend returns 'token', not 'accessToken')
      localStorage.setItem('accessToken', data.token)
      // Note: selectDomain doesn't return a refresh token, we keep the existing one

      // Store active domain
      localStorage.setItem('activeDomainId', data.domainId.toString())

      // Use provided domains or fall back to state (state may not be updated yet when called from login)
      const domainsSource = domainsToUse || availableDomains
      console.log('AuthContext - domainsSource:', domainsSource)

      const selectedDomain = domainsSource.find((d) => d.domainId === domainId)
      console.log('AuthContext - selectedDomain found:', selectedDomain)

      if (selectedDomain) {
        // Keep roles as string (already comes as comma-separated from backend)
        const domainWithDetails: DomainOption = {
          ...selectedDomain,
          roles: data.roles || '',
        }
        console.log('AuthContext - Setting activeDomain:', domainWithDetails)
        setActiveDomain(domainWithDetails)
        localStorage.setItem('activeDomain', JSON.stringify(domainWithDetails))
      } else {
        console.error('AuthContext - Domain not found in available domains!')
        // Fallback: create domain from response data
        const fallbackDomain: DomainOption = {
          domainId: data.domainId,
          domainName: data.domainName || 'Unknown',
          domainType: (data.domainType as DomainType) || 'ORGANIZATION',
          roles: data.roles || '',
        }
        console.log('AuthContext - Using fallback domain:', fallbackDomain)
        setActiveDomain(fallbackDomain)
        localStorage.setItem('activeDomain', JSON.stringify(fallbackDomain))
      }
    } catch (error) {
      console.error('Domain selection failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      await authService.logout()
    } catch (error) {
      console.error('Logout request failed:', error)
    } finally {
      // Clear state and localStorage
      setUser(null)
      setActiveDomain(null)
      setAvailableDomains([])
      setNoDomainAccess(false)
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('activeDomainId')
      localStorage.removeItem('user')
      localStorage.removeItem('activeDomain')
      localStorage.removeItem('availableDomains')
      localStorage.removeItem('noDomainAccess')
      setIsLoading(false)
    }
  }

  const refreshAuth = async () => {
    const refreshToken = localStorage.getItem('refreshToken')
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }

    try {
      const response = await authService.refreshToken({ refreshToken })
      const data = response.data
      const newAccessToken = data.accessToken || data.token || ''
      const newRefreshToken = data.refreshToken || ''

      if (newAccessToken) {
        localStorage.setItem('accessToken', newAccessToken)
      }
      if (newRefreshToken) {
        localStorage.setItem('refreshToken', newRefreshToken)
      }
    } catch (error) {
      console.error('Token refresh failed:', error)
      await logout()
      throw error
    }
  }

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading,
    isSuperAdmin,
    noDomainAccess,
    activeDomain,
    availableDomains,
    login,
    selectDomain,
    logout,
    refreshAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

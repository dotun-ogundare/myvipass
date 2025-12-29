import React, { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { authService } from '../services/authService'
import type { DomainOption } from '../types'

interface User {
  accountId: number
  username: string
  email: string
  firstName: string
  lastName: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  activeDomain: DomainOption | null
  availableDomains: DomainOption[]
  login: (email: string, password: string) => Promise<void>
  selectDomain: (domainId: number) => Promise<void>
  logout: () => Promise<void>
  refreshAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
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
  const [activeDomain, setActiveDomain] = useState<DomainOption | null>(null)
  const [availableDomains, setAvailableDomains] = useState<DomainOption[]>([])

  // Load auth state from localStorage on mount
  useEffect(() => {
    const loadAuthState = () => {
      try {
        const token = localStorage.getItem('accessToken')
        const storedUser = localStorage.getItem('user')
        const storedDomain = localStorage.getItem('activeDomain')
        const storedDomains = localStorage.getItem('availableDomains')

        if (token && storedUser) {
          setUser(JSON.parse(storedUser))
        }

        if (storedDomain) {
          setActiveDomain(JSON.parse(storedDomain))
        }

        if (storedDomains) {
          setAvailableDomains(JSON.parse(storedDomains))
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

      // Store tokens
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)

      // Store user info
      const userData: User = {
        accountId: data.accountId,
        username: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
      }
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))

      // Store available domains
      setAvailableDomains(data.availableDomains)
      localStorage.setItem(
        'availableDomains',
        JSON.stringify(data.availableDomains)
      )

      // If domain selection is not required and there's only one domain, auto-select it
      if (!data.requireDomainSelection && data.availableDomains.length === 1) {
        await selectDomain(data.availableDomains[0].domainId)
      }
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const selectDomain = async (domainId: number) => {
    setIsLoading(true)
    try {
      if (!user?.accountId) {
        throw new Error('No account ID available')
      }

      const response = await authService.selectDomain({
        accountId: user.accountId,
        domainId,
      })
      const data = response.data

      // Update tokens (backend returns 'token', not 'accessToken')
      localStorage.setItem('accessToken', data.token)
      // Note: selectDomain doesn't return a refresh token, we keep the existing one

      // Store active domain
      localStorage.setItem('activeDomainId', data.domainId.toString())

      const selectedDomain = availableDomains.find(
        (d) => d.domainId === domainId
      )
      if (selectedDomain) {
        // Parse roles from comma-separated string to array
        const rolesArray = data.roles
          ? data.roles.split(',').map((r) => r.trim())
          : []

        const domainWithDetails: DomainOption = {
          ...selectedDomain,
          roles: rolesArray,
        }
        setActiveDomain(domainWithDetails)
        localStorage.setItem('activeDomain', JSON.stringify(domainWithDetails))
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
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('activeDomainId')
      localStorage.removeItem('user')
      localStorage.removeItem('activeDomain')
      localStorage.removeItem('availableDomains')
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

      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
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
    activeDomain,
    availableDomains,
    login,
    selectDomain,
    logout,
    refreshAuth,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

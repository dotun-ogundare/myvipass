import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { ErrorResponse } from '@/types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

// Create axios instance
export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor - add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('vipass_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ErrorResponse>) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('vipass_token')
      localStorage.removeItem('vipass_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

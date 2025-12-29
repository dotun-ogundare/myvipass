import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { accountService } from '../services/accountService'
import type { CreateAccountRequest, ChangePasswordRequest } from '../types'

export const useAccounts = (page: number = 0, size: number = 20) => {
  return useQuery({
    queryKey: ['accounts', page, size],
    queryFn: () => accountService.getAccounts(page, size),
  })
}

export const useAccount = (accountId: number) => {
  return useQuery({
    queryKey: ['account', accountId],
    queryFn: () => accountService.getAccount(accountId),
    enabled: !!accountId,
  })
}

export const useSearchAccounts = (
  query: string,
  page: number = 0,
  size: number = 20
) => {
  return useQuery({
    queryKey: ['accounts', 'search', query, page, size],
    queryFn: () => accountService.searchAccounts(query, page, size),
    enabled: query.length > 0,
  })
}

export const useCreateAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateAccountRequest) =>
      accountService.createAccount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}

export const useChangePassword = () => {
  return useMutation({
    mutationFn: (data: ChangePasswordRequest) =>
      accountService.changePassword(data),
  })
}

export const useLockAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (accountId: number) => accountService.lockAccount(accountId),
    onSuccess: (_, accountId) => {
      queryClient.invalidateQueries({ queryKey: ['account', accountId] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}

export const useUnlockAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (accountId: number) => accountService.unlockAccount(accountId),
    onSuccess: (_, accountId) => {
      queryClient.invalidateQueries({ queryKey: ['account', accountId] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}

export const useDeactivateAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (accountId: number) =>
      accountService.deactivateAccount(accountId),
    onSuccess: (_, accountId) => {
      queryClient.invalidateQueries({ queryKey: ['account', accountId] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}

export const useActivateAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (accountId: number) =>
      accountService.activateAccount(accountId),
    onSuccess: (_, accountId) => {
      queryClient.invalidateQueries({ queryKey: ['account', accountId] })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}

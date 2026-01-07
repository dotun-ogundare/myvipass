import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { membershipService } from '../services/membershipService'
import type {
  CreateMembershipRequest,
  UpdateMembershipRolesRequest,
  UpdateMembershipProfileRequest,
} from '../types'

export const useMembership = (membershipId: number) => {
  return useQuery({
    queryKey: ['membership', membershipId],
    queryFn: () => membershipService.getMembership(membershipId),
    enabled: !!membershipId,
  })
}

export const useMembershipsByDomain = (
  domainId: number,
  page: number = 0,
  size: number = 20
) => {
  return useQuery({
    queryKey: ['memberships', 'domain', domainId, page, size],
    queryFn: () =>
      membershipService.getMembershipsByDomain(domainId, page, size),
    enabled: !!domainId,
  })
}

export const useMembershipsByAccount = (
  accountId: number,
  page: number = 0,
  size: number = 20
) => {
  return useQuery({
    queryKey: ['memberships', 'account', accountId, page, size],
    queryFn: () =>
      membershipService.getMembershipsByAccount(accountId, page, size),
    enabled: !!accountId,
  })
}

export const useMembershipProfile = (membershipId: number) => {
  return useQuery({
    queryKey: ['membership', membershipId, 'profile'],
    queryFn: () => membershipService.getMembershipProfile(membershipId),
    enabled: !!membershipId,
  })
}

export const useCreateMembership = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateMembershipRequest) =>
      membershipService.createMembership(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberships'] })
    },
  })
}

export const useUpdateMembershipRoles = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      membershipId,
      data,
    }: {
      membershipId: number
      data: UpdateMembershipRolesRequest
    }) => membershipService.updateMembershipRoles(membershipId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['membership', variables.membershipId],
      })
      queryClient.invalidateQueries({ queryKey: ['memberships'] })
    },
  })
}

export const useUpdateMembershipProfile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      membershipId,
      data,
    }: {
      membershipId: number
      data: UpdateMembershipProfileRequest
    }) => membershipService.updateMembershipProfile(membershipId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['membership', variables.membershipId, 'profile'],
      })
    },
  })
}

export const useSuspendMembership = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (membershipId: number) =>
      membershipService.suspendMembership(membershipId),
    onSuccess: (_, membershipId) => {
      queryClient.invalidateQueries({ queryKey: ['membership', membershipId] })
      queryClient.invalidateQueries({ queryKey: ['memberships'] })
    },
  })
}

export const useActivateMembership = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (membershipId: number) =>
      membershipService.activateMembership(membershipId),
    onSuccess: (_, membershipId) => {
      queryClient.invalidateQueries({ queryKey: ['membership', membershipId] })
      queryClient.invalidateQueries({ queryKey: ['memberships'] })
    },
  })
}

export const useRevokeMembership = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (membershipId: number) =>
      membershipService.revokeMembership(membershipId),
    onSuccess: (_, membershipId) => {
      queryClient.invalidateQueries({ queryKey: ['membership', membershipId] })
      queryClient.invalidateQueries({ queryKey: ['memberships'] })
    },
  })
}

export const useRemoveMember = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (membershipId: number) =>
      membershipService.removeMember(membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberships'] })
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

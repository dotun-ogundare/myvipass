import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { domainService } from '../services/domainService'
import type {
  DomainType,
  CreateDomainRequest,
  UpdateDomainRequest,
} from '../types'

export const useDomains = (page: number = 0, size: number = 20) => {
  return useQuery({
    queryKey: ['domains', page, size],
    queryFn: () => domainService.getDomains(page, size),
  })
}

export const useAllDomains = (page: number = 0, size: number = 1000) => {
  return useQuery({
    queryKey: ['domains', 'all', page, size],
    queryFn: () => domainService.getAllDomains(page, size),
  })
}

export const useDomain = (domainId: number) => {
  return useQuery({
    queryKey: ['domain', domainId],
    queryFn: () => domainService.getDomain(domainId),
    enabled: !!domainId,
  })
}

export const useDomainsByType = (
  type: DomainType,
  page: number = 0,
  size: number = 20
) => {
  return useQuery({
    queryKey: ['domains', 'type', type, page, size],
    queryFn: () => domainService.getDomainsByType(type, page, size),
  })
}

export const useSearchDomains = (
  query: string,
  page: number = 0,
  size: number = 20
) => {
  return useQuery({
    queryKey: ['domains', 'search', query, page, size],
    queryFn: () => domainService.searchDomains(query, page, size),
    enabled: query.length > 0,
  })
}

export const useCreateDomain = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateDomainRequest) => domainService.createDomain(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

export const useUpdateDomain = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      domainId,
      data,
    }: {
      domainId: number
      data: UpdateDomainRequest
    }) => domainService.updateDomain(domainId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['domain', variables.domainId],
      })
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

export const useSuspendDomain = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (domainId: number) => domainService.suspendDomain(domainId),
    onSuccess: (_, domainId) => {
      queryClient.invalidateQueries({ queryKey: ['domain', domainId] })
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

export const useActivateDomain = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (domainId: number) => domainService.activateDomain(domainId),
    onSuccess: (_, domainId) => {
      queryClient.invalidateQueries({ queryKey: ['domain', domainId] })
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

export const useArchiveDomain = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (domainId: number) => domainService.archiveDomain(domainId),
    onSuccess: (_, domainId) => {
      queryClient.invalidateQueries({ queryKey: ['domain', domainId] })
      queryClient.invalidateQueries({ queryKey: ['domains'] })
    },
  })
}

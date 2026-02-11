import apiClient from '../lib/axios'
import type {
  ApiResponse,
  PageResponse,
  Membership,
  MembershipProfile,
  CreateMembershipRequest,
  UpdateMembershipRolesRequest,
  UpdateMembershipProfileRequest,
} from '../types'

export interface AddMemberWithSetupRequest {
  fullName: string
  email: string
  phone?: string
  domainId: number
  role: string
  membershipUnit?: string
  membershipPosition?: string
}

export interface BulkAddMembersRequest {
  emails: string[]
  domainId: number
  role: string
  membershipUnit?: string
  membershipPosition?: string
}

export interface BulkMemberResult {
  email: string
  error?: string
  membershipId?: number
}

export interface BulkAddMembersResponse {
  totalProcessed: number
  successCount: number
  failedCount: number
  successful: BulkMemberResult[]
  failed: BulkMemberResult[]
}

export const membershipService = {
  // Add member with account creation and setup email
  async addMemberWithSetup(
    data: AddMemberWithSetupRequest,
  ): Promise<ApiResponse<Membership>> {
    const response = await apiClient.post<ApiResponse<Membership>>(
      '/memberships/add-with-setup',
      data,
    )
    return response.data
  },

  // Bulk add members with account creation and setup emails
  async bulkAddMembersWithSetup(
    data: BulkAddMembersRequest,
  ): Promise<ApiResponse<BulkAddMembersResponse>> {
    const response = await apiClient.post<ApiResponse<BulkAddMembersResponse>>(
      '/memberships/bulk-add-with-setup',
      data,
    )
    return response.data
  },

  // Create membership
  async createMembership(
    data: CreateMembershipRequest,
  ): Promise<ApiResponse<Membership>> {
    const response = await apiClient.post<ApiResponse<Membership>>(
      '/memberships',
      data,
    )
    return response.data
  },

  // Get membership by ID
  async getMembership(membershipId: number): Promise<ApiResponse<Membership>> {
    const response = await apiClient.get<ApiResponse<Membership>>(
      `/memberships/${membershipId}`,
    )
    return response.data
  },

  // Get memberships by domain
  async getMembershipsByDomain(
    domainId: number,
    page: number = 0,
    size: number = 20,
  ): Promise<ApiResponse<PageResponse<Membership>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Membership>>>(
      `/memberships/domain/${domainId}`,
      {
        params: { page, size },
      },
    )
    return response.data
  },

  // Get memberships by account
  async getMembershipsByAccount(
    accountId: number,
    page: number = 0,
    size: number = 20,
  ): Promise<ApiResponse<PageResponse<Membership>>> {
    const response = await apiClient.get<ApiResponse<PageResponse<Membership>>>(
      `/memberships/account/${accountId}`,
      {
        params: { page, size },
      },
    )
    return response.data
  },

  // Update membership roles
  async updateMembershipRoles(
    membershipId: number,
    data: UpdateMembershipRolesRequest,
  ): Promise<ApiResponse<Membership>> {
    const response = await apiClient.put<ApiResponse<Membership>>(
      `/memberships/${membershipId}/roles`,
      data,
    )
    return response.data
  },

  // Suspend membership
  async suspendMembership(membershipId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/memberships/${membershipId}/suspend`,
    )
    return response.data
  },

  // Activate membership
  async activateMembership(membershipId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/memberships/${membershipId}/activate`,
    )
    return response.data
  },

  // Revoke membership
  async revokeMembership(membershipId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.post<ApiResponse<void>>(
      `/memberships/${membershipId}/revoke`,
    )
    return response.data
  },

  // Remove member from domain
  async removeMember(membershipId: number): Promise<ApiResponse<void>> {
    const response = await apiClient.delete<ApiResponse<void>>(
      `/memberships/${membershipId}`,
    )
    return response.data
  },

  // Update membership profile
  async updateMembershipProfile(
    membershipId: number,
    data: UpdateMembershipProfileRequest,
  ): Promise<ApiResponse<MembershipProfile>> {
    const response = await apiClient.put<ApiResponse<MembershipProfile>>(
      `/memberships/${membershipId}/profile`,
      data,
    )
    return response.data
  },

  // Update membership details (position and unit)
  async updateMembershipDetails(
    membershipId: number,
    data: { membershipPosition?: string; membershipUnit?: string },
  ): Promise<ApiResponse<Membership>> {
    const response = await apiClient.put<ApiResponse<Membership>>(
      `/memberships/${membershipId}`,
      data,
    )
    return response.data
  },

  // Get membership profile
  async getMembershipProfile(
    membershipId: number,
  ): Promise<ApiResponse<MembershipProfile>> {
    const response = await apiClient.get<ApiResponse<MembershipProfile>>(
      `/memberships/${membershipId}/profile`,
    )
    return response.data
  },
}

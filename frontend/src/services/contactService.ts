import { apiClient } from '../lib/axios'
import type {
  ContactSearchResult,
  ContactResponse,
  UpdateContactRequest,
} from '../types'

/**
 * Contact Service
 *
 * Handles contact-related API calls for the authenticated user.
 * Contacts are cross-domain and follow the user across all domains.
 */
export const contactService = {
  /**
   * Get all contacts for the authenticated user
   * @returns List of contacts with relationship details
   */
  async getMyContacts(): Promise<ContactResponse[]> {
    const response = await apiClient.get<ContactResponse[]>('/contacts')
    return response.data
  },

  /**
   * Create a new contact
   * @param data Contact data
   * @returns Created contact
   */
  async createContact(data: UpdateContactRequest): Promise<ContactResponse> {
    const response = await apiClient.post<ContactResponse>('/contacts', data)
    return response.data
  },

  /**
   * Search contacts by name or nickname
   * @param searchTerm Search term to match against contact name or nickname
   * @returns List of matching contacts
   */
  async searchContacts(
    searchTerm: string = '',
  ): Promise<ContactSearchResult[]> {
    const response = await apiClient.get<ContactSearchResult[]>(
      '/contacts/search',
      { params: { q: searchTerm } },
    )
    return response.data
  },

  /**
   * Update a contact
   * @param contactId Contact ID
   * @param data Update data
   * @returns Updated contact
   */
  async updateContact(
    contactId: number,
    data: UpdateContactRequest,
  ): Promise<ContactResponse> {
    const response = await apiClient.put<ContactResponse>(
      `/contacts/${contactId}`,
      data,
    )
    return response.data
  },

  /**
   * Remove a contact from the user's list
   * @param contactId Contact ID
   */
  async removeContact(contactId: number): Promise<void> {
    await apiClient.delete(`/contacts/${contactId}`)
  },

  /**
   * Remove multiple contacts from the user's list
   * @param contactIds Array of contact IDs to remove
   */
  async removeContacts(contactIds: number[]): Promise<void> {
    await apiClient.delete('/contacts/bulk', { data: contactIds })
  },
}

import { apiClient } from '../lib/axios'
import type { ContactSearchResult } from '../types'

/**
 * Contact Service
 *
 * Handles contact-related API calls for the authenticated user.
 * Contacts are cross-domain and follow the user across all domains.
 */
export const contactService = {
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
}

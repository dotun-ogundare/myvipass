package com.myvipass.app.data.local

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.*
import androidx.datastore.preferences.preferencesDataStore
import com.myvipass.app.data.model.UserSession
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "vipass_prefs")

/**
 * Manages local session storage using DataStore.
 */
@Singleton
class SessionManager @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private object PreferencesKeys {
        val TOKEN = stringPreferencesKey("jwt_token")
        val ACCOUNT_ID = longPreferencesKey("account_id")
        val EMAIL = stringPreferencesKey("email")
        val DISPLAY_NAME = stringPreferencesKey("display_name")
        val DOMAIN_ID = longPreferencesKey("domain_id")
        val DOMAIN_NAME = stringPreferencesKey("domain_name")
        val ROLES = stringPreferencesKey("roles") // Comma-separated
        val IS_LOGGED_IN = booleanPreferencesKey("is_logged_in")
    }
    
    /**
     * Observe the current user session.
     */
    val userSession: Flow<UserSession?> = context.dataStore.data.map { preferences ->
        val isLoggedIn = preferences[PreferencesKeys.IS_LOGGED_IN] ?: false
        if (!isLoggedIn) {
            null
        } else {
            UserSession(
                accountId = preferences[PreferencesKeys.ACCOUNT_ID] ?: 0L,
                email = preferences[PreferencesKeys.EMAIL] ?: "",
                displayName = preferences[PreferencesKeys.DISPLAY_NAME] ?: "",
                token = preferences[PreferencesKeys.TOKEN] ?: "",
                domainId = preferences[PreferencesKeys.DOMAIN_ID],
                domainName = preferences[PreferencesKeys.DOMAIN_NAME],
                roles = preferences[PreferencesKeys.ROLES]?.split(",")?.map { it.trim() } ?: emptyList()
            )
        }
    }
    
    /**
     * Observe login state.
     */
    val isLoggedIn: Flow<Boolean> = context.dataStore.data.map { preferences ->
        preferences[PreferencesKeys.IS_LOGGED_IN] ?: false
    }
    
    /**
     * Get current token synchronously.
     */
    suspend fun getToken(): String? {
        return context.dataStore.data.first()[PreferencesKeys.TOKEN]
    }
    
    /**
     * Get current session synchronously.
     */
    suspend fun getCurrentSession(): UserSession? {
        return userSession.first()
    }
    
    /**
     * Save user session after login (before domain selection).
     */
    suspend fun saveLoginSession(
        accountId: Long,
        email: String,
        displayName: String,
        token: String?
    ) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.ACCOUNT_ID] = accountId
            preferences[PreferencesKeys.EMAIL] = email
            preferences[PreferencesKeys.DISPLAY_NAME] = displayName
            if (token != null) {
                preferences[PreferencesKeys.TOKEN] = token
                preferences[PreferencesKeys.IS_LOGGED_IN] = true
            }
        }
    }
    
    /**
     * Save domain selection and complete login.
     */
    suspend fun saveDomainSelection(
        domainId: Long,
        domainName: String,
        roles: List<String>,
        token: String
    ) {
        context.dataStore.edit { preferences ->
            preferences[PreferencesKeys.TOKEN] = token
            preferences[PreferencesKeys.DOMAIN_ID] = domainId
            preferences[PreferencesKeys.DOMAIN_NAME] = domainName
            preferences[PreferencesKeys.ROLES] = roles.joinToString(",")
            preferences[PreferencesKeys.IS_LOGGED_IN] = true
        }
    }
    
    /**
     * Clear all session data (logout).
     */
    suspend fun clearSession() {
        context.dataStore.edit { preferences ->
            preferences.clear()
        }
    }
    
    /**
     * Check if user has domain selected.
     */
    suspend fun hasDomainSelected(): Boolean {
        return context.dataStore.data.first()[PreferencesKeys.DOMAIN_ID] != null
    }
}

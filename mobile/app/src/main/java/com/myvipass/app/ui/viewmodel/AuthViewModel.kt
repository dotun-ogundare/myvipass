package com.myvipass.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myvipass.app.data.model.DomainOption
import com.myvipass.app.data.model.LoginResponse
import com.myvipass.app.data.model.UserSession
import com.myvipass.app.data.repository.AuthRepository
import com.myvipass.app.util.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * UI state for authentication screens.
 */
data class AuthUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val loginResponse: LoginResponse? = null,
    val availableDomains: List<DomainOption> = emptyList(),
    val needsDomainSelection: Boolean = false,
    val isLoginSuccess: Boolean = false,
    val isRegisterSuccess: Boolean = false,
    val isDomainSelected: Boolean = false
)

/**
 * ViewModel for authentication operations.
 */
@HiltViewModel
class AuthViewModel @Inject constructor(
    private val authRepository: AuthRepository
) : ViewModel() {
    
    private val _uiState = MutableStateFlow(AuthUiState())
    val uiState: StateFlow<AuthUiState> = _uiState.asStateFlow()
    
    /**
     * Observe current user session.
     */
    val userSession: Flow<UserSession?> = authRepository.userSession
    
    /**
     * Observe login state.
     */
    val isLoggedIn: Flow<Boolean> = authRepository.isLoggedIn
    
    /**
     * Login with email and password.
     */
    fun login(email: String, password: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            
            when (val result = authRepository.login(email, password)) {
                is Result.Success -> {
                    val response = result.data
                    val needsDomainSelection = response.needsDomainSelection()
                    
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            loginResponse = response,
                            availableDomains = response.availableDomains,
                            needsDomainSelection = needsDomainSelection,
                            isLoginSuccess = !needsDomainSelection
                        )
                    }
                }
                is Result.Error -> {
                    _uiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Register a new user.
     */
    fun register(fullName: String, email: String, phone: String?, password: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }
            
            when (val result = authRepository.register(fullName, email, phone, password)) {
                is Result.Success -> {
                    _uiState.update {
                        it.copy(isLoading = false, isRegisterSuccess = true)
                    }
                }
                is Result.Error -> {
                    _uiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Select domain after login.
     */
    fun selectDomain(domainId: Long) {
        viewModelScope.launch {
            val accountId = _uiState.value.loginResponse?.accountId ?: return@launch
            
            _uiState.update { it.copy(isLoading = true, error = null) }
            
            when (val result = authRepository.selectDomain(accountId, domainId)) {
                is Result.Success -> {
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            isDomainSelected = true,
                            isLoginSuccess = true
                        )
                    }
                }
                is Result.Error -> {
                    _uiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Logout and clear session.
     */
    fun logout() {
        viewModelScope.launch {
            authRepository.logout()
            _uiState.value = AuthUiState()
        }
    }
    
    /**
     * Clear error message.
     */
    fun clearError() {
        _uiState.update { it.copy(error = null) }
    }
    
    /**
     * Reset state for re-login.
     */
    fun resetState() {
        _uiState.value = AuthUiState()
    }
}

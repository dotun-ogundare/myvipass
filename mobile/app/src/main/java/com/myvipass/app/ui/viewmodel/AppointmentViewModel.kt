package com.myvipass.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.myvipass.app.data.model.*
import com.myvipass.app.data.repository.AppointmentRepository
import com.myvipass.app.util.Result
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch
import javax.inject.Inject

/**
 * UI state for appointments screen.
 */
data class AppointmentsUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val appointments: List<Appointment> = emptyList(),
    val totalPages: Int = 0,
    val currentPage: Int = 0,
    val isLastPage: Boolean = false,
    val refreshing: Boolean = false
)

/**
 * UI state for appointment detail.
 */
data class AppointmentDetailUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val appointment: Appointment? = null,
    val history: List<AppointmentEvent> = emptyList(),
    val isDeleting: Boolean = false,
    val isDeleted: Boolean = false
)

/**
 * UI state for create/edit appointment.
 */
data class AppointmentFormUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val isSaved: Boolean = false,
    val appointment: Appointment? = null
)

/**
 * ViewModel for appointment operations.
 */
@HiltViewModel
class AppointmentViewModel @Inject constructor(
    private val appointmentRepository: AppointmentRepository
) : ViewModel() {
    
    private val _listUiState = MutableStateFlow(AppointmentsUiState())
    val listUiState: StateFlow<AppointmentsUiState> = _listUiState.asStateFlow()
    
    private val _detailUiState = MutableStateFlow(AppointmentDetailUiState())
    val detailUiState: StateFlow<AppointmentDetailUiState> = _detailUiState.asStateFlow()
    
    private val _formUiState = MutableStateFlow(AppointmentFormUiState())
    val formUiState: StateFlow<AppointmentFormUiState> = _formUiState.asStateFlow()
    
    /**
     * Load user's appointments.
     */
    fun loadMyAppointments(page: Int = 0, refresh: Boolean = false) {
        viewModelScope.launch {
            if (refresh) {
                _listUiState.update { it.copy(refreshing = true) }
            } else if (page == 0) {
                _listUiState.update { it.copy(isLoading = true) }
            }
            
            when (val result = appointmentRepository.getMyAppointments(page)) {
                is Result.Success -> {
                    val pageResponse = result.data
                    _listUiState.update {
                        it.copy(
                            isLoading = false,
                            refreshing = false,
                            appointments = if (page == 0) pageResponse.content else it.appointments + pageResponse.content,
                            totalPages = pageResponse.totalPages,
                            currentPage = page,
                            isLastPage = pageResponse.last
                        )
                    }
                }
                is Result.Error -> {
                    _listUiState.update {
                        it.copy(isLoading = false, refreshing = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Load more appointments (pagination).
     */
    fun loadMoreAppointments() {
        val currentState = _listUiState.value
        if (!currentState.isLastPage && !currentState.isLoading) {
            loadMyAppointments(currentState.currentPage + 1)
        }
    }
    
    /**
     * Refresh appointments list.
     */
    fun refreshAppointments() {
        loadMyAppointments(page = 0, refresh = true)
    }
    
    /**
     * Load appointment detail.
     */
    fun loadAppointmentDetail(appointmentId: String) {
        viewModelScope.launch {
            _detailUiState.update { it.copy(isLoading = true, error = null) }
            
            when (val result = appointmentRepository.getAppointment(appointmentId)) {
                is Result.Success -> {
                    _detailUiState.update {
                        it.copy(isLoading = false, appointment = result.data)
                    }
                    // Also load history
                    loadAppointmentHistory(appointmentId)
                }
                is Result.Error -> {
                    _detailUiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Load appointment history.
     */
    private fun loadAppointmentHistory(appointmentId: String) {
        viewModelScope.launch {
            when (val result = appointmentRepository.getAppointmentHistory(appointmentId)) {
                is Result.Success -> {
                    _detailUiState.update {
                        it.copy(history = result.data)
                    }
                }
                is Result.Error -> { /* Ignore history errors */ }
                is Result.Loading -> { /* No-op */ }
            }
        }
    }
    
    /**
     * Create a new appointment.
     */
    fun createAppointment(request: CreateAppointmentRequest) {
        viewModelScope.launch {
            _formUiState.update { it.copy(isLoading = true, error = null) }
            
            when (val result = appointmentRepository.createAppointment(request)) {
                is Result.Success -> {
                    _formUiState.update {
                        it.copy(isLoading = false, isSaved = true, appointment = result.data)
                    }
                }
                is Result.Error -> {
                    _formUiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Update an existing appointment.
     */
    fun updateAppointment(appointmentId: String, request: UpdateAppointmentRequest) {
        viewModelScope.launch {
            _formUiState.update { it.copy(isLoading = true, error = null) }
            
            when (val result = appointmentRepository.updateAppointment(appointmentId, request)) {
                is Result.Success -> {
                    _formUiState.update {
                        it.copy(isLoading = false, isSaved = true, appointment = result.data)
                    }
                }
                is Result.Error -> {
                    _formUiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Cancel an appointment.
     */
    fun cancelAppointment(appointmentId: String) {
        viewModelScope.launch {
            _detailUiState.update { it.copy(isDeleting = true, error = null) }
            
            when (val result = appointmentRepository.cancelAppointment(appointmentId)) {
                is Result.Success -> {
                    _detailUiState.update {
                        it.copy(isDeleting = false, isDeleted = true)
                    }
                }
                is Result.Error -> {
                    _detailUiState.update {
                        it.copy(isDeleting = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Clear form state.
     */
    fun clearFormState() {
        _formUiState.value = AppointmentFormUiState()
    }
    
    /**
     * Clear detail state.
     */
    fun clearDetailState() {
        _detailUiState.value = AppointmentDetailUiState()
    }
    
    /**
     * Clear list error.
     */
    fun clearListError() {
        _listUiState.update { it.copy(error = null) }
    }
}

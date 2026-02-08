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
 * UI state for security dashboard.
 */
data class SecurityDashboardUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val expectedVisitors: List<Appointment> = emptyList(),
    val currentVisitors: List<Appointment> = emptyList(),
    val totalPages: Int = 0,
    val currentPage: Int = 0,
    val isLastPage: Boolean = false,
    val isRefreshing: Boolean = false,
    val actionLoadingId: String? = null
)

/**
 * UI state for QR scan operation.
 */
data class ScanUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val scanResult: CheckInResponse? = null
)

/**
 * UI state for check-in/check-out operation.
 */
data class CheckInUiState(
    val isLoading: Boolean = false,
    val error: String? = null,
    val validationResult: CheckInResponse? = null,
    val checkInResult: CheckInResponse? = null,
    val isSuccess: Boolean = false
)

/**
 * ViewModel for security operations.
 */
@HiltViewModel
class SecurityViewModel @Inject constructor(
    private val appointmentRepository: AppointmentRepository
) : ViewModel() {
    
    private val _dashboardUiState = MutableStateFlow(SecurityDashboardUiState())
    val dashboardUiState: StateFlow<SecurityDashboardUiState> = _dashboardUiState.asStateFlow()
    
    private val _scanUiState = MutableStateFlow(ScanUiState())
    val scanUiState: StateFlow<ScanUiState> = _scanUiState.asStateFlow()
    
    private val _checkInUiState = MutableStateFlow(CheckInUiState())
    val checkInUiState: StateFlow<CheckInUiState> = _checkInUiState.asStateFlow()
    
    /**
     * Load dashboard data.
     */
    fun loadDashboard() {
        loadExpectedVisitors(page = 0, refresh = false)
        loadCurrentVisitors()
    }
    
    /**
     * Load expected visitors (ACTIVE status appointments for today).
     */
    fun loadExpectedVisitors(page: Int = 0, refresh: Boolean = false) {
        viewModelScope.launch {
            if (refresh) {
                _dashboardUiState.update { it.copy(isRefreshing = true) }
            } else if (page == 0) {
                _dashboardUiState.update { it.copy(isLoading = true) }
            }
            
            when (val result = appointmentRepository.getAppointmentsByStatus(AppointmentStatus.ACTIVE, page)) {
                is Result.Success -> {
                    val pageResponse = result.data
                    _dashboardUiState.update {
                        it.copy(
                            isLoading = false,
                            isRefreshing = false,
                            expectedVisitors = if (page == 0) pageResponse.content else it.expectedVisitors + pageResponse.content,
                            totalPages = pageResponse.totalPages,
                            currentPage = page,
                            isLastPage = pageResponse.last
                        )
                    }
                }
                is Result.Error -> {
                    _dashboardUiState.update {
                        it.copy(isLoading = false, isRefreshing = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Load current visitors (CURRENT status - checked in).
     */
    fun loadCurrentVisitors() {
        viewModelScope.launch {
            when (val result = appointmentRepository.getAppointmentsByStatus(AppointmentStatus.CURRENT)) {
                is Result.Success -> {
                    _dashboardUiState.update {
                        it.copy(currentVisitors = result.data.content)
                    }
                }
                is Result.Error -> { /* Ignore for now */ }
                is Result.Loading -> { /* No-op */ }
            }
        }
    }
    
    /**
     * Refresh dashboard data.
     */
    fun refreshDashboard() {
        loadExpectedVisitors(page = 0, refresh = true)
        loadCurrentVisitors()
    }
    
    /**
     * Check in by appointment ID (from dashboard).
     */
    fun checkIn(appointmentId: String) {
        viewModelScope.launch {
            _dashboardUiState.update { it.copy(actionLoadingId = appointmentId) }
            
            // Find the appointment to get QR code
            val appointment = _dashboardUiState.value.expectedVisitors.find { it.id == appointmentId }
            val qrPayload = appointment?.qrUuidEncrypted
            
            val request = CheckInRequest(qrPayload = qrPayload, appointmentId = appointmentId)
            
            when (val result = appointmentRepository.checkIn(request)) {
                is Result.Success -> {
                    _dashboardUiState.update { it.copy(actionLoadingId = null) }
                    refreshDashboard()
                }
                is Result.Error -> {
                    _dashboardUiState.update { 
                        it.copy(actionLoadingId = null, error = result.message) 
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Check out by appointment ID (from dashboard).
     */
    fun checkOut(appointmentId: String) {
        viewModelScope.launch {
            _dashboardUiState.update { it.copy(actionLoadingId = appointmentId) }
            
            // Find the appointment to get QR code
            val appointment = _dashboardUiState.value.currentVisitors.find { it.id == appointmentId }
            val qrPayload = appointment?.qrUuidEncrypted
            
            val request = CheckInRequest(qrPayload = qrPayload, appointmentId = appointmentId)
            
            when (val result = appointmentRepository.checkOut(request)) {
                is Result.Success -> {
                    _dashboardUiState.update { it.copy(actionLoadingId = null) }
                    refreshDashboard()
                }
                is Result.Error -> {
                    _dashboardUiState.update { 
                        it.copy(actionLoadingId = null, error = result.message) 
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Process QR code from scanner.
     */
    fun processQrCode(qrPayload: String) {
        viewModelScope.launch {
            _scanUiState.update { it.copy(isLoading = true, error = null) }
            
            val request = CheckInRequest(qrPayload = qrPayload)
            
            // First validate, then check in
            when (val result = appointmentRepository.validateCode(request)) {
                is Result.Success -> {
                    // Valid code, proceed with check-in
                    when (val checkInResult = appointmentRepository.checkIn(request)) {
                        is Result.Success -> {
                            _scanUiState.update {
                                it.copy(isLoading = false, scanResult = checkInResult.data)
                            }
                            refreshDashboard()
                        }
                        is Result.Error -> {
                            _scanUiState.update {
                                it.copy(isLoading = false, error = checkInResult.message)
                            }
                        }
                        is Result.Loading -> { /* handled above */ }
                    }
                }
                is Result.Error -> {
                    _scanUiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Clear scan state.
     */
    fun clearScanState() {
        _scanUiState.value = ScanUiState()
    }
    
    /**
     * Validate QR code or SMS code.
     */
    fun validateCode(qrPayload: String? = null, smsCode: String? = null) {
        viewModelScope.launch {
            _checkInUiState.update { it.copy(isLoading = true, error = null) }
            
            val request = CheckInRequest(qrPayload = qrPayload, smsCode = smsCode)
            
            when (val result = appointmentRepository.validateCode(request)) {
                is Result.Success -> {
                    _checkInUiState.update {
                        it.copy(isLoading = false, validationResult = result.data)
                    }
                }
                is Result.Error -> {
                    _checkInUiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Check in a visitor.
     */
    fun checkIn(
        qrPayload: String? = null,
        smsCode: String? = null,
        securityNote: String? = null,
        actualCompanions: Int? = null,
        actualVehicles: Int? = null
    ) {
        viewModelScope.launch {
            _checkInUiState.update { it.copy(isLoading = true, error = null) }
            
            val request = CheckInRequest(
                qrPayload = qrPayload,
                smsCode = smsCode,
                securityNote = securityNote,
                actualCompanions = actualCompanions,
                actualVehicles = actualVehicles
            )
            
            when (val result = appointmentRepository.checkIn(request)) {
                is Result.Success -> {
                    _checkInUiState.update {
                        it.copy(
                            isLoading = false,
                            checkInResult = result.data,
                            isSuccess = true
                        )
                    }
                    // Refresh dashboard
                    refreshDashboard()
                }
                is Result.Error -> {
                    _checkInUiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Check out a visitor.
     */
    fun checkOut(
        qrPayload: String? = null,
        smsCode: String? = null,
        securityNote: String? = null
    ) {
        viewModelScope.launch {
            _checkInUiState.update { it.copy(isLoading = true, error = null) }
            
            val request = CheckInRequest(
                qrPayload = qrPayload,
                smsCode = smsCode,
                securityNote = securityNote
            )
            
            when (val result = appointmentRepository.checkOut(request)) {
                is Result.Success -> {
                    _checkInUiState.update {
                        it.copy(
                            isLoading = false,
                            checkInResult = result.data,
                            isSuccess = true
                        )
                    }
                    // Refresh dashboard
                    refreshDashboard()
                }
                is Result.Error -> {
                    _checkInUiState.update {
                        it.copy(isLoading = false, error = result.message)
                    }
                }
                is Result.Loading -> { /* handled above */ }
            }
        }
    }
    
    /**
     * Clear check-in state.
     */
    fun clearCheckInState() {
        _checkInUiState.value = CheckInUiState()
    }
    
    /**
     * Clear dashboard error.
     */
    fun clearDashboardError() {
        _dashboardUiState.update { it.copy(error = null) }
    }
}

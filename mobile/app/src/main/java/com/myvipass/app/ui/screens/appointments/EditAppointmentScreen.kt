package com.myvipass.app.ui.screens.appointments

import android.app.DatePickerDialog
import android.app.TimePickerDialog
import android.widget.DatePicker
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.myvipass.app.data.model.UpdateAppointmentRequest
import com.myvipass.app.ui.components.LoadingIndicator
import com.myvipass.app.ui.components.PrimaryButton
import com.myvipass.app.ui.viewmodel.AppointmentViewModel
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.format.DateTimeFormatter

/**
 * Edit appointment screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EditAppointmentScreen(
    appointmentId: String,
    onNavigateBack: () -> Unit,
    onAppointmentUpdated: () -> Unit,
    viewModel: AppointmentViewModel = hiltViewModel()
) {
    val detailUiState by viewModel.detailUiState.collectAsState()
    val formUiState by viewModel.formUiState.collectAsState()
    val context = LocalContext.current
    
    // Load appointment
    LaunchedEffect(appointmentId) {
        viewModel.loadAppointmentDetail(appointmentId)
    }
    
    // Handle success
    LaunchedEffect(formUiState.isSaved) {
        if (formUiState.isSaved) {
            onAppointmentUpdated()
            viewModel.clearFormState()
        }
    }
    
    // Clear state on exit
    DisposableEffect(Unit) {
        onDispose { viewModel.clearFormState() }
    }
    
    val appointment = detailUiState.appointment
    
    // Form state - initialized from appointment when loaded
    var purpose by remember(appointment) { mutableStateOf(appointment?.purpose ?: "") }
    var securityNote by remember(appointment) { mutableStateOf(appointment?.securityNote ?: "") }
    var identityMeans by remember(appointment) { mutableStateOf(appointment?.identityMeans ?: "") }
    var companionCount by remember(appointment) { mutableStateOf(appointment?.permittedCompanionCount?.toString() ?: "0") }
    var vehicleCount by remember(appointment) { mutableStateOf(appointment?.expectedVehicleCount?.toString() ?: "0") }
    var vehicleDescription by remember(appointment) { mutableStateOf(appointment?.vehicleDescription ?: "") }
    
    // Date/Time state
    val dateFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy")
    val timeFormatter = DateTimeFormatter.ofPattern("hh:mm a")
    val apiFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss")
    
    val initialStart = appointment?.appointmentStart?.let {
        try { LocalDateTime.parse(it.substringBefore('Z').substringBefore('+')) } catch (e: Exception) { LocalDateTime.now() }
    } ?: LocalDateTime.now()
    val initialEnd = appointment?.appointmentEnd?.let {
        try { LocalDateTime.parse(it.substringBefore('Z').substringBefore('+')) } catch (e: Exception) { LocalDateTime.now().plusHours(1) }
    } ?: LocalDateTime.now().plusHours(1)
    
    var startDate by remember(appointment) { mutableStateOf(initialStart.toLocalDate()) }
    var startTime by remember(appointment) { mutableStateOf(initialStart.toLocalTime()) }
    var endDate by remember(appointment) { mutableStateOf(initialEnd.toLocalDate()) }
    var endTime by remember(appointment) { mutableStateOf(initialEnd.toLocalTime()) }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Edit Appointment") },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { paddingValues ->
        when {
            detailUiState.isLoading && appointment == null -> {
                LoadingIndicator(modifier = Modifier.padding(paddingValues))
            }
            appointment != null -> {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(paddingValues)
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp)
                ) {
                    // Visitor info (read-only)
                    Text(
                        text = "Visitor: ${appointment.visitorName}",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text(
                        text = "Visitor information cannot be changed",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    // Appointment Timing
                    Text(
                        text = "Appointment Timing",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    Row(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = startDate.format(dateFormatter),
                            onValueChange = {},
                            label = { Text("Start Date") },
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    DatePickerDialog(
                                        context,
                                        { _: DatePicker, year: Int, month: Int, day: Int ->
                                            startDate = LocalDate.of(year, month + 1, day)
                                        },
                                        startDate.year,
                                        startDate.monthValue - 1,
                                        startDate.dayOfMonth
                                    ).show()
                                },
                            readOnly = true,
                            enabled = false,
                            colors = OutlinedTextFieldDefaults.colors(
                                disabledTextColor = MaterialTheme.colorScheme.onSurface,
                                disabledBorderColor = MaterialTheme.colorScheme.outline
                            )
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        OutlinedTextField(
                            value = startTime.format(timeFormatter),
                            onValueChange = {},
                            label = { Text("Time") },
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    TimePickerDialog(
                                        context,
                                        { _, hour: Int, minute: Int ->
                                            startTime = LocalTime.of(hour, minute)
                                        },
                                        startTime.hour,
                                        startTime.minute,
                                        false
                                    ).show()
                                },
                            readOnly = true,
                            enabled = false,
                            colors = OutlinedTextFieldDefaults.colors(
                                disabledTextColor = MaterialTheme.colorScheme.onSurface,
                                disabledBorderColor = MaterialTheme.colorScheme.outline
                            )
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    Row(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = endDate.format(dateFormatter),
                            onValueChange = {},
                            label = { Text("End Date") },
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    DatePickerDialog(
                                        context,
                                        { _: DatePicker, year: Int, month: Int, day: Int ->
                                            endDate = LocalDate.of(year, month + 1, day)
                                        },
                                        endDate.year,
                                        endDate.monthValue - 1,
                                        endDate.dayOfMonth
                                    ).show()
                                },
                            readOnly = true,
                            enabled = false,
                            colors = OutlinedTextFieldDefaults.colors(
                                disabledTextColor = MaterialTheme.colorScheme.onSurface,
                                disabledBorderColor = MaterialTheme.colorScheme.outline
                            )
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        OutlinedTextField(
                            value = endTime.format(timeFormatter),
                            onValueChange = {},
                            label = { Text("Time") },
                            modifier = Modifier
                                .weight(1f)
                                .clickable {
                                    TimePickerDialog(
                                        context,
                                        { _, hour: Int, minute: Int ->
                                            endTime = LocalTime.of(hour, minute)
                                        },
                                        endTime.hour,
                                        endTime.minute,
                                        false
                                    ).show()
                                },
                            readOnly = true,
                            enabled = false,
                            colors = OutlinedTextFieldDefaults.colors(
                                disabledTextColor = MaterialTheme.colorScheme.onSurface,
                                disabledBorderColor = MaterialTheme.colorScheme.outline
                            )
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    // Visit Details
                    Text(
                        text = "Visit Details",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    OutlinedTextField(
                        value = purpose,
                        onValueChange = { purpose = it },
                        label = { Text("Purpose of Visit") },
                        modifier = Modifier.fillMaxWidth(),
                        maxLines = 3
                    )
                    
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    OutlinedTextField(
                        value = identityMeans,
                        onValueChange = { identityMeans = it },
                        label = { Text("ID Type") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true
                    )
                    
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    // Companions & Vehicles
                    Text(
                        text = "Companions & Vehicles",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    Row(modifier = Modifier.fillMaxWidth()) {
                        OutlinedTextField(
                            value = companionCount,
                            onValueChange = { companionCount = it.filter { c -> c.isDigit() } },
                            label = { Text("Companions") },
                            modifier = Modifier.weight(1f),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        OutlinedTextField(
                            value = vehicleCount,
                            onValueChange = { vehicleCount = it.filter { c -> c.isDigit() } },
                            label = { Text("Vehicles") },
                            modifier = Modifier.weight(1f),
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)
                        )
                    }
                    
                    if ((vehicleCount.toIntOrNull() ?: 0) > 0) {
                        Spacer(modifier = Modifier.height(12.dp))
                        OutlinedTextField(
                            value = vehicleDescription,
                            onValueChange = { vehicleDescription = it },
                            label = { Text("Vehicle Description") },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    OutlinedTextField(
                        value = securityNote,
                        onValueChange = { securityNote = it },
                        label = { Text("Note for Security") },
                        modifier = Modifier.fillMaxWidth(),
                        maxLines = 2
                    )
                    
                    // Error
                    formUiState.error?.let { error ->
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(
                            text = error,
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                    
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    PrimaryButton(
                        text = "Save Changes",
                        onClick = {
                            val startDateTime = LocalDateTime.of(startDate, startTime)
                            val endDateTime = LocalDateTime.of(endDate, endTime)
                            
                            val request = UpdateAppointmentRequest(
                                appointmentStart = startDateTime.format(apiFormatter),
                                appointmentEnd = endDateTime.format(apiFormatter),
                                purpose = purpose.ifBlank { null },
                                securityNote = securityNote.ifBlank { null },
                                identityMeans = identityMeans.ifBlank { null },
                                permittedCompanionCount = companionCount.toIntOrNull() ?: 0,
                                permitVehicle = (vehicleCount.toIntOrNull() ?: 0) > 0,
                                expectedVehicleCount = vehicleCount.toIntOrNull() ?: 0,
                                vehicleDescription = vehicleDescription.ifBlank { null }
                            )
                            viewModel.updateAppointment(appointmentId, request)
                        },
                        isLoading = formUiState.isLoading
                    )
                    
                    Spacer(modifier = Modifier.height(32.dp))
                }
            }
        }
    }
}

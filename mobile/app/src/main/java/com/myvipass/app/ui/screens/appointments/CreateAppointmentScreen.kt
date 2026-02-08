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
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.myvipass.app.data.model.CreateAppointmentRequest
import com.myvipass.app.ui.components.PrimaryButton
import com.myvipass.app.ui.viewmodel.AppointmentViewModel
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.format.DateTimeFormatter

/**
 * Create appointment screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateAppointmentScreen(
    onNavigateBack: () -> Unit,
    onAppointmentCreated: () -> Unit,
    viewModel: AppointmentViewModel = hiltViewModel()
) {
    val uiState by viewModel.formUiState.collectAsState()
    val context = LocalContext.current
    
    // Form state
    var visitorName by remember { mutableStateOf("") }
    var visitorEmail by remember { mutableStateOf("") }
    var visitorPhone by remember { mutableStateOf("") }
    var purpose by remember { mutableStateOf("") }
    var securityNote by remember { mutableStateOf("") }
    var identityMeans by remember { mutableStateOf("") }
    var companionCount by remember { mutableStateOf("0") }
    var vehicleCount by remember { mutableStateOf("0") }
    var vehicleDescription by remember { mutableStateOf("") }
    var useSmsCode by remember { mutableStateOf(false) }
    
    // Date/Time state
    var startDate by remember { mutableStateOf(LocalDate.now()) }
    var startTime by remember { mutableStateOf(LocalTime.now().plusHours(1).withMinute(0)) }
    var endDate by remember { mutableStateOf(LocalDate.now()) }
    var endTime by remember { mutableStateOf(LocalTime.now().plusHours(2).withMinute(0)) }
    
    val dateFormatter = DateTimeFormatter.ofPattern("MMM dd, yyyy")
    val timeFormatter = DateTimeFormatter.ofPattern("hh:mm a")
    val apiFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss")
    
    // Handle success
    LaunchedEffect(uiState.isSaved) {
        if (uiState.isSaved) {
            onAppointmentCreated()
            viewModel.clearFormState()
        }
    }
    
    // Clear state on exit
    DisposableEffect(Unit) {
        onDispose { viewModel.clearFormState() }
    }
    
    val isFormValid = visitorName.isNotBlank()
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Create Appointment") },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .verticalScroll(rememberScrollState())
                .padding(16.dp)
        ) {
            // Visitor Information Section
            Text(
                text = "Visitor Information",
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = visitorName,
                onValueChange = { visitorName = it },
                label = { Text("Visitor Name *") },
                leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next)
            )
            
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = visitorEmail,
                onValueChange = { visitorEmail = it },
                label = { Text("Visitor Email") },
                leadingIcon = { Icon(Icons.Default.Email, contentDescription = null) },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Email,
                    imeAction = ImeAction.Next
                )
            )
            
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = visitorPhone,
                onValueChange = { visitorPhone = it },
                label = { Text("Visitor Phone") },
                leadingIcon = { Icon(Icons.Default.Phone, contentDescription = null) },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Phone,
                    imeAction = ImeAction.Next
                )
            )
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Appointment Timing Section
            Text(
                text = "Appointment Timing",
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            // Start Date/Time
            Row(modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = startDate.format(dateFormatter),
                    onValueChange = {},
                    label = { Text("Start Date") },
                    leadingIcon = { Icon(Icons.Default.CalendarToday, contentDescription = null) },
                    modifier = Modifier
                        .weight(1f)
                        .clickable {
                            DatePickerDialog(
                                context,
                                { _: DatePicker, year: Int, month: Int, day: Int ->
                                    startDate = LocalDate.of(year, month + 1, day)
                                    if (endDate.isBefore(startDate)) endDate = startDate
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
                        disabledLabelColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        disabledBorderColor = MaterialTheme.colorScheme.outline,
                        disabledLeadingIconColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                Spacer(modifier = Modifier.width(8.dp))
                OutlinedTextField(
                    value = startTime.format(timeFormatter),
                    onValueChange = {},
                    label = { Text("Time") },
                    leadingIcon = { Icon(Icons.Default.Schedule, contentDescription = null) },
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
                        disabledLabelColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        disabledBorderColor = MaterialTheme.colorScheme.outline,
                        disabledLeadingIconColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
            }
            
            Spacer(modifier = Modifier.height(12.dp))
            
            // End Date/Time
            Row(modifier = Modifier.fillMaxWidth()) {
                OutlinedTextField(
                    value = endDate.format(dateFormatter),
                    onValueChange = {},
                    label = { Text("End Date") },
                    leadingIcon = { Icon(Icons.Default.CalendarToday, contentDescription = null) },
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
                        disabledLabelColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        disabledBorderColor = MaterialTheme.colorScheme.outline,
                        disabledLeadingIconColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
                Spacer(modifier = Modifier.width(8.dp))
                OutlinedTextField(
                    value = endTime.format(timeFormatter),
                    onValueChange = {},
                    label = { Text("Time") },
                    leadingIcon = { Icon(Icons.Default.Schedule, contentDescription = null) },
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
                        disabledLabelColor = MaterialTheme.colorScheme.onSurfaceVariant,
                        disabledBorderColor = MaterialTheme.colorScheme.outline,
                        disabledLeadingIconColor = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                )
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Visit Details Section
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
                leadingIcon = { Icon(Icons.Default.Description, contentDescription = null) },
                modifier = Modifier.fillMaxWidth(),
                maxLines = 3,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Next)
            )
            
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = identityMeans,
                onValueChange = { identityMeans = it },
                label = { Text("ID Type (e.g., National ID, Passport)") },
                leadingIcon = { Icon(Icons.Default.Badge, contentDescription = null) },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true
            )
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Companions & Vehicles Section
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
                    leadingIcon = { Icon(Icons.Default.Group, contentDescription = null) },
                    modifier = Modifier.weight(1f),
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)
                )
                Spacer(modifier = Modifier.width(8.dp))
                OutlinedTextField(
                    value = vehicleCount,
                    onValueChange = { vehicleCount = it.filter { c -> c.isDigit() } },
                    label = { Text("Vehicles") },
                    leadingIcon = { Icon(Icons.Default.DirectionsCar, contentDescription = null) },
                    modifier = Modifier.weight(1f),
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)
                )
            }
            
            if ((vehicleCount.toIntOrNull() ?: 0) > 0) {
                Spacer(modifier = Modifier.height(12.dp))
                OutlinedTextField(
                    value = vehicleDescription,
                    onValueChange = { vehicleDescription = it },
                    label = { Text("Vehicle Description") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Options Section
            Text(
                text = "Options",
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("Send SMS code to visitor")
                Switch(
                    checked = useSmsCode,
                    onCheckedChange = { useSmsCode = it }
                )
            }
            
            Spacer(modifier = Modifier.height(12.dp))
            
            OutlinedTextField(
                value = securityNote,
                onValueChange = { securityNote = it },
                label = { Text("Note for Security") },
                leadingIcon = { Icon(Icons.Default.Security, contentDescription = null) },
                modifier = Modifier.fillMaxWidth(),
                maxLines = 2
            )
            
            // Error message
            uiState.error?.let { error ->
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = error,
                    color = MaterialTheme.colorScheme.error,
                    style = MaterialTheme.typography.bodySmall
                )
            }
            
            Spacer(modifier = Modifier.height(24.dp))
            
            // Submit button
            PrimaryButton(
                text = "Create Appointment",
                onClick = {
                    val startDateTime = LocalDateTime.of(startDate, startTime)
                    val endDateTime = LocalDateTime.of(endDate, endTime)
                    
                    val request = CreateAppointmentRequest(
                        visitorName = visitorName,
                        visitorEmail = visitorEmail.ifBlank { null },
                        visitorPhone = visitorPhone.ifBlank { null },
                        appointmentStart = startDateTime.format(apiFormatter),
                        appointmentEnd = endDateTime.format(apiFormatter),
                        purpose = purpose.ifBlank { null },
                        securityNote = securityNote.ifBlank { null },
                        identityMeans = identityMeans.ifBlank { null },
                        permittedCompanionCount = companionCount.toIntOrNull() ?: 0,
                        permitVehicle = (vehicleCount.toIntOrNull() ?: 0) > 0,
                        expectedVehicleCount = vehicleCount.toIntOrNull() ?: 0,
                        vehicleDescription = vehicleDescription.ifBlank { null },
                        useSmsCode = useSmsCode
                    )
                    viewModel.createAppointment(request)
                },
                isLoading = uiState.isLoading,
                enabled = isFormValid
            )
            
            Spacer(modifier = Modifier.height(32.dp))
        }
    }
}

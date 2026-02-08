package com.myvipass.app.ui.screens.appointments

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.myvipass.app.data.model.AppointmentStatus
import com.myvipass.app.ui.components.*
import com.myvipass.app.ui.theme.*
import com.myvipass.app.ui.viewmodel.AppointmentViewModel
import com.myvipass.app.util.DateTimeUtils

/**
 * Appointment detail screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppointmentDetailScreen(
    appointmentId: String,
    onNavigateBack: () -> Unit,
    onNavigateToEdit: () -> Unit,
    viewModel: AppointmentViewModel = hiltViewModel()
) {
    val uiState by viewModel.detailUiState.collectAsState()
    var showCancelDialog by remember { mutableStateOf(false) }
    
    // Load appointment detail
    LaunchedEffect(appointmentId) {
        viewModel.loadAppointmentDetail(appointmentId)
    }
    
    // Handle deletion
    LaunchedEffect(uiState.isDeleted) {
        if (uiState.isDeleted) {
            onNavigateBack()
            viewModel.clearDetailState()
        }
    }
    
    // Clear state on exit
    DisposableEffect(Unit) {
        onDispose { viewModel.clearDetailState() }
    }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Appointment Details") },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    uiState.appointment?.let { appointment ->
                        if (appointment.status == AppointmentStatus.ACTIVE) {
                            IconButton(onClick = onNavigateToEdit) {
                                Icon(Icons.Default.Edit, contentDescription = "Edit")
                            }
                        }
                    }
                }
            )
        }
    ) { paddingValues ->
        when {
            uiState.isLoading -> {
                LoadingIndicator(modifier = Modifier.padding(paddingValues))
            }
            uiState.error != null && uiState.appointment == null -> {
                ErrorDisplay(
                    message = uiState.error!!,
                    onRetry = { viewModel.loadAppointmentDetail(appointmentId) },
                    modifier = Modifier.padding(paddingValues)
                )
            }
            uiState.appointment != null -> {
                val appointment = uiState.appointment!!
                
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(paddingValues)
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp)
                ) {
                    // Status card
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        colors = CardDefaults.cardColors(
                            containerColor = when (appointment.status) {
                                AppointmentStatus.ACTIVE -> StatusActive.copy(alpha = 0.1f)
                                AppointmentStatus.CURRENT -> StatusCurrent.copy(alpha = 0.1f)
                                AppointmentStatus.USED -> StatusUsed.copy(alpha = 0.1f)
                                AppointmentStatus.CANCELED -> StatusCanceled.copy(alpha = 0.1f)
                                AppointmentStatus.EXPIRED -> StatusExpired.copy(alpha = 0.1f)
                            }
                        )
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = appointment.visitorName,
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = DateTimeUtils.formatDateRange(
                                        appointment.appointmentStart,
                                        appointment.appointmentEnd
                                    ),
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            StatusChip(status = appointment.status)
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(24.dp))
                    
                    // Visitor Information
                    DetailSection(title = "Visitor Information") {
                        DetailRow(icon = Icons.Default.Person, label = "Name", value = appointment.visitorName)
                        appointment.visitorEmail?.let {
                            DetailRow(icon = Icons.Default.Email, label = "Email", value = it)
                        }
                        appointment.visitorPhone?.let {
                            DetailRow(icon = Icons.Default.Phone, label = "Phone", value = it)
                        }
                        appointment.identityMeans?.let {
                            DetailRow(icon = Icons.Default.Badge, label = "ID Type", value = it)
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Host Information
                    DetailSection(title = "Host Information") {
                        DetailRow(icon = Icons.Default.Person, label = "Name", value = appointment.hostName)
                        appointment.hostEmail?.let {
                            DetailRow(icon = Icons.Default.Email, label = "Email", value = it)
                        }
                        appointment.hostPosition?.let {
                            DetailRow(icon = Icons.Default.Work, label = "Position", value = it)
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(16.dp))
                    
                    // Visit Details
                    DetailSection(title = "Visit Details") {
                        appointment.purpose?.let {
                            DetailRow(icon = Icons.Default.Description, label = "Purpose", value = it)
                        }
                        if (appointment.permittedCompanionCount > 0) {
                            DetailRow(
                                icon = Icons.Default.Group,
                                label = "Companions",
                                value = "${appointment.permittedCompanionCount} person(s)"
                            )
                        }
                        if (appointment.expectedVehicleCount > 0) {
                            DetailRow(
                                icon = Icons.Default.DirectionsCar,
                                label = "Vehicles",
                                value = appointment.vehicleDescription ?: "${appointment.expectedVehicleCount} vehicle(s)"
                            )
                        }
                    }
                    
                    // Access Codes
                    if (appointment.status == AppointmentStatus.ACTIVE) {
                        Spacer(modifier = Modifier.height(16.dp))
                        
                        DetailSection(title = "Access Codes") {
                            appointment.qrUuidEncrypted?.let {
                                Text(
                                    text = "QR Code available - show to security at entry",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                            appointment.smsCode?.let {
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = "SMS Code: $it",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                    
                    // Security Note
                    appointment.securityNote?.let { note ->
                        Spacer(modifier = Modifier.height(16.dp))
                        DetailSection(title = "Security Note") {
                            Text(
                                text = note,
                                style = MaterialTheme.typography.bodyMedium
                            )
                        }
                    }
                    
                    // Action buttons
                    if (appointment.status == AppointmentStatus.ACTIVE) {
                        Spacer(modifier = Modifier.height(32.dp))
                        
                        OutlinedButton(
                            onClick = { showCancelDialog = true },
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.outlinedButtonColors(
                                contentColor = MaterialTheme.colorScheme.error
                            )
                        ) {
                            Icon(Icons.Default.Cancel, contentDescription = null)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Cancel Appointment")
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(32.dp))
                }
            }
        }
        
        // Cancel confirmation dialog
        if (showCancelDialog) {
            AlertDialog(
                onDismissRequest = { showCancelDialog = false },
                title = { Text("Cancel Appointment?") },
                text = { Text("Are you sure you want to cancel this appointment? This action cannot be undone.") },
                confirmButton = {
                    TextButton(
                        onClick = {
                            showCancelDialog = false
                            viewModel.cancelAppointment(appointmentId)
                        }
                    ) {
                        Text("Cancel Appointment", color = MaterialTheme.colorScheme.error)
                    }
                },
                dismissButton = {
                    TextButton(onClick = { showCancelDialog = false }) {
                        Text("Keep")
                    }
                }
            )
        }
    }
}

@Composable
private fun DetailSection(
    title: String,
    content: @Composable ColumnScope.() -> Unit
) {
    Text(
        text = title,
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.Bold,
        color = MaterialTheme.colorScheme.primary
    )
    Spacer(modifier = Modifier.height(8.dp))
    Card(
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            content = content
        )
    }
}

@Composable
private fun DetailRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    label: String,
    value: String
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            modifier = Modifier.size(20.dp),
            tint = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(modifier = Modifier.width(12.dp))
        Column {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                text = value,
                style = MaterialTheme.typography.bodyMedium
            )
        }
    }
}

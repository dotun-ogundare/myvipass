package com.myvipass.app.ui.screens.home

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.myvipass.app.ui.components.*
import com.myvipass.app.ui.viewmodel.AppointmentViewModel
import com.myvipass.app.ui.viewmodel.AuthViewModel

/**
 * Home screen - main dashboard for regular users.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    onNavigateToAppointments: () -> Unit,
    onNavigateToCreateAppointment: () -> Unit,
    onNavigateToAppointmentDetail: (String) -> Unit,
    onLogout: () -> Unit,
    authViewModel: AuthViewModel = hiltViewModel(),
    appointmentViewModel: AppointmentViewModel = hiltViewModel()
) {
    val userSession by authViewModel.userSession.collectAsState(initial = null)
    val listUiState by appointmentViewModel.listUiState.collectAsState()
    
    // Load appointments on first composition
    LaunchedEffect(Unit) {
        appointmentViewModel.loadMyAppointments()
    }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = "ViPass",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold
                        )
                        userSession?.domainName?.let { domain ->
                            Text(
                                text = domain,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                },
                actions = {
                    IconButton(onClick = onLogout) {
                        Icon(Icons.Default.Logout, contentDescription = "Logout")
                    }
                }
            )
        },
        floatingActionButton = {
            if (userSession?.canCreateAppointments() == true) {
                ExtendedFloatingActionButton(
                    onClick = onNavigateToCreateAppointment,
                    icon = { Icon(Icons.Default.Add, contentDescription = null) },
                    text = { Text("New Appointment") }
                )
            }
        }
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            // Welcome header
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer
                )
            ) {
                Column(
                    modifier = Modifier.padding(16.dp)
                ) {
                    Text(
                        text = "Welcome, ${userSession?.displayName ?: "User"}!",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onPrimaryContainer
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Manage your visitor appointments",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.8f)
                    )
                }
            }
            
            // Section header
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "Recent Appointments",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
                TextButton(onClick = onNavigateToAppointments) {
                    Text("View All")
                }
            }
            
            // Content
            when {
                listUiState.isLoading && listUiState.appointments.isEmpty() -> {
                    LoadingIndicator(
                        modifier = Modifier.weight(1f)
                    )
                }
                listUiState.error != null && listUiState.appointments.isEmpty() -> {
                    ErrorDisplay(
                        message = listUiState.error!!,
                        onRetry = { appointmentViewModel.refreshAppointments() },
                        modifier = Modifier.weight(1f)
                    )
                }
                listUiState.appointments.isEmpty() -> {
                    EmptyState(
                        title = "No appointments yet",
                        message = "Create your first visitor appointment to get started",
                        actionLabel = "Create Appointment",
                        onAction = onNavigateToCreateAppointment,
                        modifier = Modifier.weight(1f)
                    )
                }
                else -> {
                    LazyColumn(
                        modifier = Modifier.weight(1f),
                        contentPadding = PaddingValues(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        // Show only first 5 appointments on home screen
                        val recentAppointments = listUiState.appointments.take(5)
                        items(recentAppointments) { appointment ->
                            AppointmentCard(
                                appointment = appointment,
                                onClick = { onNavigateToAppointmentDetail(appointment.id) }
                            )
                        }
                        
                        if (listUiState.appointments.size > 5) {
                            item {
                                TextButton(
                                    onClick = onNavigateToAppointments,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text("View all ${listUiState.appointments.size} appointments")
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

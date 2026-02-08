package com.myvipass.app.ui.screens.appointments

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.myvipass.app.ui.components.*
import com.myvipass.app.ui.viewmodel.AppointmentViewModel

/**
 * Appointments list screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppointmentsScreen(
    onNavigateBack: () -> Unit,
    onNavigateToAppointmentDetail: (String) -> Unit,
    onNavigateToCreateAppointment: () -> Unit,
    viewModel: AppointmentViewModel = hiltViewModel()
) {
    val uiState by viewModel.listUiState.collectAsState()
    val listState = rememberLazyListState()
    
    // Load appointments on first composition
    LaunchedEffect(Unit) {
        viewModel.loadMyAppointments()
    }
    
    // Load more when reaching end of list
    LaunchedEffect(listState.layoutInfo.visibleItemsInfo.lastOrNull()?.index) {
        val lastVisibleIndex = listState.layoutInfo.visibleItemsInfo.lastOrNull()?.index ?: 0
        val totalItems = uiState.appointments.size
        
        if (lastVisibleIndex >= totalItems - 3 && !uiState.isLastPage && !uiState.isLoading) {
            viewModel.loadMoreAppointments()
        }
    }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("My Appointments") },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        },
        floatingActionButton = {
            FloatingActionButton(onClick = onNavigateToCreateAppointment) {
                Icon(Icons.Default.Add, contentDescription = "Create Appointment")
            }
        }
    ) { paddingValues ->
        PullToRefreshBox(
            isRefreshing = uiState.refreshing,
            onRefresh = { viewModel.refreshAppointments() },
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            when {
                uiState.isLoading && uiState.appointments.isEmpty() -> {
                    LoadingIndicator()
                }
                uiState.error != null && uiState.appointments.isEmpty() -> {
                    ErrorDisplay(
                        message = uiState.error!!,
                        onRetry = { viewModel.refreshAppointments() }
                    )
                }
                uiState.appointments.isEmpty() -> {
                    EmptyState(
                        title = "No appointments",
                        message = "You haven't created any appointments yet",
                        actionLabel = "Create Appointment",
                        onAction = onNavigateToCreateAppointment
                    )
                }
                else -> {
                    LazyColumn(
                        state = listState,
                        contentPadding = PaddingValues(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        items(uiState.appointments, key = { it.id }) { appointment ->
                            AppointmentCard(
                                appointment = appointment,
                                onClick = { onNavigateToAppointmentDetail(appointment.id) }
                            )
                        }
                        
                        // Loading indicator at bottom
                        if (uiState.isLoading && uiState.appointments.isNotEmpty()) {
                            item {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(16.dp),
                                    contentAlignment = androidx.compose.ui.Alignment.Center
                                ) {
                                    CircularProgressIndicator(modifier = Modifier.size(32.dp))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

package com.myvipass.app.ui.screens.auth

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel
import com.myvipass.app.data.model.DomainOption
import com.myvipass.app.ui.components.LoadingIndicator
import com.myvipass.app.ui.viewmodel.AuthViewModel

/**
 * Domain selection screen.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SelectDomainScreen(
    onDomainSelected: (isSecurityUser: Boolean) -> Unit,
    viewModel: AuthViewModel = hiltViewModel()
) {
    val uiState by viewModel.uiState.collectAsState()
    
    // Handle domain selection success
    LaunchedEffect(uiState.isDomainSelected) {
        if (uiState.isDomainSelected) {
            // Check if the selected domain has security role
            val isSecurityUser = uiState.availableDomains.any { 
                it.domainId == (uiState.loginResponse?.availableDomains?.find { d -> 
                    d.isSecurityRole() 
                }?.domainId ?: -1)
            }
            onDomainSelected(isSecurityUser)
        }
    }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Select Domain") }
            )
        }
    ) { paddingValues ->
        if (uiState.isLoading) {
            LoadingIndicator(modifier = Modifier.padding(paddingValues))
        } else {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(16.dp)
            ) {
                Text(
                    text = "Choose your workspace",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold
                )
                
                Spacer(modifier = Modifier.height(8.dp))
                
                Text(
                    text = "You have access to multiple domains. Select one to continue.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                
                Spacer(modifier = Modifier.height(24.dp))
                
                // Error message
                uiState.error?.let { error ->
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.errorContainer
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = error,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                    Spacer(modifier = Modifier.height(16.dp))
                }
                
                // Domain list
                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(uiState.availableDomains) { domain ->
                        DomainCard(
                            domain = domain,
                            onClick = { viewModel.selectDomain(domain.domainId) }
                        )
                    }
                }
            }
        }
    }
}

/**
 * Domain card component.
 */
@Composable
private fun DomainCard(
    domain: DomainOption,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Domain icon
            Icon(
                imageVector = when {
                    domain.isSecurityRole() -> Icons.Default.Security
                    domain.isAdminRole() -> Icons.Default.AdminPanelSettings
                    else -> Icons.Default.Domain
                },
                contentDescription = null,
                modifier = Modifier.size(48.dp),
                tint = MaterialTheme.colorScheme.primary
            )
            
            Spacer(modifier = Modifier.width(16.dp))
            
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = domain.domainName,
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold
                )
                
                Spacer(modifier = Modifier.height(4.dp))
                
                // Show user's role
                Text(
                    text = formatRoles(domain.getRoleList()),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            
            Icon(
                imageVector = Icons.Default.ChevronRight,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

/**
 * Format role names for display.
 */
private fun formatRoles(roles: List<String>): String {
    return roles.joinToString(", ") { role ->
        when (role.uppercase()) {
            "DOMAIN_USER" -> "User"
            "DOMAIN_ADMIN" -> "Admin"
            "DOMAIN_CHIEF_ADMIN" -> "Chief Admin"
            "DOMAIN_SECURITY_CONTROL" -> "Security"
            else -> role.replace("DOMAIN_", "").replace("_", " ").lowercase()
                .replaceFirstChar { it.uppercase() }
        }
    }
}

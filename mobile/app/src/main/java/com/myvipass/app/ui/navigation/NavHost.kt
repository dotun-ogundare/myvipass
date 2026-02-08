package com.myvipass.app.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.myvipass.app.ui.screens.appointments.AppointmentDetailScreen
import com.myvipass.app.ui.screens.appointments.AppointmentsScreen
import com.myvipass.app.ui.screens.appointments.CreateAppointmentScreen
import com.myvipass.app.ui.screens.appointments.EditAppointmentScreen
import com.myvipass.app.ui.screens.auth.LoginScreen
import com.myvipass.app.ui.screens.auth.RegisterScreen
import com.myvipass.app.ui.screens.auth.SelectDomainScreen
import com.myvipass.app.ui.screens.home.HomeScreen
import com.myvipass.app.ui.screens.security.QRScannerScreen
import com.myvipass.app.ui.screens.security.SecurityDashboardScreen
import com.myvipass.app.ui.viewmodel.AuthViewModel

/**
 * Main navigation host for the app.
 */
@Composable
fun ViPassNavHost(
    navController: NavHostController = rememberNavController(),
    authViewModel: AuthViewModel = hiltViewModel()
) {
    val isLoggedIn by authViewModel.isLoggedIn.collectAsState(initial = false)
    val userSession by authViewModel.userSession.collectAsState(initial = null)
    
    // Determine start destination based on login state
    val startDestination = if (isLoggedIn && userSession != null) {
        if (userSession?.isSecurityUser() == true) {
            Routes.SECURITY_DASHBOARD
        } else {
            Routes.HOME
        }
    } else {
        Routes.LOGIN
    }
    
    NavHost(
        navController = navController,
        startDestination = startDestination
    ) {
        // Auth screens
        composable(Routes.LOGIN) {
            LoginScreen(
                onLoginSuccess = { needsDomainSelection, domains ->
                    if (needsDomainSelection) {
                        navController.navigate(Routes.SELECT_DOMAIN) {
                            popUpTo(Routes.LOGIN) { inclusive = true }
                        }
                    } else {
                        // Check if security user
                        val isSecurityUser = userSession?.isSecurityUser() == true
                        navController.navigate(if (isSecurityUser) Routes.SECURITY_DASHBOARD else Routes.HOME) {
                            popUpTo(Routes.LOGIN) { inclusive = true }
                        }
                    }
                },
                onNavigateToRegister = {
                    navController.navigate(Routes.REGISTER)
                }
            )
        }
        
        composable(Routes.REGISTER) {
            RegisterScreen(
                onRegisterSuccess = {
                    navController.navigate(Routes.LOGIN) {
                        popUpTo(Routes.REGISTER) { inclusive = true }
                    }
                },
                onNavigateToLogin = {
                    navController.popBackStack()
                }
            )
        }
        
        composable(Routes.SELECT_DOMAIN) {
            SelectDomainScreen(
                onDomainSelected = { isSecurityUser ->
                    navController.navigate(if (isSecurityUser) Routes.SECURITY_DASHBOARD else Routes.HOME) {
                        popUpTo(Routes.SELECT_DOMAIN) { inclusive = true }
                    }
                }
            )
        }
        
        // Home screen
        composable(Routes.HOME) {
            HomeScreen(
                onNavigateToAppointments = {
                    navController.navigate(Routes.APPOINTMENTS)
                },
                onNavigateToCreateAppointment = {
                    navController.navigate(Routes.CREATE_APPOINTMENT)
                },
                onNavigateToAppointmentDetail = { appointmentId ->
                    navController.navigate(Routes.appointmentDetail(appointmentId))
                },
                onLogout = {
                    authViewModel.logout()
                    navController.navigate(Routes.LOGIN) {
                        popUpTo(0) { inclusive = true }
                    }
                }
            )
        }
        
        // Appointments
        composable(Routes.APPOINTMENTS) {
            AppointmentsScreen(
                onNavigateBack = { navController.popBackStack() },
                onNavigateToAppointmentDetail = { appointmentId ->
                    navController.navigate(Routes.appointmentDetail(appointmentId))
                },
                onNavigateToCreateAppointment = {
                    navController.navigate(Routes.CREATE_APPOINTMENT)
                }
            )
        }
        
        composable(Routes.CREATE_APPOINTMENT) {
            CreateAppointmentScreen(
                onNavigateBack = { navController.popBackStack() },
                onAppointmentCreated = {
                    navController.popBackStack()
                }
            )
        }
        
        composable(
            route = Routes.APPOINTMENT_DETAIL,
            arguments = listOf(navArgument(NavArgs.APPOINTMENT_ID) { type = NavType.StringType })
        ) { backStackEntry ->
            val appointmentId = backStackEntry.arguments?.getString(NavArgs.APPOINTMENT_ID) ?: ""
            AppointmentDetailScreen(
                appointmentId = appointmentId,
                onNavigateBack = { navController.popBackStack() },
                onNavigateToEdit = {
                    navController.navigate(Routes.editAppointment(appointmentId))
                }
            )
        }
        
        composable(
            route = Routes.EDIT_APPOINTMENT,
            arguments = listOf(navArgument(NavArgs.APPOINTMENT_ID) { type = NavType.StringType })
        ) { backStackEntry ->
            val appointmentId = backStackEntry.arguments?.getString(NavArgs.APPOINTMENT_ID) ?: ""
            EditAppointmentScreen(
                appointmentId = appointmentId,
                onNavigateBack = { navController.popBackStack() },
                onAppointmentUpdated = {
                    navController.popBackStack()
                }
            )
        }
        
        // Security dashboard
        composable(Routes.SECURITY_DASHBOARD) {
            SecurityDashboardScreen(
                onNavigateToScanner = {
                    navController.navigate(Routes.QR_SCANNER)
                },
                onNavigateToAppointmentDetail = { appointmentId ->
                    navController.navigate(Routes.appointmentDetail(appointmentId))
                },
                onLogout = {
                    authViewModel.logout()
                    navController.navigate(Routes.LOGIN) {
                        popUpTo(0) { inclusive = true }
                    }
                }
            )
        }
        
        composable(Routes.QR_SCANNER) {
            QRScannerScreen(
                onNavigateBack = { navController.popBackStack() },
                onScanSuccess = {
                    navController.popBackStack()
                }
            )
        }
    }
}

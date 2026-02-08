# ViPass Android Mobile App

Native Android mobile application for the ViPass visitor management system built with Kotlin and Jetpack Compose.

## Features

### For Domain Users

- **Login/Register**: Secure authentication with email and password
- **Domain Selection**: Multi-domain support for users with access to multiple organizations
- **Appointment Management**:
  - Create visitor appointments with detailed information
  - View all your appointments with filtering and pagination
  - Edit appointment details (timing, companions, vehicles, notes)
  - Cancel active appointments
  - View QR codes for visitor check-in

### For Security Personnel

- **Security Dashboard**:
  - View expected visitors for today
  - View currently checked-in visitors
  - Manual check-in/check-out visitors from dashboard
- **QR Scanner**:
  - Scan visitor QR codes for quick check-in
  - Camera-based scanning with visual feedback
  - Success/error handling with retry support

## Tech Stack

- **Language**: Kotlin 2.0
- **UI Framework**: Jetpack Compose with Material 3
- **Architecture**: MVVM + Clean Architecture
- **Dependency Injection**: Hilt
- **Networking**: Retrofit + OkHttp + Kotlinx Serialization
- **Local Storage**: DataStore Preferences
- **Camera/QR**: CameraX + ZXing
- **Navigation**: Compose Navigation

## Project Structure

```
app/src/main/java/com/myvipass/app/
├── ViPassApplication.kt          # Application class with Hilt setup
├── MainActivity.kt               # Main entry point
├── data/
│   ├── api/
│   │   ├── AuthApi.kt           # Authentication API endpoints
│   │   └── AppointmentApi.kt    # Appointment API endpoints
│   ├── local/
│   │   └── SessionManager.kt    # DataStore session management
│   ├── model/
│   │   ├── ApiResponse.kt       # Generic API response wrappers
│   │   ├── Auth.kt              # Authentication models
│   │   ├── Appointment.kt       # Appointment models
│   │   └── CheckIn.kt           # Check-in/out models
│   └── repository/
│       ├── AuthRepository.kt    # Authentication business logic
│       └── AppointmentRepository.kt # Appointment business logic
├── di/
│   └── AppModule.kt             # Hilt dependency injection modules
├── ui/
│   ├── components/
│   │   ├── CommonComponents.kt  # Reusable UI components
│   │   └── AppointmentComponents.kt # Appointment-specific components
│   ├── navigation/
│   │   ├── Routes.kt            # Navigation route constants
│   │   └── NavHost.kt           # Navigation graph
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.kt
│   │   │   ├── RegisterScreen.kt
│   │   │   └── SelectDomainScreen.kt
│   │   ├── home/
│   │   │   └── HomeScreen.kt
│   │   ├── appointments/
│   │   │   ├── AppointmentsScreen.kt
│   │   │   ├── CreateAppointmentScreen.kt
│   │   │   ├── AppointmentDetailScreen.kt
│   │   │   └── EditAppointmentScreen.kt
│   │   └── security/
│   │       ├── SecurityDashboardScreen.kt
│   │       └── QRScannerScreen.kt
│   ├── theme/
│   │   ├── Color.kt
│   │   ├── Theme.kt
│   │   └── Type.kt
│   └── viewmodel/
│       ├── AuthViewModel.kt
│       ├── AppointmentViewModel.kt
│       └── SecurityViewModel.kt
└── util/
    ├── Result.kt                # Result wrapper for API operations
    └── DateTimeUtils.kt         # Date/time formatting utilities
```

## Setup

### Prerequisites

- Android Studio Hedgehog or newer
- JDK 17
- Android SDK 34
- Kotlin 2.0

### Build

1. Open the `mobile` folder in Android Studio
2. Sync Gradle files
3. Run on emulator or device

### Configuration

The app connects to the backend API at `http://10.0.2.2:8080/api/v1/` by default (Android emulator localhost). To change this:

1. Open `app/src/main/java/com/myvipass/app/di/AppModule.kt`
2. Update the `BASE_URL` constant

## API Endpoints

The app consumes the existing Spring Boot backend API:

### Authentication

- `POST /auth/login` - Login with email/password
- `POST /auth/register` - Register new user
- `POST /auth/select-domain` - Select domain after multi-domain login
- `POST /auth/logout` - Logout (invalidate token)

### Appointments

- `GET /appointments/mine` - Get user's appointments (paginated)
- `GET /appointments/{id}` - Get appointment details
- `POST /appointments` - Create new appointment
- `PUT /appointments/{id}` - Update appointment
- `DELETE /appointments/{id}` - Cancel appointment
- `GET /appointments/status/{status}` - Get appointments by status

### Check-in/Check-out

- `POST /security/validate` - Validate QR/SMS code
- `POST /security/check-in` - Check in visitor
- `POST /security/check-out` - Check out visitor

## Permissions

The app requires the following permissions:

- `INTERNET` - Network access for API calls
- `CAMERA` - QR code scanning

## Build Variants

- **Debug**: Development build with logging enabled
- **Release**: Production build with ProGuard obfuscation

## ProGuard

ProGuard rules are configured to preserve:

- Kotlinx Serialization models
- Retrofit interfaces
- Hilt modules

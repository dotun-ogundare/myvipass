package com.myvipass.app.ui.screens.security

import android.Manifest
import android.content.pm.PackageManager
import android.util.Size
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.hilt.navigation.compose.hiltViewModel
import com.google.zxing.*
import com.google.zxing.common.HybridBinarizer
import com.myvipass.app.ui.viewmodel.SecurityViewModel
import java.util.concurrent.Executors

/**
 * QR Code scanner screen for security check-in/check-out.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QRScannerScreen(
    onNavigateBack: () -> Unit,
    onScanSuccess: () -> Unit,
    viewModel: SecurityViewModel = hiltViewModel()
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val uiState by viewModel.scanUiState.collectAsState()
    
    var hasCameraPermission by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == 
                PackageManager.PERMISSION_GRANTED
        )
    }
    var isScanning by remember { mutableStateOf(true) }
    var lastScannedCode by remember { mutableStateOf<String?>(null) }
    
    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        hasCameraPermission = isGranted
    }
    
    // Request permission on first launch
    LaunchedEffect(Unit) {
        if (!hasCameraPermission) {
            permissionLauncher.launch(Manifest.permission.CAMERA)
        }
    }
    
    // Handle scan result
    LaunchedEffect(uiState.scanResult) {
        uiState.scanResult?.let {
            if (uiState.error == null && !uiState.isLoading) {
                // Wait a moment to show success, then navigate back
                kotlinx.coroutines.delay(1500)
                onScanSuccess()
                viewModel.clearScanState()
            }
        }
    }
    
    DisposableEffect(Unit) {
        onDispose { viewModel.clearScanState() }
    }
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Scan QR Code") },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
        ) {
            if (!hasCameraPermission) {
                // Permission not granted
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(32.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        Icons.Default.CameraAlt,
                        contentDescription = null,
                        modifier = Modifier.size(64.dp),
                        tint = MaterialTheme.colorScheme.primary
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "Camera Permission Required",
                        style = MaterialTheme.typography.titleLarge,
                        textAlign = TextAlign.Center
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Please grant camera permission to scan QR codes",
                        style = MaterialTheme.typography.bodyMedium,
                        textAlign = TextAlign.Center,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Spacer(modifier = Modifier.height(24.dp))
                    Button(onClick = { permissionLauncher.launch(Manifest.permission.CAMERA) }) {
                        Text("Grant Permission")
                    }
                }
            } else {
                // Camera preview
                Box(modifier = Modifier.fillMaxSize()) {
                    CameraPreview(
                        onQrCodeScanned = { code ->
                            if (isScanning && code != lastScannedCode && !uiState.isLoading) {
                                lastScannedCode = code
                                isScanning = false
                                viewModel.processQrCode(code)
                            }
                        }
                    )
                    
                    // Scan overlay
                    ScanOverlay()
                    
                    // Instructions
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .align(Alignment.TopCenter)
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Card(
                            colors = CardDefaults.cardColors(
                                containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.9f)
                            )
                        ) {
                            Text(
                                text = "Position the QR code within the frame",
                                modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                                style = MaterialTheme.typography.bodyMedium
                            )
                        }
                    }
                    
                    // Result overlay
                    if (uiState.isLoading || uiState.scanResult != null || uiState.error != null) {
                        Surface(
                            modifier = Modifier.fillMaxSize(),
                            color = Color.Black.copy(alpha = 0.7f)
                        ) {
                            Box(
                                modifier = Modifier.fillMaxSize(),
                                contentAlignment = Alignment.Center
                            ) {
                                Card(
                                    modifier = Modifier
                                        .padding(32.dp)
                                        .fillMaxWidth()
                                ) {
                                    Column(
                                        modifier = Modifier.padding(24.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally
                                    ) {
                                        when {
                                            uiState.isLoading -> {
                                                CircularProgressIndicator()
                                                Spacer(modifier = Modifier.height(16.dp))
                                                Text("Processing...")
                                            }
                                            uiState.error != null -> {
                                                Icon(
                                                    Icons.Default.Error,
                                                    contentDescription = null,
                                                    modifier = Modifier.size(48.dp),
                                                    tint = MaterialTheme.colorScheme.error
                                                )
                                                Spacer(modifier = Modifier.height(16.dp))
                                                Text(
                                                    text = uiState.error!!,
                                                    textAlign = TextAlign.Center,
                                                    color = MaterialTheme.colorScheme.error
                                                )
                                                Spacer(modifier = Modifier.height(16.dp))
                                                Button(
                                                    onClick = {
                                                        viewModel.clearScanState()
                                                        isScanning = true
                                                        lastScannedCode = null
                                                    }
                                                ) {
                                                    Text("Try Again")
                                                }
                                            }
                                            uiState.scanResult != null -> {
                                                Icon(
                                                    Icons.Default.CheckCircle,
                                                    contentDescription = null,
                                                    modifier = Modifier.size(48.dp),
                                                    tint = MaterialTheme.colorScheme.primary
                                                )
                                                Spacer(modifier = Modifier.height(16.dp))
                                                Text(
                                                    text = "Success!",
                                                    style = MaterialTheme.typography.titleLarge
                                                )
                                                Spacer(modifier = Modifier.height(8.dp))
                                                Text(
                                                    text = uiState.scanResult!!.message 
                                                        ?: "Visitor ${uiState.scanResult!!.visitorName} checked in",
                                                    textAlign = TextAlign.Center
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CameraPreview(
    onQrCodeScanned: (String) -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val cameraProviderFuture = remember { ProcessCameraProvider.getInstance(context) }
    val executor = remember { Executors.newSingleThreadExecutor() }
    
    AndroidView(
        modifier = Modifier.fillMaxSize(),
        factory = { ctx ->
            PreviewView(ctx).apply {
                implementationMode = PreviewView.ImplementationMode.COMPATIBLE
            }
        },
        update = { previewView ->
            cameraProviderFuture.addListener({
                val cameraProvider = cameraProviderFuture.get()
                
                val preview = Preview.Builder().build().also {
                    it.setSurfaceProvider(previewView.surfaceProvider)
                }
                
                val imageAnalysis = ImageAnalysis.Builder()
                    .setTargetResolution(Size(1280, 720))
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .build()
                    .also {
                        it.setAnalyzer(executor, QrCodeAnalyzer { result ->
                            onQrCodeScanned(result)
                        })
                    }
                
                val cameraSelector = CameraSelector.DEFAULT_BACK_CAMERA
                
                try {
                    cameraProvider.unbindAll()
                    cameraProvider.bindToLifecycle(
                        lifecycleOwner,
                        cameraSelector,
                        preview,
                        imageAnalysis
                    )
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }, ContextCompat.getMainExecutor(context))
        }
    )
}

@Composable
private fun ScanOverlay() {
    Canvas(modifier = Modifier.fillMaxSize()) {
        val scanAreaSize = minOf(size.width, size.height) * 0.7f
        val left = (size.width - scanAreaSize) / 2
        val top = (size.height - scanAreaSize) / 2
        
        // Draw semi-transparent overlay outside scan area
        drawRect(
            color = Color.Black.copy(alpha = 0.5f)
        )
        
        // Clear the scan area (by drawing a transparent rectangle doesn't work, so we skip overlay drawing in that area)
        // Draw corner brackets
        val cornerLength = scanAreaSize * 0.1f
        val strokeWidth = 4.dp.toPx()
        val cornerColor = Color.White
        
        // Top-left corner
        drawLine(cornerColor, 
            start = androidx.compose.ui.geometry.Offset(left, top + cornerLength),
            end = androidx.compose.ui.geometry.Offset(left, top),
            strokeWidth = strokeWidth
        )
        drawLine(cornerColor,
            start = androidx.compose.ui.geometry.Offset(left, top),
            end = androidx.compose.ui.geometry.Offset(left + cornerLength, top),
            strokeWidth = strokeWidth
        )
        
        // Top-right corner
        drawLine(cornerColor,
            start = androidx.compose.ui.geometry.Offset(left + scanAreaSize - cornerLength, top),
            end = androidx.compose.ui.geometry.Offset(left + scanAreaSize, top),
            strokeWidth = strokeWidth
        )
        drawLine(cornerColor,
            start = androidx.compose.ui.geometry.Offset(left + scanAreaSize, top),
            end = androidx.compose.ui.geometry.Offset(left + scanAreaSize, top + cornerLength),
            strokeWidth = strokeWidth
        )
        
        // Bottom-left corner
        drawLine(cornerColor,
            start = androidx.compose.ui.geometry.Offset(left, top + scanAreaSize - cornerLength),
            end = androidx.compose.ui.geometry.Offset(left, top + scanAreaSize),
            strokeWidth = strokeWidth
        )
        drawLine(cornerColor,
            start = androidx.compose.ui.geometry.Offset(left, top + scanAreaSize),
            end = androidx.compose.ui.geometry.Offset(left + cornerLength, top + scanAreaSize),
            strokeWidth = strokeWidth
        )
        
        // Bottom-right corner
        drawLine(cornerColor,
            start = androidx.compose.ui.geometry.Offset(left + scanAreaSize - cornerLength, top + scanAreaSize),
            end = androidx.compose.ui.geometry.Offset(left + scanAreaSize, top + scanAreaSize),
            strokeWidth = strokeWidth
        )
        drawLine(cornerColor,
            start = androidx.compose.ui.geometry.Offset(left + scanAreaSize, top + scanAreaSize - cornerLength),
            end = androidx.compose.ui.geometry.Offset(left + scanAreaSize, top + scanAreaSize),
            strokeWidth = strokeWidth
        )
    }
}

private class QrCodeAnalyzer(
    private val onQrCodeScanned: (String) -> Unit
) : ImageAnalysis.Analyzer {
    
    private val reader = MultiFormatReader().apply {
        setHints(mapOf(
            DecodeHintType.POSSIBLE_FORMATS to listOf(BarcodeFormat.QR_CODE),
            DecodeHintType.TRY_HARDER to true
        ))
    }
    
    @androidx.camera.core.ExperimentalGetImage
    override fun analyze(imageProxy: androidx.camera.core.ImageProxy) {
        val mediaImage = imageProxy.image
        if (mediaImage != null) {
            val buffer = mediaImage.planes[0].buffer
            val bytes = ByteArray(buffer.remaining())
            buffer.get(bytes)
            
            val source = PlanarYUVLuminanceSource(
                bytes,
                mediaImage.width,
                mediaImage.height,
                0,
                0,
                mediaImage.width,
                mediaImage.height,
                false
            )
            
            val binaryBitmap = BinaryBitmap(HybridBinarizer(source))
            
            try {
                val result = reader.decode(binaryBitmap)
                onQrCodeScanned(result.text)
            } catch (e: NotFoundException) {
                // No QR code found in this frame
            } catch (e: ChecksumException) {
                // QR code found but checksum failed
            } catch (e: FormatException) {
                // QR code found but format is invalid
            }
        }
        
        imageProxy.close()
    }
}

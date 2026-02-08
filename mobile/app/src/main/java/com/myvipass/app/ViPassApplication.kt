package com.myvipass.app

import android.app.Application
import dagger.hilt.android.HiltAndroidApp

/**
 * Main Application class for ViPass mobile app.
 * 
 * Uses Hilt for dependency injection.
 */
@HiltAndroidApp
class ViPassApplication : Application()

package com.babywise.pregnant.android

import android.app.NotificationChannel
import android.app.NotificationManager
import android.net.Uri
import android.os.Build
// import com.crashlytics.android.Crashlytics
import com.facebook.react.PackageList
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.soloader.SoLoader
import com.reactnativenavigation.NavigationApplication
import com.reactnativenavigation.react.NavigationReactNativeHost
import com.twiliorn.library.TwilioPackage
// import io.fabric.sdk.android.Fabric

class MainApplication : NavigationApplication() {
    private val mReactNativeHost: NavigationReactNativeHost =
        object : NavigationReactNativeHost(this) {
            override fun getUseDeveloperSupport(): Boolean {
                return BuildConfig.DEBUG
            }

            override fun getPackages(): List<ReactPackage> {
                val packages: MutableList<ReactPackage> = PackageList(this).packages
                // Packages that cannot be autolinked yet can be added manually here, for example:
                packages.add(TwilioPackage())
                return packages
            }

            override fun getJSMainModuleName(): String {
                return "index"
            }
        }
    override val reactNativeHost: ReactNativeHost
        get() = mReactNativeHost

    override fun onCreate() {
        super.onCreate()
        // If you opted-in for the New Architecture, we enable the TurboModule system
        SoLoader.init(this,  /* native exopackage */false)
        // Fabric.with(this, Crashlytics())
        if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
            // If you opted-in for the New Architecture, we load the native entry point for this app.
            load()
        }
        createNotificationChannel()
    }
    private fun createNotificationChannel() {
        val channelId = "babywise_ring_phone"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val importance = NotificationManager.IMPORTANCE_DEFAULT
            val channel = NotificationChannel(channelId, channelId, importance)
            channel.description = channelId
            channel.setSound(Uri.parse("android.resource://$packageName/raw/ring_phone"), null)
            val notificationManager = getSystemService(NotificationManager::class.java)
            notificationManager?.createNotificationChannel(channel)
        }
    }
}
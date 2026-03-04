package com.runtimeterror.dhansetu

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.package.Package

/**
 * DhansetuNotificationsPackage
 *
 * Registers the module with Expo's module registry.
 * Expo discovers this via the standard Expo plugin mechanism —
 * you don't need to manually add it to MainApplication.kt.
 */
class DhansetuNotificationsPackage : Package {
    override fun createModules(): List<Module> = listOf(DhansetuNotificationsModule())
}

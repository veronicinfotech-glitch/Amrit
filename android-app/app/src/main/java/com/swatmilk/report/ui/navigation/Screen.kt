package com.swatmilk.report.ui.navigation

sealed class Screen(val route: String, val title: String) {
    object Login : Screen("login", "Login")
    object Dashboard : Screen("dashboard", "Dashboard")
    object RapidCollection : Screen("collection", "Milk Collection")
    object Members : Screen("members", "Members")
    object CollectionHistory : Screen("history", "Collection History")
    object Rates : Screen("rates", "Rate Charts")
    object Payments : Screen("payments", "Payments")
    object Settlements : Screen("settlements", "Settlements")
    object Reports : Screen("reports", "Reports & PDFs")
    object Sync : Screen("sync", "Offline Sync")
    object Settings : Screen("settings", "Settings")
    object About : Screen("about", "About Swat Milk")
}

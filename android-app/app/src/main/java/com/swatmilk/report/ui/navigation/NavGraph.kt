package com.swatmilk.report.ui.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.swatmilk.report.data.repository.AuthRepository
import com.swatmilk.report.data.repository.MilkRepository
import com.swatmilk.report.ui.screens.about.AboutScreen
import com.swatmilk.report.ui.screens.collection.RapidCollectionScreen
import com.swatmilk.report.ui.screens.dashboard.DashboardScreen
import com.swatmilk.report.ui.screens.history.CollectionHistoryScreen
import com.swatmilk.report.ui.screens.login.LoginScreen
import com.swatmilk.report.ui.screens.members.MembersScreen
import com.swatmilk.report.ui.screens.payments.PaymentsScreen
import com.swatmilk.report.ui.screens.rates.RateChartScreen
import com.swatmilk.report.ui.screens.reports.ReportsScreen
import com.swatmilk.report.ui.screens.settings.SettingsScreen
import com.swatmilk.report.ui.screens.settlement.SettlementScreen
import com.swatmilk.report.ui.screens.sync.SyncScreen
import kotlinx.coroutines.launch

data class BottomNavItem(
    val route: String,
    val title: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NavGraph(
    authRepo: AuthRepository,
    milkRepo: MilkRepository,
    navController: NavHostController = rememberNavController()
) {
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    val bottomNavItems = listOf(
        BottomNavItem(Screen.Dashboard.route, "Home", Icons.Filled.Home, Icons.Outlined.Home),
        BottomNavItem(Screen.Members.route, "Farmers", Icons.Filled.People, Icons.Outlined.People),
        BottomNavItem(Screen.RapidCollection.route, "Collect", Icons.Filled.AddCircle, Icons.Outlined.AddCircle),
        BottomNavItem(Screen.CollectionHistory.route, "History", Icons.Filled.History, Icons.Outlined.History),
        BottomNavItem(Screen.Reports.route, "Reports", Icons.Filled.Assessment, Icons.Outlined.Assessment)
    )

    if (currentRoute == Screen.Login.route) {
        NavHost(navController = navController, startDestination = Screen.Login.route) {
            composable(Screen.Login.route) {
                LoginScreen(authRepo = authRepo, onLoginSuccess = {
                    navController.navigate(Screen.Dashboard.route) {
                        popUpTo(Screen.Login.route) { inclusive = true }
                    }
                })
            }
        }
        return
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(
                drawerContainerColor = Color.White,
                modifier = Modifier.width(300.dp)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(MaterialTheme.colorScheme.primary)
                        .padding(24.dp)
                ) {
                    Column {
                        Text(
                            "🥛 Swat Milk Report",
                            color = Color.White,
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            authRepo.getCenterName(),
                            color = Color(0xFFE0F2FE),
                            fontSize = 12.sp,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                        Surface(
                            color = Color.White.copy(alpha = 0.2f),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.padding(top = 8.dp)
                        ) {
                            Text(
                                "Role: ${authRepo.getUserRole().uppercase()}",
                                color = Color.White,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(8.dp))
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Dashboard, contentDescription = null) },
                    label = { Text("Dashboard") },
                    selected = currentRoute == Screen.Dashboard.route,
                    onClick = {
                        navController.navigate(Screen.Dashboard.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.AddCircle, contentDescription = null) },
                    label = { Text("Rapid Milk Collection") },
                    selected = currentRoute == Screen.RapidCollection.route,
                    onClick = {
                        navController.navigate(Screen.RapidCollection.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.People, contentDescription = null) },
                    label = { Text("Members & Passbook") },
                    selected = currentRoute == Screen.Members.route,
                    onClick = {
                        navController.navigate(Screen.Members.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.History, contentDescription = null) },
                    label = { Text("Collection History") },
                    selected = currentRoute == Screen.CollectionHistory.route,
                    onClick = {
                        navController.navigate(Screen.CollectionHistory.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.AttachMoney, contentDescription = null) },
                    label = { Text("Rate Charts & Slabs") },
                    selected = currentRoute == Screen.Rates.route,
                    onClick = {
                        navController.navigate(Screen.Rates.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Payment, contentDescription = null) },
                    label = { Text("Farmer Payments") },
                    selected = currentRoute == Screen.Payments.route,
                    onClick = {
                        navController.navigate(Screen.Payments.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Calculate, contentDescription = null) },
                    label = { Text("Cycle Settlements") },
                    selected = currentRoute == Screen.Settlements.route,
                    onClick = {
                        navController.navigate(Screen.Settlements.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Assessment, contentDescription = null) },
                    label = { Text("Reports & PDFs") },
                    selected = currentRoute == Screen.Reports.route,
                    onClick = {
                        navController.navigate(Screen.Reports.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Sync, contentDescription = null) },
                    label = { Text("Offline Sync Queue") },
                    selected = currentRoute == Screen.Sync.route,
                    onClick = {
                        navController.navigate(Screen.Sync.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Settings, contentDescription = null) },
                    label = { Text("Dairy Settings") },
                    selected = currentRoute == Screen.Settings.route,
                    onClick = {
                        navController.navigate(Screen.Settings.route)
                        scope.launch { drawerState.close() }
                    }
                )
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.Info, contentDescription = null) },
                    label = { Text("About") },
                    selected = currentRoute == Screen.About.route,
                    onClick = {
                        navController.navigate(Screen.About.route)
                        scope.launch { drawerState.close() }
                    }
                )
                Divider(modifier = Modifier.padding(vertical = 8.dp))
                NavigationDrawerItem(
                    icon = { Icon(Icons.Default.ExitToApp, contentDescription = null, tint = Color(0xFFDC2626)) },
                    label = { Text("Logout", color = Color(0xFFDC2626), fontWeight = FontWeight.Bold) },
                    selected = false,
                    onClick = {
                        authRepo.logout()
                        navController.navigate(Screen.Login.route) {
                            popUpTo(0) { inclusive = true }
                        }
                        scope.launch { drawerState.close() }
                    }
                )
            }
        }
    ) {
        Scaffold(
            topBar = {
                CenterAlignedTopAppBar(
                    title = {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(
                                "Swat Milk Report",
                                fontWeight = FontWeight.Bold,
                                fontSize = 17.sp,
                                color = Color.White
                            )
                            Text(
                                authRepo.getCenterName(),
                                fontSize = 11.sp,
                                color = Color(0xFFE0F2FE)
                            )
                        }
                    },
                    navigationIcon = {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) {
                            Icon(Icons.Default.Menu, contentDescription = "Menu", tint = Color.White)
                        }
                    },
                    actions = {
                        IconButton(onClick = { navController.navigate(Screen.Sync.route) }) {
                            Icon(Icons.Default.Sync, contentDescription = "Sync", tint = Color.White)
                        }
                    },
                    colors = TopAppBarDefaults.centerAlignedTopAppBarColors(
                        containerColor = MaterialTheme.colorScheme.primary
                    )
                )
            },
            bottomBar = {
                NavigationBar(
                    containerColor = Color.White,
                    tonalElevation = 8.dp
                ) {
                    bottomNavItems.forEach { item ->
                        val selected = currentRoute == item.route
                        NavigationBarItem(
                            selected = selected,
                            onClick = {
                                navController.navigate(item.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = {
                                if (item.route == Screen.RapidCollection.route) {
                                    Surface(
                                        color = if (selected) MaterialTheme.colorScheme.primary else Color(0xFF0284C7),
                                        shape = CircleShape,
                                        modifier = Modifier.size(42.dp),
                                        shadowElevation = 4.dp
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                Icons.Filled.Add,
                                                contentDescription = "Collect",
                                                tint = Color.White,
                                                modifier = Modifier.size(24.dp)
                                            )
                                        }
                                    }
                                } else {
                                    Icon(
                                        if (selected) item.selectedIcon else item.unselectedIcon,
                                        contentDescription = item.title,
                                        tint = if (selected) MaterialTheme.colorScheme.primary else Color(0xFF64748B)
                                    )
                                }
                            },
                            label = {
                                if (item.route != Screen.RapidCollection.route) {
                                    Text(
                                        item.title,
                                        fontSize = 11.sp,
                                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Normal,
                                        color = if (selected) MaterialTheme.colorScheme.primary else Color(0xFF64748B)
                                    )
                                }
                            }
                        )
                    }
                }
            }
        ) { innerPadding ->
            NavHost(
                navController = navController,
                startDestination = Screen.Dashboard.route,
                modifier = Modifier.padding(innerPadding)
            ) {
                composable(Screen.Dashboard.route) {
                    DashboardScreen(
                        onNavigateToCollection = { navController.navigate(Screen.RapidCollection.route) },
                        onNavigateToMembers = { navController.navigate(Screen.Members.route) },
                        onNavigateToReports = { navController.navigate(Screen.Reports.route) },
                        onNavigateToPayments = { navController.navigate(Screen.Payments.route) }
                    )
                }
                composable(Screen.RapidCollection.route) {
                    RapidCollectionScreen(
                        milkRepo = milkRepo,
                        centerId = authRepo.getCenterId(),
                        onReceiptGenerated = { navController.navigate(Screen.CollectionHistory.route) }
                    )
                }
                composable(Screen.Members.route) {
                    MembersScreen(
                        milkRepo = milkRepo,
                        centerId = authRepo.getCenterId(),
                        onMemberSelected = {}
                    )
                }
                composable(Screen.CollectionHistory.route) {
                    CollectionHistoryScreen(
                        milkRepo = milkRepo,
                        centerId = authRepo.getCenterId(),
                        onReceiptClick = {}
                    )
                }
                composable(Screen.Rates.route) {
                    RateChartScreen(centerId = authRepo.getCenterId())
                }
                composable(Screen.Payments.route) {
                    PaymentsScreen(centerId = authRepo.getCenterId())
                }
                composable(Screen.Settlements.route) {
                    SettlementScreen(centerId = authRepo.getCenterId())
                }
                composable(Screen.Reports.route) {
                    ReportsScreen(centerId = authRepo.getCenterId())
                }
                composable(Screen.Sync.route) {
                    SyncScreen(milkRepo = milkRepo)
                }
                composable(Screen.Settings.route) {
                    SettingsScreen(centerId = authRepo.getCenterId())
                }
                composable(Screen.About.route) {
                    AboutScreen()
                }
            }
        }
    }
}

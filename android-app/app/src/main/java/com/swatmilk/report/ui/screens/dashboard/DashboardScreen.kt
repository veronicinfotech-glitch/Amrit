package com.swatmilk.report.ui.screens.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.swatmilk.report.data.remote.NetworkClient
import com.swatmilk.report.data.remote.models.DashboardStatsData
import kotlinx.coroutines.launch

@Composable
fun DashboardScreen(
    onNavigateToCollection: () -> Unit,
    onNavigateToMembers: () -> Unit,
    onNavigateToReports: () -> Unit,
    onNavigateToPayments: () -> Unit
) {
    var statsData by remember { mutableStateOf<DashboardStatsData?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    val scope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        scope.launch {
            try {
                val res = NetworkClient.apiService.getDashboardStats()
                if (res.isSuccessful && res.body()?.success == true) {
                    statsData = res.body()?.stats
                }
            } catch (e: Exception) {
                // Ignore network error in preview
            } finally {
                isLoading = false
            }
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Center Welcome Header
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primary),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Text("Swat Dairy & Milk Center", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    Text("Pure Milk, Transparent Accounting & Rapid Payouts", color = Color(0xFFE0F2FE), fontSize = 13.sp)
                }
            }
        }

        // Quick Actions Grid
        item {
            Text("Quick Operations", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color(0xFF1E293B))
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                QuickActionBtn(
                    title = "Collect Milk",
                    icon = Icons.Default.AddCircle,
                    color = Color(0xFF0284C7),
                    modifier = Modifier.weight(1f),
                    onClick = onNavigateToCollection
                )
                QuickActionBtn(
                    title = "Add Member",
                    icon = Icons.Default.PersonAdd,
                    color = Color(0xFF10B981),
                    modifier = Modifier.weight(1f),
                    onClick = onNavigateToMembers
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                QuickActionBtn(
                    title = "Pay Farmers",
                    icon = Icons.Default.Payment,
                    color = Color(0xFFF59E0B),
                    modifier = Modifier.weight(1f),
                    onClick = onNavigateToPayments
                )
                QuickActionBtn(
                    title = "Reports & PDFs",
                    icon = Icons.Default.Assessment,
                    color = Color(0xFF6366F1),
                    modifier = Modifier.weight(1f),
                    onClick = onNavigateToReports
                )
            }
        }

        // Today's Key Metrics
        item {
            Text("Today's Shift Metrics", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color(0xFF1E293B))
            Spacer(modifier = Modifier.height(8.dp))

            val today = statsData?.today
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MetricCard(
                    title = "Today's Milk",
                    value = "${today?.todayQty ?: 0.0} L",
                    subtitle = "M: ${today?.morningQty ?: 0.0}L | E: ${today?.eveningQty ?: 0.0}L",
                    modifier = Modifier.weight(1f),
                    badgeColor = Color(0xFF0284C7)
                )
                MetricCard(
                    title = "Today's Value",
                    value = "Rs. ${today?.todayAmount ?: 0.0}",
                    subtitle = "${today?.todayEntries ?: 0} collections",
                    modifier = Modifier.weight(1f),
                    badgeColor = Color(0xFF10B981)
                )
            }

            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                MetricCard(
                    title = "Avg Fat",
                    value = "${today?.todayAvgFat ?: 0.0}%",
                    subtitle = "Quality index",
                    modifier = Modifier.weight(1f),
                    badgeColor = Color(0xFFF59E0B)
                )
                MetricCard(
                    title = "Avg SNF",
                    value = "${today?.todayAvgSnf ?: 0.0}%",
                    subtitle = "Solid non-fat",
                    modifier = Modifier.weight(1f),
                    badgeColor = Color(0xFF8B5CF6)
                )
            }
        }

        // Monthly Summary & Pending Balances
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Month to Date & Balance", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Month Total Milk:", color = Color.Gray, fontSize = 13.sp)
                        Text("${statsData?.month?.monthQty ?: 0.0} Litres", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    }
                    Divider(modifier = Modifier.padding(vertical = 8.dp), color = Color(0xFFF1F5F9))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Month Milk Value:", color = Color.Gray, fontSize = 13.sp)
                        Text("Rs. ${statsData?.month?.monthAmount ?: 0.0}", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    }
                    Divider(modifier = Modifier.padding(vertical = 8.dp), color = Color(0xFFF1F5F9))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Pending Farmer Dues:", color = Color(0xFFDC2626), fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text("Rs. ${statsData?.pendingBalance ?: 0.0}", color = Color(0xFFDC2626), fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    }
                }
            }
        }
    }
}

@Composable
fun QuickActionBtn(
    title: String,
    icon: ImageVector,
    color: Color,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Button(
        onClick = onClick,
        colors = ButtonDefaults.buttonColors(containerColor = color),
        shape = RoundedCornerShape(10.dp),
        modifier = modifier.height(52.dp),
        contentPadding = PaddingValues(horizontal = 12.dp)
    ) {
        Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp))
        Spacer(modifier = Modifier.width(8.dp))
        Text(title, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun MetricCard(
    title: String,
    value: String,
    subtitle: String,
    modifier: Modifier = Modifier,
    badgeColor: Color
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(title, color = Color.Gray, fontSize = 12.sp)
            Spacer(modifier = Modifier.height(4.dp))
            Text(value, fontWeight = FontWeight.Bold, fontSize = 18.sp, color = badgeColor)
            Spacer(modifier = Modifier.height(2.dp))
            Text(subtitle, color = Color(0xFF94A3B8), fontSize = 11.sp)
        }
    }
}

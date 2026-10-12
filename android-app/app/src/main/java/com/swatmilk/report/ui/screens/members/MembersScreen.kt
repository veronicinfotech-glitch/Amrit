package com.swatmilk.report.ui.screens.members

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.swatmilk.report.data.local.entity.MemberEntity
import com.swatmilk.report.data.repository.MilkRepository
import kotlinx.coroutines.launch

@Composable
fun MembersScreen(
    milkRepo: MilkRepository,
    centerId: Long,
    onMemberSelected: (MemberEntity) -> Unit
) {
    val scope = rememberCoroutineScope()
    val members by milkRepo.observeMembers(centerId).collectAsState(initial = emptyList())
    var searchQuery by remember { mutableStateOf("") }
    var isRefreshing by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        milkRepo.refreshMembers(centerId)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Members Directory", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
                Text("${members.size} Registered Dairy Farmers", fontSize = 13.sp, color = Color.Gray)
            }
            IconButton(onClick = {
                isRefreshing = true
                scope.launch {
                    milkRepo.refreshMembers(centerId)
                    isRefreshing = false
                }
            }) {
                Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = MaterialTheme.colorScheme.primary)
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = { Text("Search by name, SWAT-ID, mobile...") },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(10.dp)
        )

        Spacer(modifier = Modifier.height(12.dp))

        val filtered = members.filter {
            it.fullName.contains(searchQuery, ignoreCase = true) ||
            it.memberCode.contains(searchQuery, ignoreCase = true) ||
            it.mobile.contains(searchQuery)
        }

        LazyColumn(
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(filtered) { member ->
                Card(
                    onClick = { onMemberSelected(member) },
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(12.dp),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Surface(
                                    color = Color(0xFFE0F2FE),
                                    shape = RoundedCornerShape(6.dp)
                                ) {
                                    Text(
                                        member.memberCode,
                                        color = Color(0xFF0284C7),
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(member.fullName, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("Village: ${member.village ?: "Navagam"} | Mobile: ${member.mobile}", color = Color.Gray, fontSize = 12.sp)
                            Text("Bank: ${member.bankName ?: "SBI"} • Acc: ${member.bankAccountNo ?: "N/A"}", color = Color(0xFF64748B), fontSize = 11.sp)
                        }

                        Column(horizontalAlignment = Alignment.End) {
                            Text("Pending Due", color = Color.Gray, fontSize = 11.sp)
                            Text("Rs. ${String.format("%.2f", member.pendingBalance)}", color = Color(0xFFDC2626), fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        }
                    }
                }
            }
        }
    }
}

package com.swatmilk.report.ui.screens.history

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
import com.swatmilk.report.data.local.entity.CollectionEntity
import com.swatmilk.report.data.repository.MilkRepository

@Composable
fun CollectionHistoryScreen(
    milkRepo: MilkRepository,
    centerId: Long,
    onReceiptClick: (Long) -> Unit
) {
    val collections by milkRepo.observeCollections(centerId).collectAsState(initial = emptyList())
    var filterSession by remember { mutableStateOf("all") }
    var searchQuery by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp)
    ) {
        Text("Milk Collection History", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
        Text("${collections.size} Total collection logs", fontSize = 13.sp, color = Color.Gray)

        Spacer(modifier = Modifier.height(12.dp))

        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            FilterChip(selected = filterSession == "all", onClick = { filterSession = "all" }, label = { Text("All") })
            FilterChip(selected = filterSession == "morning", onClick = { filterSession = "morning" }, label = { Text("Morning") })
            FilterChip(selected = filterSession == "evening", onClick = { filterSession = "evening" }, label = { Text("Evening") })
        }

        Spacer(modifier = Modifier.height(10.dp))

        val filtered = collections.filter {
            (filterSession == "all" || it.session == filterSession) &&
            (it.memberName.contains(searchQuery, ignoreCase = true) || it.memberCode.contains(searchQuery, ignoreCase = true))
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(filtered) { item ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(12.dp),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Surface(
                                    color = if (item.session == "morning") Color(0xFFFEF3C7) else Color(0xFFE0E7FF),
                                    shape = RoundedCornerShape(6.dp)
                                ) {
                                    Text(
                                        item.session.uppercase(),
                                        color = if (item.session == "morning") Color(0xFFD97706) else Color(0xFF4F46E5),
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 11.sp,
                                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(item.collectionDate, color = Color.Gray, fontSize = 13.sp)
                            }
                            Text(
                                if (item.syncStatus == "synced") "● Synced" else "⏳ Local",
                                color = if (item.syncStatus == "synced") Color(0xFF16A34A) else Color(0xFFD97706),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }

                        Spacer(modifier = Modifier.height(8.dp))

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Column {
                                Text("${item.memberCode}: ${item.memberName}", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                Text("${item.milkType.uppercase()} • Fat: ${item.fat}% | SNF: ${item.snf}%", color = Color(0xFF64748B), fontSize = 12.sp)
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text("${item.quantity} Litres", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = MaterialTheme.colorScheme.primary)
                                Text("Rs. ${String.format("%.2f", item.amount)}", fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color(0xFF16A34A))
                            }
                        }
                    }
                }
            }
        }
    }
}

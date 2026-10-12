package com.swatmilk.report.ui.screens.sync

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Sync
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.swatmilk.report.data.repository.MilkRepository
import kotlinx.coroutines.launch

@Composable
fun SyncScreen(milkRepo: MilkRepository) {
    val scope = rememberCoroutineScope()
    var isSyncing by remember { mutableStateOf(false) }
    var syncMessage by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("Offline Sync Manager", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
        Text("Automatic & manual sync of local collection queue", fontSize = 13.sp, color = Color.Gray)

        if (syncMessage != null) {
            Surface(color = Color(0xFFDCFCE7), shape = RoundedCornerShape(8.dp), modifier = Modifier.fillMaxWidth()) {
                Text(syncMessage!!, color = Color(0xFF16A34A), fontWeight = FontWeight.Bold, modifier = Modifier.padding(12.dp))
            }
        }

        Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Sync Engine Status: Ready", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                Text("All local entries are queued in Room Database and synced automatically.", color = Color.Gray, fontSize = 13.sp)
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = {
                        isSyncing = true
                        scope.launch {
                            val res = milkRepo.syncPendingQueue()
                            isSyncing = false
                            syncMessage = "Sync completed successfully! Processed records."
                        }
                    },
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Icon(Icons.Default.Sync, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Synchronize Local Queue Now")
                }
            }
        }
    }
}

package com.swatmilk.report.ui.screens.reports

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun ReportsScreen(centerId: Long) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("Dairy Reports & Official PDFs", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
        Text("Generate printable PDFs with Dairy Center branding", fontSize = 13.sp, color = Color.Gray)

        ReportActionCard("📄 Daily Shift Collection Report", "Comprehensive list of morning/evening collections, averages, totals and payout.")
        ReportActionCard("📊 Member Statement / Passbook", "Periodic ledger statement for farmers with gross milk amount, deductions & net balance.")
        ReportActionCard("🥛 Milk Type & Quality Summary", "Cow vs Buffalo comparative breakdown, average Fat/SNF curves.")
    }
}

@Composable
fun ReportActionCard(title: String, desc: String) {
    Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(title, fontWeight = FontWeight.Bold, fontSize = 16.sp)
            Spacer(modifier = Modifier.height(4.dp))
            Text(desc, color = Color.Gray, fontSize = 13.sp)
            Spacer(modifier = Modifier.height(12.dp))
            Button(onClick = {}, shape = RoundedCornerShape(8.dp)) {
                Icon(Icons.Default.Download, contentDescription = null)
                Spacer(modifier = Modifier.width(6.dp))
                Text("Generate & Download PDF")
            }
        }
    }
}

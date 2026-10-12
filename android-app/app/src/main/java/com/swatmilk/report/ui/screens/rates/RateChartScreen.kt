package com.swatmilk.report.ui.screens.rates

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun RateChartScreen(centerId: Long) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("Configurable Rate Charts", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
        Text("Active Fat/SNF slab matrix and formula configurations", fontSize = 13.sp, color = Color.Gray)

        Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("🐄 Cow Milk Rate Chart (Active)", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color(0xFF0284C7))
                Text("Base Rate: Rs. 42.00/L (Fat 4.0%, SNF 8.5%)", color = Color.Gray, fontSize = 13.sp)
                Spacer(modifier = Modifier.height(8.dp))
                Text("• Fat 3.5 - 3.9% → Rs. 39.50 - 41.50/L\n• Fat 4.0 - 4.4% → Rs. 43.50 - 45.00/L\n• Fat 4.5 - 5.5% → Rs. 48.00/L", fontSize = 13.sp)
            }
        }

        Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("🐃 Buffalo Milk Slabs (Active)", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color(0xFF0F172A))
                Text("Base Rate: Rs. 68.00/L (Fat 6.5%, SNF 9.0%)", color = Color.Gray, fontSize = 13.sp)
                Spacer(modifier = Modifier.height(8.dp))
                Text("• Fat 5.5 - 6.2% → Rs. 58.00/L\n• Fat 6.3 - 7.0% → Rs. 66.50/L\n• Fat 7.1 - 8.0% → Rs. 74.00/L\n• Fat 8.1 - 9.0% → Rs. 82.50/L", fontSize = 13.sp)
            }
        }
    }
}

package com.swatmilk.report.ui.screens.settings

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun SettingsScreen(centerId: Long) {
    var dairyName by remember { mutableStateOf("Swat Dairy & Milk Center") }
    var contactNo by remember { mutableStateOf("+91 98765 43210") }
    var printerType by remember { mutableStateOf("Thermal 58mm") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("Dairy System Settings", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
        Text("Configure dairy details, receipt headers & session timings", fontSize = 13.sp, color = Color.Gray)

        Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = dairyName,
                    onValueChange = { dairyName = it },
                    label = { Text("Dairy Center Name") },
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = contactNo,
                    onValueChange = { contactNo = it },
                    label = { Text("Official Contact Number") },
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = printerType,
                    onValueChange = { printerType = it },
                    label = { Text("Receipt Printer Model") },
                    modifier = Modifier.fillMaxWidth()
                )
                Button(onClick = {}, modifier = Modifier.fillMaxWidth()) {
                    Text("Save System Settings")
                }
            }
        }
    }
}

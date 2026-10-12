package com.swatmilk.report.ui.screens.collection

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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.swatmilk.report.data.local.entity.MemberEntity
import com.swatmilk.report.data.repository.MilkRepository
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun RapidCollectionScreen(
    milkRepo: MilkRepository,
    centerId: Long,
    onReceiptGenerated: (Long) -> Unit
) {
    val scope = rememberCoroutineScope()
    val membersState = milkRepo.observeMembers(centerId).collectAsState(initial = emptyList())
    
    var memberSearch by remember { mutableStateOf("") }
    var selectedMember by remember { mutableStateOf<MemberEntity?>(null) }
    var session by remember { mutableStateOf(if (Calendar.getInstance().get(Calendar.HOUR_OF_DAY) < 14) "morning" else "evening") }
    var milkType by remember { mutableStateOf("cow") }
    
    var quantityText by remember { mutableStateOf("") }
    var fatText by remember { mutableStateOf("4.0") }
    var snfText by remember { mutableStateOf("8.5") }
    var clrText by remember { mutableStateOf("") }
    
    var calculatedRate by remember { mutableDoubleStateOf(42.0) }
    var calculatedAmount by remember { mutableDoubleStateOf(0.0) }
    var isSubmitting by remember { mutableStateOf(false) }
    var successMsg by remember { mutableStateOf<String?>(null) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    // Live calculate rate and amount on input change
    fun updateCalculations() {
        val qty = quantityText.toDoubleOrNull() ?: 0.0
        val fat = fatText.toDoubleOrNull() ?: 4.0
        val snf = snfText.toDoubleOrNull() ?: 8.5
        val clr = clrText.toDoubleOrNull()

        scope.launch {
            val res = milkRepo.calculateLiveRate(milkType, fat, snf, clr, qty)
            if (res.isSuccess) {
                val data = res.getOrNull()!!
                calculatedRate = data.rate
                calculatedAmount = data.amount
            }
        }
    }

    LaunchedEffect(milkType, quantityText, fatText, snfText, clrText) {
        updateCalculations()
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF8FAFC))
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("🥛 Rapid Milk Collection Entry", fontSize = 20.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F172A))
            Text("Lightning fast entry for Morning & Evening shifts", fontSize = 13.sp, color = Color.Gray)
        }

        if (successMsg != null) {
            item {
                Surface(color = Color(0xFFDCFCE7), shape = RoundedCornerShape(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Text(successMsg!!, color = Color(0xFF16A34A), fontSize = 14.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(12.dp))
                }
            }
        }

        if (errorMsg != null) {
            item {
                Surface(color = Color(0xFFFEE2E2), shape = RoundedCornerShape(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Text(errorMsg!!, color = Color(0xFFDC2626), fontSize = 14.sp, modifier = Modifier.padding(12.dp))
                }
            }
        }

        // Shift & Milk Type Selector
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("Shift & Milk Type", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = session == "morning",
                            onClick = { session = "morning" },
                            label = { Text("🌅 Morning") },
                            modifier = Modifier.weight(1f)
                        )
                        FilterChip(
                            selected = session == "evening",
                            onClick = { session = "evening" },
                            label = { Text("🌆 Evening") },
                            modifier = Modifier.weight(1f)
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        FilterChip(
                            selected = milkType == "cow",
                            onClick = { milkType = "cow"; fatText = "4.0"; snfText = "8.5" },
                            label = { Text("🐄 Cow Milk") },
                            modifier = Modifier.weight(1f)
                        )
                        FilterChip(
                            selected = milkType == "buffalo",
                            onClick = { milkType = "buffalo"; fatText = "6.5"; snfText = "9.0" },
                            label = { Text("🐃 Buffalo Milk") },
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }
        }

        // Member Search & Selection
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("Select Farmer / Member", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    OutlinedTextField(
                        value = memberSearch,
                        onValueChange = { memberSearch = it },
                        placeholder = { Text("Search by SWAT-Code or Name...") },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp)
                    )

                    val filteredMembers = membersState.value.filter {
                        it.fullName.contains(memberSearch, ignoreCase = true) ||
                        it.memberCode.contains(memberSearch, ignoreCase = true)
                    }.take(4)

                    if (filteredMembers.isNotEmpty()) {
                        Spacer(modifier = Modifier.height(8.dp))
                        filteredMembers.forEach { m ->
                            val isSelected = selectedMember?.id == m.id
                            Surface(
                                onClick = {
                                    selectedMember = m
                                    milkType = m.defaultMilkType
                                    memberSearch = "${m.memberCode} - ${m.fullName}"
                                },
                                color = if (isSelected) Color(0xFFE0F2FE) else Color(0xFFF8FAFC),
                                shape = RoundedCornerShape(8.dp),
                                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
                            ) {
                                Row(
                                    modifier = Modifier.padding(10.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column {
                                        Text("${m.memberCode}: ${m.fullName}", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                        Text("${m.village ?: "Navagam"} • ${m.mobile}", color = Color.Gray, fontSize = 12.sp)
                                    }
                                    if (isSelected) {
                                        Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color(0xFF0284C7))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Rapid Input Keypad Values (Quantity, Fat, SNF/CLR)
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(12.dp)) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("Milk Quality & Quantity Readings", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(10.dp))

                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = quantityText,
                            onValueChange = { quantityText = it },
                            label = { Text("Quantity (L)") },
                            modifier = Modifier.weight(1.2f),
                            shape = RoundedCornerShape(8.dp)
                        )
                        OutlinedTextField(
                            value = fatText,
                            onValueChange = { fatText = it },
                            label = { Text("Fat %") },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(8.dp)
                        )
                        OutlinedTextField(
                            value = snfText,
                            onValueChange = { snfText = it },
                            label = { Text("SNF %") },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(8.dp)
                        )
                    }
                }
            }
        }

        // Live Calculated Rate & Amount Banner
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0F172A)),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Active Rate / Litre:", color = Color(0xFF94A3B8), fontSize = 13.sp)
                        Text("Rs. ${String.format("%.2f", calculatedRate)} / L", color = Color(0xFF38BDF8), fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    }
                    Divider(modifier = Modifier.padding(vertical = 10.dp), color = Color(0xFF334155))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("TOTAL PAYABLE:", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                        Text("Rs. ${String.format("%.2f", calculatedAmount)}", color = Color(0xFF4ADE80), fontWeight = FontWeight.Bold, fontSize = 24.sp)
                    }
                }
            }
        }

        // Submit & Print Action
        item {
            Button(
                onClick = {
                    if (selectedMember == null) {
                        errorMsg = "Please select a farmer/member."
                        return@Button
                    }
                    val qty = quantityText.toDoubleOrNull()
                    if (qty == null || qty <= 0) {
                        errorMsg = "Please enter a valid milk quantity in litres."
                        return@Button
                    }

                    isSubmitting = true
                    errorMsg = null
                    successMsg = null

                    val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
                    val timeFormat = SimpleDateFormat("HH:mm", Locale.getDefault())
                    val today = dateFormat.format(Date())
                    val curTime = timeFormat.format(Date())

                    scope.launch {
                        val result = milkRepo.recordMilkCollection(
                            centerId = centerId,
                            member = selectedMember!!,
                            date = today,
                            time = curTime,
                            session = session,
                            milkType = milkType,
                            quantity = qty,
                            fat = fatText.toDoubleOrNull() ?: 4.0,
                            snf = snfText.toDoubleOrNull() ?: 8.5,
                            clr = clrText.toDoubleOrNull() ?: 0.0,
                            rate = calculatedRate,
                            amount = calculatedAmount,
                            operatorName = "Swat Staff"
                        )
                        isSubmitting = false
                        if (result.isSuccess) {
                            val record = result.getOrNull()!!
                            successMsg = "Collection saved! ${record.memberCode} - ${qty}L (Rs. ${calculatedAmount})"
                            quantityText = ""
                            onReceiptGenerated(record.localId)
                        } else {
                            errorMsg = result.exceptionOrNull()?.message ?: "Failed to record collection"
                        }
                    }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(10.dp),
                enabled = !isSubmitting && selectedMember != null && quantityText.isNotBlank()
            ) {
                if (isSubmitting) {
                    CircularProgressIndicator(color = Color.White, modifier = Modifier.size(22.dp))
                } else {
                    Icon(Icons.Default.Print, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Save Collection & Print Slip", fontSize = 16.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

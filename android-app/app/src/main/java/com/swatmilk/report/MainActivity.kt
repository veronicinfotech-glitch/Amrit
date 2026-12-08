package com.swatmilk.report

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.print.PrintAttributes
import android.print.PrintManager
import android.util.Base64
import android.webkit.*
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import java.io.File
import java.io.FileOutputStream

class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView

    class WebAppInterface(private val activity: MainActivity, private val webView: WebView) {
        @JavascriptInterface
        fun print(jobName: String?) {
            activity.runOnUiThread {
                try {
                    val printManager = activity.getSystemService(Context.PRINT_SERVICE) as? PrintManager
                    val adapter = webView.createPrintDocumentAdapter(jobName ?: "SwatMilk_Invoice")
                    val builder = PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                    printManager?.print(jobName ?: "SwatMilk_Invoice", adapter, builder.build())
                } catch (e: Exception) {
                    e.printStackTrace()
                    Toast.makeText(activity, "Print error: ${e.message}", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun shareText(text: String?) {
            activity.runOnUiThread {
                try {
                    val sendIntent = Intent().apply {
                        action = Intent.ACTION_SEND
                        putExtra(Intent.EXTRA_TEXT, text ?: "")
                        type = "text/plain"
                    }
                    val shareIntent = Intent.createChooser(sendIntent, "Share Invoice")
                    activity.startActivity(shareIntent)
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
        }

        @JavascriptInterface
        fun openWhatsApp(text: String?, mobile: String?) {
            activity.runOnUiThread {
                try {
                    val phone = mobile?.replace("[^0-9]".toRegex(), "") ?: ""
                    val url = if (phone.isNotEmpty()) {
                        val formattedPhone = if (phone.length == 10) "91$phone" else phone
                        "https://api.whatsapp.com/send?phone=$formattedPhone&text=${Uri.encode(text ?: "")}"
                    } else {
                        "https://api.whatsapp.com/send?text=${Uri.encode(text ?: "")}"
                    }
                    val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                        setPackage("com.whatsapp")
                    }
                    try {
                        activity.startActivity(intent)
                    } catch (e: Exception) {
                        val fallbackIntent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        activity.startActivity(fallbackIntent)
                    }
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }
        }

        @JavascriptInterface
        fun savePdf(base64Data: String?, fileName: String?) {
            activity.runOnUiThread {
                try {
                    if (base64Data == null) return@runOnUiThread
                    val cleanBase64 = if (base64Data.contains(",")) base64Data.split(",")[1] else base64Data
                    val pdfBytes = Base64.decode(cleanBase64, Base64.DEFAULT)
                    val name = fileName ?: "Amrit_Invoice_${System.currentTimeMillis()}.pdf"

                    var saved = false
                    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                        try {
                            val contentValues = android.content.ContentValues().apply {
                                put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name)
                                put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "application/pdf")
                                put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, android.os.Environment.DIRECTORY_DOWNLOADS)
                            }
                            val uri = activity.contentResolver.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, contentValues)
                            if (uri != null) {
                                activity.contentResolver.openOutputStream(uri)?.use { it.write(pdfBytes) }
                                saved = true
                            }
                        } catch (e: Exception) {
                            e.printStackTrace()
                        }
                    }

                    if (!saved) {
                        val downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
                        if (!downloadsDir.exists()) downloadsDir.mkdirs()
                        val file = File(downloadsDir, name)
                        FileOutputStream(file).use { it.write(pdfBytes) }
                    }

                    Toast.makeText(activity, "PDF Saved to Downloads: $name", Toast.LENGTH_LONG).show()
                } catch (e: Exception) {
                    e.printStackTrace()
                    Toast.makeText(activity, "Save PDF: ${e.message}", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun openPdf(base64Data: String?, fileName: String?) {
            activity.runOnUiThread {
                try {
                    if (base64Data == null) return@runOnUiThread
                    val cleanBase64 = if (base64Data.contains(",")) base64Data.split(",")[1] else base64Data
                    val pdfBytes = Base64.decode(cleanBase64, Base64.DEFAULT)
                    val name = fileName ?: "Amrit_Doc_${System.currentTimeMillis()}.pdf"
                    
                    val cacheFile = File(activity.cacheDir, name)
                    FileOutputStream(cacheFile).use { it.write(pdfBytes) }
                    
                    val contentUri = androidx.core.content.FileProvider.getUriForFile(
                        activity,
                        "${activity.packageName}.fileprovider",
                        cacheFile
                    )
                    
                    val intent = Intent(Intent.ACTION_VIEW).apply {
                        setDataAndType(contentUri, "application/pdf")
                        clipData = android.content.ClipData.newRawUri("PDF", contentUri)
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    
                    val chooser = Intent.createChooser(intent, "Open PDF with...")
                    activity.startActivity(chooser)
                } catch (e: Exception) {
                    e.printStackTrace()
                    Toast.makeText(activity, "Open PDF: ${e.message}", Toast.LENGTH_SHORT).show()
                }
            }
        }

                @JavascriptInterface
        fun sharePdfWhatsApp(base64Data: String?, fileName: String?, mobile: String?, caption: String?) {
            activity.runOnUiThread {
                try {
                    if (base64Data == null) return@runOnUiThread
                    val cleanBase64 = if (base64Data.contains(",")) base64Data.split(",")[1] else base64Data
                    val pdfBytes = Base64.decode(cleanBase64, Base64.DEFAULT)
                    val name = fileName ?: "AmritMilk_Doc_${System.currentTimeMillis()}.pdf"
                    
                    val cacheDir = File(activity.cacheDir, "shared_docs").apply { if (!exists()) mkdirs() }
                    val cacheFile = File(cacheDir, name)
                    FileOutputStream(cacheFile).use { it.write(pdfBytes) }
                    
                    val contentUri = androidx.core.content.FileProvider.getUriForFile(
                        activity,
                        "${activity.packageName}.fileprovider",
                        cacheFile
                    )
                    
                    val sendIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "application/pdf"
                        putExtra(Intent.EXTRA_STREAM, contentUri)
                        clipData = android.content.ClipData.newRawUri("PDF", contentUri)
                        if (!caption.isNullOrEmpty()) {
                            putExtra(Intent.EXTRA_TEXT, caption)
                        }
                        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }

                    // Grant URI read permission to all potential share targets
                    try { activity.grantUriPermission("com.whatsapp", contentUri, Intent.FLAG_GRANT_READ_URI_PERMISSION) } catch (e: Exception) {}
                    try { activity.grantUriPermission("com.whatsapp.w4b", contentUri, Intent.FLAG_GRANT_READ_URI_PERMISSION) } catch (e: Exception) {}

                    val resInfoList = activity.packageManager.queryIntentActivities(sendIntent, 0)
                    for (resolveInfo in resInfoList) {
                        val packageName = resolveInfo.activityInfo.packageName
                        activity.grantUriPermission(packageName, contentUri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }

                    val chooser = Intent.createChooser(sendIntent, "Share PDF Document")
                    chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    activity.startActivity(chooser)
                } catch (e: Exception) {
                    e.printStackTrace()
                    Toast.makeText(activity, "Share PDF Error: ${e.message}", Toast.LENGTH_SHORT).show()
                }
            }
        }

        @JavascriptInterface
        fun sharePdf(base64Data: String?, fileName: String?, caption: String?) {
            sharePdfWhatsApp(base64Data, fileName, null, caption)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = true
            settings.allowContentAccess = true
            settings.allowFileAccessFromFileURLs = true
            settings.allowUniversalAccessFromFileURLs = true
            settings.databaseEnabled = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.setSupportZoom(false)
            settings.builtInZoomControls = false
            settings.displayZoomControls = false
            settings.textZoom = 100
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
            setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null)
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false

            addJavascriptInterface(WebAppInterface(this@MainActivity, this), "AndroidPrint")

            setDownloadListener { url, _, _, _, _ ->
                try {
                    if (url != null && !url.startsWith("blob:") && !url.startsWith("data:")) {
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(intent)
                    }
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                    val url = request?.url?.toString() ?: return false
                    if (url.startsWith("file:///android_asset/") || url.startsWith("data:") || url.startsWith("blob:")) {
                        return false
                    }
                    if (url.startsWith("tel:") || url.startsWith("mailto:") || url.startsWith("whatsapp:") ||
                        url.startsWith("https://api.whatsapp.com") || url.startsWith("https://wa.me")) {
                        try {
                            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                            startActivity(intent)
                        } catch (e: Exception) {
                            e.printStackTrace()
                        }
                        return true
                    }
                    return false
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onJsAlert(view: WebView?, url: String?, message: String?, result: JsResult?): Boolean {
                    try {
                        android.app.AlertDialog.Builder(this@MainActivity)
                            .setTitle("Amrit")
                            .setMessage(message ?: "")
                            .setPositiveButton(android.R.string.ok) { _, _ -> result?.confirm() }
                            .setOnCancelListener { result?.cancel() }
                            .setCancelable(true)
                            .create()
                            .show()
                        return true
                    } catch (e: Exception) {
                        result?.cancel()
                        return true
                    }
                }

                override fun onJsConfirm(view: WebView?, url: String?, message: String?, result: JsResult?): Boolean {
                    try {
                        android.app.AlertDialog.Builder(this@MainActivity)
                            .setTitle("Amrit")
                            .setMessage(message ?: "")
                            .setPositiveButton(android.R.string.ok) { _, _ -> result?.confirm() }
                            .setNegativeButton(android.R.string.cancel) { _, _ -> result?.cancel() }
                            .setOnCancelListener { result?.cancel() }
                            .setCancelable(true)
                            .create()
                            .show()
                        return true
                    } catch (e: Exception) {
                        result?.cancel()
                        return true
                    }
                }
            }

            loadUrl("file:///android_asset/index.html")
        }

        setContentView(webView)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript("if (window.app && typeof window.app.handleAndroidBack === 'function') { window.app.handleAndroidBack(); } else { 'unhandled'; }") { result ->
                    val cleanResult = result?.replace("\"", "")?.trim()
                    if (cleanResult != "handled") {
                        if (webView.canGoBack()) {
                            webView.goBack()
                        } else {
                            isEnabled = false
                            onBackPressedDispatcher.onBackPressed()
                        }
                    }
                }
            }
        })
    }
}


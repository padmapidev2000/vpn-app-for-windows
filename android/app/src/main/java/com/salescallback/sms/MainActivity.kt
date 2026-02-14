package com.salescallback.sms

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.widget.Button
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    companion object {
        private const val PERMISSION_REQUEST_CODE = 100
        private val REQUIRED_PERMISSIONS = mutableListOf(
            Manifest.permission.READ_PHONE_STATE,
            Manifest.permission.READ_CALL_LOG,
            Manifest.permission.SEND_SMS,
            Manifest.permission.READ_CONTACTS
        ).apply {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                add(Manifest.permission.POST_NOTIFICATIONS)
            }
        }.toTypedArray()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        checkAndRequestPermissions()
        setupUi()
        handleIncomingIntent(intent)
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        intent?.let { handleIncomingIntent(it) }
    }

    private fun handleIncomingIntent(intent: Intent) {
        val action = intent.getStringExtra("action")
        if (action == "send_sms") {
            val phoneNumber = intent.getStringExtra("phone_number") ?: return
            val callDuration = intent.getLongExtra("call_duration", 0)
            val callType = intent.getStringExtra("call_type") ?: "incoming"

            showSendSmsDialog(phoneNumber, callDuration, callType)
        }
    }

    private fun setupUi() {
        val prefs = getSharedPreferences("sms_settings", Context.MODE_PRIVATE)

        val statusText = findViewById<TextView>(R.id.statusText)
        val autoSendSwitch = findViewById<Switch>(R.id.autoSendSwitch)
        val aiEnabledSwitch = findViewById<Switch>(R.id.aiEnabledSwitch)
        val templatesButton = findViewById<Button>(R.id.templatesButton)
        val settingsButton = findViewById<Button>(R.id.settingsButton)

        autoSendSwitch.isChecked = prefs.getBoolean("auto_send_enabled", false)
        aiEnabledSwitch.isChecked = prefs.getBoolean("ai_enabled", false)

        autoSendSwitch.setOnCheckedChangeListener { _, isChecked ->
            prefs.edit().putBoolean("auto_send_enabled", isChecked).apply()
            updateStatus(statusText)
        }

        aiEnabledSwitch.setOnCheckedChangeListener { _, isChecked ->
            prefs.edit().putBoolean("ai_enabled", isChecked).apply()
        }

        templatesButton.setOnClickListener {
            startActivity(Intent(this, TemplateActivity::class.java))
        }

        settingsButton.setOnClickListener {
            startActivity(Intent(this, SettingsActivity::class.java))
        }

        updateStatus(statusText)
    }

    private fun updateStatus(statusText: TextView) {
        val prefs = getSharedPreferences("sms_settings", Context.MODE_PRIVATE)
        val autoSend = prefs.getBoolean("auto_send_enabled", false)
        val aiEnabled = prefs.getBoolean("ai_enabled", false)

        val mode = if (autoSend) "AUTO" else "MANUAL"
        val ai = if (aiEnabled) "AI ON" else "AI OFF"
        statusText.text = "Status: $mode | $ai | Listening for calls..."
    }

    private fun showSendSmsDialog(phoneNumber: String, callDuration: Long, callType: String) {
        val prefs = getSharedPreferences("sms_settings", Context.MODE_PRIVATE)
        val templateId = prefs.getString("default_template_id", "tpl-001") ?: "tpl-001"

        val serviceIntent = Intent(this, SmsService::class.java).apply {
            putExtra("phone_number", phoneNumber)
            putExtra("call_duration", callDuration)
            putExtra("call_type", callType)
            putExtra("delay_seconds", 0)
        }
        startService(serviceIntent)
        Toast.makeText(this, "Sending SMS to $phoneNumber using template $templateId", Toast.LENGTH_SHORT).show()
    }

    private fun checkAndRequestPermissions() {
        val missingPermissions = REQUIRED_PERMISSIONS.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }

        if (missingPermissions.isNotEmpty()) {
            ActivityCompat.requestPermissions(
                this,
                missingPermissions.toTypedArray(),
                PERMISSION_REQUEST_CODE
            )
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == PERMISSION_REQUEST_CODE) {
            val denied = permissions.zip(grantResults.toTypedArray())
                .filter { it.second != PackageManager.PERMISSION_GRANTED }
                .map { it.first }

            if (denied.isNotEmpty()) {
                Toast.makeText(
                    this,
                    "Some permissions were denied. The app may not function properly.",
                    Toast.LENGTH_LONG
                ).show()
            }
        }
    }
}

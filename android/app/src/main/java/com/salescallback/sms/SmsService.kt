package com.salescallback.sms

import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.telephony.SmsManager
import android.util.Log

class SmsService : Service() {

    companion object {
        private const val TAG = "SmsService"
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val phoneNumber = intent?.getStringExtra("phone_number") ?: ""
        val callDuration = intent?.getLongExtra("call_duration", 0) ?: 0
        val callType = intent?.getStringExtra("call_type") ?: "incoming"
        val delaySeconds = intent?.getIntExtra("delay_seconds", 15) ?: 15

        if (phoneNumber.isEmpty()) {
            stopSelf()
            return START_NOT_STICKY
        }

        Handler(Looper.getMainLooper()).postDelayed({
            processSms(phoneNumber, callDuration, callType)
            stopSelf()
        }, delaySeconds * 1000L)

        return START_NOT_STICKY
    }

    private fun processSms(phoneNumber: String, callDuration: Long, callType: String) {
        val prefs = getSharedPreferences("sms_settings", Context.MODE_PRIVATE)
        val aiEnabled = prefs.getBoolean("ai_enabled", false)
        val templateId = prefs.getString("default_template_id", "tpl-001") ?: "tpl-001"
        val serverUrl = prefs.getString("server_url", "") ?: ""

        if (aiEnabled && serverUrl.isNotEmpty()) {
            requestAiGeneratedSms(serverUrl, templateId, phoneNumber, callDuration, callType)
        } else {
            val smsContent = getTemplateContent(templateId, phoneNumber, callDuration)
            sendSmsViaSim(phoneNumber, smsContent)
        }
    }

    private fun requestAiGeneratedSms(
        serverUrl: String,
        templateId: String,
        phoneNumber: String,
        callDuration: Long,
        callType: String
    ) {
        Thread {
            try {
                val url = java.net.URL("$serverUrl/api/ai/generate")
                val connection = url.openConnection() as java.net.HttpURLConnection
                connection.requestMethod = "POST"
                connection.setRequestProperty("Content-Type", "application/json")
                connection.doOutput = true

                val contactName = getContactName(phoneNumber)

                val jsonBody = """
                    {
                        "templateId": "$templateId",
                        "phoneNumber": "$phoneNumber",
                        "contactName": "$contactName",
                        "callDuration": $callDuration,
                        "callType": "$callType"
                    }
                """.trimIndent()

                connection.outputStream.write(jsonBody.toByteArray())

                if (connection.responseCode == 200) {
                    val response = connection.inputStream.bufferedReader().readText()
                    val messageStart = response.indexOf("\"generatedMessage\":\"") + 20
                    val messageEnd = response.indexOf("\"", messageStart)
                    if (messageStart > 20 && messageEnd > messageStart) {
                        val generatedMessage = response.substring(messageStart, messageEnd)
                        sendSmsViaSim(phoneNumber, generatedMessage)
                    } else {
                        val fallback = getTemplateContent(templateId, phoneNumber, callDuration)
                        sendSmsViaSim(phoneNumber, fallback)
                    }
                } else {
                    Log.e(TAG, "AI generation failed: ${connection.responseCode}")
                    val fallback = getTemplateContent(templateId, phoneNumber, callDuration)
                    sendSmsViaSim(phoneNumber, fallback)
                }

                connection.disconnect()

                reportToServer(serverUrl, phoneNumber, templateId, "sent")
            } catch (e: Exception) {
                Log.e(TAG, "AI request failed: ${e.message}")
                val fallback = getTemplateContent(templateId, phoneNumber, callDuration)
                sendSmsViaSim(phoneNumber, fallback)
            }
        }.start()
    }

    private fun sendSmsViaSim(phoneNumber: String, message: String) {
        try {
            val smsManager = SmsManager.getDefault()
            val parts = smsManager.divideMessage(message)

            if (parts.size == 1) {
                smsManager.sendTextMessage(phoneNumber, null, message, null, null)
            } else {
                smsManager.sendMultipartTextMessage(phoneNumber, null, parts, null, null)
            }

            Log.d(TAG, "SMS sent to $phoneNumber: $message")

            val notificationHelper = NotificationHelper(this)
            notificationHelper.showSmsSentNotification(phoneNumber, message)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to send SMS to $phoneNumber: ${e.message}")

            val notificationHelper = NotificationHelper(this)
            notificationHelper.showSmsFailedNotification(phoneNumber, e.message ?: "Unknown error")
        }
    }

    private fun getTemplateContent(
        templateId: String,
        phoneNumber: String,
        callDuration: Long
    ): String {
        val prefs = getSharedPreferences("sms_settings", Context.MODE_PRIVATE)
        val senderName = prefs.getString("sender_name", "Sales Team") ?: "Sales Team"
        val contactName = getContactName(phoneNumber)

        val templates = mapOf(
            "tpl-001" to "Hi $contactName, thank you for speaking with me just now. I'd be happy to provide more details. Feel free to reach out anytime! - $senderName",
            "tpl-002" to "Hi $contactName, thanks for your interest! I'll send over the product details shortly. Let me know if you have questions. - $senderName",
            "tpl-003" to "Hi $contactName, I'll send a meeting confirmation shortly. Looking forward to connecting! - $senderName",
            "tpl-004" to "Hi $contactName, thank you for your time today! It was great connecting. I'll follow up soon. Best, $senderName",
            "tpl-005" to "Hi $contactName, as discussed, we have a special offer for you. I'll send details shortly! - $senderName"
        )

        return templates[templateId]
            ?: "Hi $contactName, thank you for our ${callDuration}s call. Feel free to reach out anytime! - $senderName"
    }

    private fun getContactName(phoneNumber: String): String {
        try {
            val uri = android.net.Uri.withAppendedPath(
                android.provider.ContactsContract.PhoneLookup.CONTENT_FILTER_URI,
                android.net.Uri.encode(phoneNumber)
            )
            val cursor = contentResolver.query(
                uri,
                arrayOf(android.provider.ContactsContract.PhoneLookup.DISPLAY_NAME),
                null,
                null,
                null
            )
            cursor?.use {
                if (it.moveToFirst()) {
                    return it.getString(0)
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to get contact name: ${e.message}")
        }
        return "there"
    }

    private fun reportToServer(
        serverUrl: String,
        phoneNumber: String,
        templateId: String,
        status: String
    ) {
        try {
            val url = java.net.URL("$serverUrl/api/sms/callback")
            val connection = url.openConnection() as java.net.HttpURLConnection
            connection.requestMethod = "POST"
            connection.setRequestProperty("Content-Type", "application/json")
            connection.doOutput = true

            val jsonBody = """
                {
                    "phoneNumber": "$phoneNumber",
                    "templateId": "$templateId",
                    "status": "$status"
                }
            """.trimIndent()

            connection.outputStream.write(jsonBody.toByteArray())
            connection.responseCode
            connection.disconnect()
        } catch (e: Exception) {
            Log.e(TAG, "Failed to report to server: ${e.message}")
        }
    }
}

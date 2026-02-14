package com.salescallback.sms

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat

class NotificationHelper(private val context: Context) {

    companion object {
        const val CHANNEL_SMS = "sms_notifications"
        const val CHANNEL_CALL = "call_notifications"
        private var notificationId = 1000
    }

    init {
        createNotificationChannels()
    }

    private fun createNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val smsChannel = NotificationChannel(
                CHANNEL_SMS,
                "SMS Notifications",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Notifications for sent and failed SMS messages"
            }

            val callChannel = NotificationChannel(
                CHANNEL_CALL,
                "Call Notifications",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "Notifications for incoming calls requiring manual SMS send"
            }

            val manager = context.getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(smsChannel)
            manager.createNotificationChannel(callChannel)
        }
    }

    fun showManualSendNotification(phoneNumber: String, callDuration: Long, callType: String) {
        val sendIntent = Intent(context, MainActivity::class.java).apply {
            putExtra("action", "send_sms")
            putExtra("phone_number", phoneNumber)
            putExtra("call_duration", callDuration)
            putExtra("call_type", callType)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            notificationId,
            sendIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_CALL)
            .setSmallIcon(android.R.drawable.ic_dialog_email)
            .setContentTitle("Send Follow-Up SMS?")
            .setContentText("Call ended with $phoneNumber (${callDuration}s, $callType)")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .addAction(
                android.R.drawable.ic_menu_send,
                "Send SMS",
                pendingIntent
            )
            .build()

        val manager = context.getSystemService(NotificationManager::class.java)
        manager.notify(notificationId++, notification)
    }

    fun showSmsSentNotification(phoneNumber: String, message: String) {
        val notification = NotificationCompat.Builder(context, CHANNEL_SMS)
            .setSmallIcon(android.R.drawable.ic_dialog_email)
            .setContentTitle("SMS Sent")
            .setContentText("To: $phoneNumber")
            .setStyle(NotificationCompat.BigTextStyle().bigText(message))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .build()

        val manager = context.getSystemService(NotificationManager::class.java)
        manager.notify(notificationId++, notification)
    }

    fun showSmsFailedNotification(phoneNumber: String, error: String) {
        val notification = NotificationCompat.Builder(context, CHANNEL_SMS)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle("SMS Failed")
            .setContentText("Failed to send to $phoneNumber: $error")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .build()

        val manager = context.getSystemService(NotificationManager::class.java)
        manager.notify(notificationId++, notification)
    }
}

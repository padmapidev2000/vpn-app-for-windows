package com.salescallback.sms

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.telephony.TelephonyManager
import android.util.Log

class CallReceiver : BroadcastReceiver() {

    companion object {
        private const val TAG = "CallReceiver"
        private var lastState = TelephonyManager.CALL_STATE_IDLE
        private var callStartTime: Long = 0
        private var incomingNumber: String? = null
        private var isIncoming = false
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != TelephonyManager.ACTION_PHONE_STATE_CHANGED) return

        val stateStr = intent.getStringExtra(TelephonyManager.EXTRA_STATE) ?: return
        val number = intent.getStringExtra(TelephonyManager.EXTRA_INCOMING_NUMBER)

        val state = when (stateStr) {
            TelephonyManager.EXTRA_STATE_IDLE -> TelephonyManager.CALL_STATE_IDLE
            TelephonyManager.EXTRA_STATE_OFFHOOK -> TelephonyManager.CALL_STATE_OFFHOOK
            TelephonyManager.EXTRA_STATE_RINGING -> TelephonyManager.CALL_STATE_RINGING
            else -> return
        }

        onCallStateChanged(context, state, number)
    }

    private fun onCallStateChanged(context: Context, state: Int, number: String?) {
        if (lastState == state) return

        when (state) {
            TelephonyManager.CALL_STATE_RINGING -> {
                isIncoming = true
                incomingNumber = number
                Log.d(TAG, "Incoming call from: $number")
            }

            TelephonyManager.CALL_STATE_OFFHOOK -> {
                callStartTime = System.currentTimeMillis()
                if (!isIncoming) {
                    incomingNumber = number
                    Log.d(TAG, "Outgoing call to: $number")
                }
            }

            TelephonyManager.CALL_STATE_IDLE -> {
                if (lastState == TelephonyManager.CALL_STATE_OFFHOOK) {
                    val callDuration = (System.currentTimeMillis() - callStartTime) / 1000
                    val phoneNumber = incomingNumber ?: ""
                    val callType = if (isIncoming) "incoming" else "outgoing"

                    Log.d(TAG, "Call ended - Number: $phoneNumber, Duration: ${callDuration}s, Type: $callType")

                    if (phoneNumber.isNotEmpty()) {
                        handleCallEnded(context, phoneNumber, callDuration, callType)
                    }
                }

                isIncoming = false
                incomingNumber = null
                callStartTime = 0
            }
        }

        lastState = state
    }

    private fun handleCallEnded(
        context: Context,
        phoneNumber: String,
        callDuration: Long,
        callType: String
    ) {
        val prefs = context.getSharedPreferences("sms_settings", Context.MODE_PRIVATE)
        val autoSendEnabled = prefs.getBoolean("auto_send_enabled", false)
        val minCallDuration = prefs.getInt("min_call_duration", 10)
        val onlyIncoming = prefs.getBoolean("only_incoming", false)

        if (onlyIncoming && callType != "incoming") {
            Log.d(TAG, "Skipping: outgoing call and only_incoming is enabled")
            return
        }

        if (callDuration < minCallDuration) {
            Log.d(TAG, "Skipping: call duration ($callDuration) < minimum ($minCallDuration)")
            return
        }

        val workingHoursOnly = prefs.getBoolean("working_hours_only", true)
        if (workingHoursOnly && !isWithinWorkingHours(prefs)) {
            Log.d(TAG, "Skipping: outside working hours")
            return
        }

        if (autoSendEnabled) {
            val delaySeconds = prefs.getInt("delay_after_call", 15)
            val serviceIntent = Intent(context, SmsService::class.java).apply {
                putExtra("phone_number", phoneNumber)
                putExtra("call_duration", callDuration)
                putExtra("call_type", callType)
                putExtra("delay_seconds", delaySeconds)
            }
            context.startService(serviceIntent)
        } else {
            val notificationHelper = NotificationHelper(context)
            notificationHelper.showManualSendNotification(phoneNumber, callDuration, callType)
        }
    }

    private fun isWithinWorkingHours(prefs: android.content.SharedPreferences): Boolean {
        val startHour = prefs.getString("working_hours_start", "09:00")
            ?.split(":")?.getOrNull(0)?.toIntOrNull() ?: 9
        val endHour = prefs.getString("working_hours_end", "18:00")
            ?.split(":")?.getOrNull(0)?.toIntOrNull() ?: 18

        val currentHour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
        return currentHour in startHour until endHour
    }
}

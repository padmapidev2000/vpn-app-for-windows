package com.salescallback.sms

import android.content.Context
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.Switch
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

class SettingsActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings)

        val prefs = getSharedPreferences("sms_settings", Context.MODE_PRIVATE)

        val serverUrlInput = findViewById<EditText>(R.id.serverUrlInput)
        val senderNameInput = findViewById<EditText>(R.id.senderNameInput)
        val delayInput = findViewById<EditText>(R.id.delayInput)
        val minDurationInput = findViewById<EditText>(R.id.minDurationInput)
        val onlyIncomingSwitch = findViewById<Switch>(R.id.onlyIncomingSwitch)
        val workingHoursSwitch = findViewById<Switch>(R.id.workingHoursSwitch)
        val startHourInput = findViewById<EditText>(R.id.startHourInput)
        val endHourInput = findViewById<EditText>(R.id.endHourInput)
        val saveButton = findViewById<Button>(R.id.saveButton)

        serverUrlInput.setText(prefs.getString("server_url", "http://your-server:8000"))
        senderNameInput.setText(prefs.getString("sender_name", "Sales Team"))
        delayInput.setText(prefs.getInt("delay_after_call", 15).toString())
        minDurationInput.setText(prefs.getInt("min_call_duration", 10).toString())
        onlyIncomingSwitch.isChecked = prefs.getBoolean("only_incoming", false)
        workingHoursSwitch.isChecked = prefs.getBoolean("working_hours_only", true)
        startHourInput.setText(prefs.getString("working_hours_start", "09:00"))
        endHourInput.setText(prefs.getString("working_hours_end", "18:00"))

        saveButton.setOnClickListener {
            prefs.edit().apply {
                putString("server_url", serverUrlInput.text.toString())
                putString("sender_name", senderNameInput.text.toString())
                putInt("delay_after_call", delayInput.text.toString().toIntOrNull() ?: 15)
                putInt("min_call_duration", minDurationInput.text.toString().toIntOrNull() ?: 10)
                putBoolean("only_incoming", onlyIncomingSwitch.isChecked)
                putBoolean("working_hours_only", workingHoursSwitch.isChecked)
                putString("working_hours_start", startHourInput.text.toString())
                putString("working_hours_end", endHourInput.text.toString())
                apply()
            }
            Toast.makeText(this, "Settings saved", Toast.LENGTH_SHORT).show()
            finish()
        }
    }
}

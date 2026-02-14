package com.salescallback.sms

import android.content.Context
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.RadioButton
import android.widget.TextView

class TemplateActivity : AppCompatActivity() {

    data class Template(
        val id: String,
        val name: String,
        val category: String,
        val content: String
    )

    private val templates = listOf(
        Template("tpl-001", "Post-Call Follow Up", "follow_up",
            "Hi {{contactName}}, thank you for speaking with me. I'd be happy to provide more details. Feel free to reach out! - {{senderName}}"),
        Template("tpl-002", "Product Inquiry Response", "product_inquiry",
            "Hi {{contactName}}, thanks for your interest in {{productName}}! Here's the info: {{productLink}}. Questions? - {{senderName}}"),
        Template("tpl-003", "Meeting Confirmation", "meeting_confirmation",
            "Hi {{contactName}}, confirming our meeting on {{meetingDate}} at {{meetingTime}}. Location: {{location}}. See you! - {{senderName}}"),
        Template("tpl-004", "Thank You Note", "thank_you",
            "Hi {{contactName}}, thank you for your time today! I'll follow up with {{nextStep}} soon. Best, {{senderName}}"),
        Template("tpl-005", "Special Promotion", "promotion",
            "Hi {{contactName}}, special offer: {{offerDetails}}. Valid until {{expiryDate}}. Don't miss out! - {{senderName}}")
    )

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_template)

        val prefs = getSharedPreferences("sms_settings", Context.MODE_PRIVATE)
        val currentTemplateId = prefs.getString("default_template_id", "tpl-001") ?: "tpl-001"

        val recyclerView = findViewById<RecyclerView>(R.id.templateRecyclerView)
        recyclerView.layoutManager = LinearLayoutManager(this)
        recyclerView.adapter = TemplateAdapter(templates, currentTemplateId) { selectedId ->
            prefs.edit().putString("default_template_id", selectedId).apply()
            Toast.makeText(this, "Template selected", Toast.LENGTH_SHORT).show()
        }
    }

    class TemplateAdapter(
        private val templates: List<Template>,
        private var selectedId: String,
        private val onSelect: (String) -> Unit
    ) : RecyclerView.Adapter<TemplateAdapter.ViewHolder>() {

        class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
            val radioButton: RadioButton = view.findViewById(R.id.templateRadio)
            val nameText: TextView = view.findViewById(R.id.templateName)
            val categoryText: TextView = view.findViewById(R.id.templateCategory)
            val contentText: TextView = view.findViewById(R.id.templateContent)
        }

        override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
            val view = LayoutInflater.from(parent.context)
                .inflate(R.layout.item_template, parent, false)
            return ViewHolder(view)
        }

        override fun onBindViewHolder(holder: ViewHolder, position: Int) {
            val template = templates[position]
            holder.nameText.text = template.name
            holder.categoryText.text = template.category.replace("_", " ")
            holder.contentText.text = template.content
            holder.radioButton.isChecked = template.id == selectedId

            val clickListener = View.OnClickListener {
                val previousSelected = selectedId
                selectedId = template.id
                onSelect(template.id)
                val prevIndex = templates.indexOfFirst { it.id == previousSelected }
                if (prevIndex >= 0) notifyItemChanged(prevIndex)
                notifyItemChanged(position)
            }

            holder.itemView.setOnClickListener(clickListener)
            holder.radioButton.setOnClickListener(clickListener)
        }

        override fun getItemCount() = templates.size
    }
}

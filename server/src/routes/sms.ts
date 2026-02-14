import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";

interface SmsRecord {
  id: string;
  phoneNumber: string;
  contactName: string;
  templateId: string;
  templateName: string;
  content: string;
  status: "pending" | "sent" | "failed";
  callDuration: number;
  callType: string;
  createdAt: string;
  sentAt: string;
}

const smsRecords: SmsRecord[] = [];

export const smsRoutes = Router();

smsRoutes.get("/", (_req: Request, res: Response) => {
  res.json({ records: smsRecords });
});

smsRoutes.post("/send", (req: Request, res: Response) => {
  const {
    phoneNumber,
    contactName,
    templateId,
    templateName,
    content,
    callDuration,
    callType,
  } = req.body;

  if (!phoneNumber || !content) {
    res
      .status(400)
      .json({ error: "phoneNumber and content are required" });
    return;
  }

  const record: SmsRecord = {
    id: `sms-${uuidv4().slice(0, 8)}`,
    phoneNumber,
    contactName: contactName || "Unknown",
    templateId: templateId || "",
    templateName: templateName || "",
    content,
    status: "pending",
    callDuration: callDuration || 0,
    callType: callType || "incoming",
    createdAt: new Date().toISOString(),
    sentAt: "",
  };

  smsRecords.push(record);

  setTimeout(() => {
    record.status = "sent";
    record.sentAt = new Date().toISOString();
  }, 1000);

  res.status(201).json({
    record,
    message:
      "SMS queued for sending. The Android app will send via SIM card.",
  });
});

smsRoutes.post("/callback", (req: Request, res: Response) => {
  const { smsId, status, error } = req.body;

  const record = smsRecords.find((r) => r.id === smsId);
  if (!record) {
    res.status(404).json({ error: "SMS record not found" });
    return;
  }

  record.status = status || "sent";
  if (status === "sent") {
    record.sentAt = new Date().toISOString();
  }

  res.json({
    record,
    ...(error && { error }),
  });
});

smsRoutes.get("/stats", (_req: Request, res: Response) => {
  const total = smsRecords.length;
  const sent = smsRecords.filter((r) => r.status === "sent").length;
  const pending = smsRecords.filter((r) => r.status === "pending").length;
  const failed = smsRecords.filter((r) => r.status === "failed").length;

  res.json({ total, sent, pending, failed });
});

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { sampleCallLogs } from "@/lib/sample-data";
import type { CallLogEntry } from "@/lib/types";

function formatDuration(seconds: number): string {
  if (seconds === 0) return "N/A";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

function formatTimestamp(ts: string): string {
  if (!ts) return "N/A";
  return new Date(ts).toLocaleString();
}

export function CallLog() {
  const [logs] = useState<CallLogEntry[]>(sampleCallLogs);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLog, setSelectedLog] = useState<CallLogEntry | null>(null);

  const filteredLogs = logs.filter(
    (log) =>
      log.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.phoneNumber.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Call Log</h2>
          <p className="text-zinc-500">
            History of calls and SMS messages sent
          </p>
        </div>
        <Input
          placeholder="Search by name or number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Calls</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Contact</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Call Time</TableHead>
                <TableHead>SMS Status</TableHead>
                <TableHead>Template</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">
                    {log.contactName}
                  </TableCell>
                  <TableCell>{log.phoneNumber}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.callType === "incoming"
                          ? "default"
                          : log.callType === "outgoing"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {log.callType}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDuration(log.callDuration)}</TableCell>
                  <TableCell className="text-sm">
                    {formatTimestamp(log.callTimestamp)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.status === "sent"
                          ? "default"
                          : log.status === "pending"
                            ? "secondary"
                            : log.status === "failed"
                              ? "destructive"
                              : "outline"
                      }
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {log.smsTemplate || "N/A"}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedLog(log)}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog
        open={selectedLog !== null}
        onOpenChange={() => setSelectedLog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Call Details</DialogTitle>
            <DialogDescription>
              {selectedLog?.contactName} - {selectedLog?.phoneNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-zinc-500">
                    Call Type
                  </p>
                  <p className="text-sm">{selectedLog.callType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-500">Duration</p>
                  <p className="text-sm">
                    {formatDuration(selectedLog.callDuration)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-500">
                    Call Time
                  </p>
                  <p className="text-sm">
                    {formatTimestamp(selectedLog.callTimestamp)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-500">
                    SMS Status
                  </p>
                  <Badge
                    variant={
                      selectedLog.status === "sent"
                        ? "default"
                        : selectedLog.status === "pending"
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {selectedLog.status}
                  </Badge>
                </div>
              </div>
              {selectedLog.smsContent && (
                <div>
                  <p className="text-sm font-medium text-zinc-500 mb-1">
                    SMS Content
                  </p>
                  <div className="rounded-md bg-zinc-50 p-3 text-sm">
                    {selectedLog.smsContent}
                  </div>
                </div>
              )}
              {selectedLog.smsTemplate && (
                <div>
                  <p className="text-sm font-medium text-zinc-500">
                    Template Used
                  </p>
                  <p className="text-sm">{selectedLog.smsTemplate}</p>
                </div>
              )}
              {selectedLog.smsTimestamp && (
                <div>
                  <p className="text-sm font-medium text-zinc-500">
                    SMS Sent At
                  </p>
                  <p className="text-sm">
                    {formatTimestamp(selectedLog.smsTimestamp)}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

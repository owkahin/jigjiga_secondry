"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { approvePayment, rejectPayment } from "@/app/fee-actions";
import { StatusChip } from "@/components/edu/status-chip";
import { Calendar, Check, X, FileImage, ExternalLink, Eye } from "lucide-react";

type PaymentWithStudent = {
  id: string;
  studentId: string;
  label: string;
  amount: number;
  paymentMethod: string;
  transactionId: string | null;
  receiptUrl: string | null;
  status: string;
  rejectionNote: string | null;
  paidAt: Date;
  student: {
    studentId: string;
    user: {
      name: string;
      email: string;
    };
  };
};

export function PaymentReviewList({ payments }: { payments: PaymentWithStudent[] }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"PENDING" | "HISTORY">("PENDING");
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionNote, setRejectionNote] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  // Filter based on tab
  const filteredPayments = payments.filter((p) => {
    if (activeTab === "PENDING") return p.status === "PENDING";
    return p.status !== "PENDING";
  });

  async function handleApprove(id: string) {
    if (!confirm("Are you sure you want to approve this payment?")) return;
    setLoadingId(id);
    try {
      const res = await approvePayment(id);
      if (res.ok) {
        router.refresh();
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to approve payment");
    } finally {
      setLoadingId(null);
    }
  }

  async function handleReject(id: string) {
    if (!rejectionNote.trim()) {
      alert("Please provide a reason for rejection.");
      return;
    }
    setLoadingId(id);
    try {
      const res = await rejectPayment(id, rejectionNote);
      if (res.ok) {
        setRejectingId(null);
        setRejectionNote("");
        router.refresh();
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to reject payment");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Navigation tabs */}
      <div className="flex gap-2 rounded-xl bg-slate-100 p-1.5 max-w-sm">
        <button
          onClick={() => setActiveTab("PENDING")}
          className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-all ${
            activeTab === "PENDING"
              ? "bg-white text-slate-800 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Pending Verification
        </button>
        <button
          onClick={() => setActiveTab("HISTORY")}
          className={`flex-1 rounded-lg py-2.5 text-xs font-bold transition-all ${
            activeTab === "HISTORY"
              ? "bg-white text-slate-800 shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Review History
        </button>
      </div>

      {/* Payment items list */}
      {filteredPayments.length === 0 ? (
        <div className="edu-card p-8 text-center text-sm text-slate-400">
          No records found.
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredPayments.map((p) => {
            const isProcessing = loadingId === p.id;
            return (
              <div
                key={p.id}
                className="edu-card p-5 bg-white border border-slate-100 flex flex-col justify-between gap-4"
              >
                {/* Details layout */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Student Details & Date */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-edu-blue-light text-edu-navy flex items-center justify-center font-bold">
                        {p.student.user.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800">{p.student.user.name}</h3>
                        <p className="text-xs text-slate-400">
                          {p.student.studentId} • {p.student.user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(p.paidAt).toLocaleDateString()}
                      </span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">{p.label}</span>
                    </div>

                    {p.rejectionNote && (
                      <div className="rounded-lg bg-rose-50 border border-rose-100 p-2 text-xs text-rose-700 font-medium">
                        Rejection reason: {p.rejectionNote}
                      </div>
                    )}
                  </div>

                  {/* Payment Info & Status */}
                  <div className="text-left md:text-right shrink-0">
                    <p className="text-2xl font-extrabold text-slate-900">{p.amount.toLocaleString()} ETB</p>
                    <div className="flex flex-wrap gap-2 mt-1.5 md:justify-end">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 uppercase">
                        {p.paymentMethod}
                      </span>
                      <StatusChip status={p.status} />
                    </div>

                    {p.transactionId && (
                      <p className="text-xs text-slate-400 mt-2">
                        TXID: <span className="font-mono font-bold text-slate-700">{p.transactionId}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Receipt display & actions */}
                <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    {p.receiptUrl ? (
                      <button
                        onClick={() => setSelectedReceipt(p.receiptUrl)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-edu-navy hover:underline"
                      >
                        <FileImage className="h-4 w-4" /> View Uploaded Receipt
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium italic">
                        No digital receipt uploaded (Cash/Admin Confirmed)
                      </span>
                    )}
                  </div>

                  {/* Pending review controls */}
                  {p.status === "PENDING" && (
                    <div className="flex items-center gap-2">
                      {rejectingId === p.id ? (
                        <div className="flex items-center gap-2 w-full max-w-md">
                          <input
                            type="text"
                            placeholder="Reason for rejection..."
                            value={rejectionNote}
                            onChange={(e) => setRejectionNote(e.target.value)}
                            className="text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-1 focus:ring-edu-navy"
                          />
                          <button
                            onClick={() => handleReject(p.id)}
                            disabled={isProcessing}
                            className="bg-rose-600 text-white p-2 rounded-xl hover:bg-rose-700"
                            title="Confirm Rejection"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              setRejectingId(null);
                              setRejectionNote("");
                            }}
                            className="bg-slate-200 text-slate-600 p-2 rounded-xl hover:bg-slate-300"
                            title="Cancel"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => setRejectingId(p.id)}
                            disabled={isProcessing}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </button>
                          <button
                            onClick={() => handleApprove(p.id)}
                            disabled={isProcessing}
                            className="inline-flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition-colors"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt image Viewer Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-[999] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-4 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 rounded-full p-1 text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="font-bold text-slate-800 flex items-center gap-1.5">
              <Eye className="h-5 w-5 text-edu-navy" /> Receipt Preview
            </h3>
            <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center max-h-[70vh]">
              <img
                src={selectedReceipt}
                alt="Receipt upload preview"
                className="max-w-full max-h-[60vh] object-contain"
              />
            </div>
            <div className="flex justify-end pt-2">
              <a
                href={selectedReceipt}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-edu-navy hover:underline"
              >
                <ExternalLink className="h-4 w-4" /> Open image in new tab
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

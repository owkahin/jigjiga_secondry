"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitPayment } from "@/app/fee-actions";
import { Landmark, Smartphone, Banknote, Upload, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

type PaymentFormProps = {
  studentId: string;
  targetType: "FEE" | "FINE";
  targetId: string;
  title: string;
  amount: number;
};

const methods = [
  { id: "TELEBIRR", name: "Telebirr", icon: Smartphone, color: "bg-sky-500 text-white border-sky-500", desc: "Mobile Wallet" },
  { id: "EBIRR", name: "E-Birr", icon: Smartphone, color: "bg-violet-500 text-white border-violet-500", desc: "Mobile Wallet" },
  { id: "BANK", name: "Bank Account", icon: Landmark, color: "bg-blue-600 text-white border-blue-600", desc: "Direct Bank Transfer" },
  { id: "CASH", name: "Cash Payment", icon: Banknote, color: "bg-slate-700 text-white border-slate-700", desc: "Receipt Upload/Admin Log" },
];

export function PaymentForm({ studentId, targetType, targetId, title, amount }: PaymentFormProps) {
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<string>("TELEBIRR");
  const [transactionId, setTransactionId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // File Upload Handler
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload-receipt", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "File upload failed");
      }

      setReceiptUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload receipt");
    } finally {
      setUploading(false);
    }
  }

  // Form Submit Handler
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    // Client-side validations
    if (selectedMethod !== "CASH") {
      if (!transactionId.trim() && !receiptUrl) {
        setError("Please enter a Transaction ID or upload a receipt image.");
        setSubmitting(false);
        return;
      }
    }

    try {
      const result = await submitPayment({
        studentId,
        amount,
        paymentMethod: selectedMethod,
        transactionId: selectedMethod !== "CASH" ? transactionId : undefined,
        receiptUrl: selectedMethod !== "CASH" ? receiptUrl : undefined,
        targetType,
        targetId,
      });

      if (result.ok) {
        router.push("/fees");
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit payment");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-10">
      {/* Target Item summary card */}
      <div className="edu-card p-5 bg-white border border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 tracking-wider">
            {targetType === "FEE" ? "Tuition Fee" : "Fine Penalty"}
          </span>
          <h2 className="text-xl font-bold text-slate-800 mt-2">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">Please review details before completing payment</p>
        </div>
        <div className="text-left md:text-right shrink-0">
          <p className="text-xs text-slate-400">Amount Due</p>
          <p className="text-3xl font-extrabold text-edu-navy">{amount.toLocaleString()} ETB</p>
        </div>
      </div>

      {/* Payment methods section */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-700">Select Payment Method</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {methods.map((method) => {
            const Icon = method.icon;
            const active = selectedMethod === method.id;
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => {
                  setSelectedMethod(method.id);
                  setError(null);
                }}
                className={`edu-card p-4 flex flex-col items-center justify-center text-center cursor-pointer border-2 transition-all duration-300 ${
                  active
                    ? "border-edu-navy bg-edu-blue-light/30 shadow-md translate-y-[-2px]"
                    : "border-slate-150 bg-white hover:border-slate-300"
                }`}
              >
                <div className={`p-2.5 rounded-xl ${active ? method.color : "bg-slate-50 text-slate-600"}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-800 mt-3">{method.name}</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">{method.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Action Zone */}
      <div className="edu-card p-5 bg-white border border-slate-100">
        {selectedMethod === "CASH" ? (
          <div className="space-y-3">
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 border border-slate-100">
              <AlertCircle className="h-5 w-5 text-slate-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-slate-800 text-sm">Cash Payment Instructions</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  To complete a cash payment, please pay the administrator directly at the finance office. You can also upload a scanned copy of your physical receipt using the field below to speed up approval.
                </p>
              </div>
            </div>

            {/* Optional Physical Receipt Upload for Cash */}
            <div className="pt-2">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">
                Physical Receipt Image (Optional)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  id="cash-receipt-input"
                  className="hidden"
                />
                <label
                  htmlFor="cash-receipt-input"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer shadow-sm"
                >
                  <Upload className="h-4 w-4" /> Choose Receipt Image
                </label>
                {uploading && <RefreshCw className="h-4 w-4 text-edu-navy animate-spin" />}
                {receiptUrl && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" /> Uploaded!
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Transaction reference / Reference Number (Transaction ID)
              </label>
              <input
                type="text"
                placeholder="e.g. A123BC45D"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-edu-navy focus:ring-2 focus:ring-edu-navy/20"
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">
                Proof of Payment (Receipt Upload)
              </label>

              {!receiptUrl ? (
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 hover:border-edu-navy/50 transition-colors bg-slate-50/50 flex flex-col items-center justify-center text-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    id="digital-receipt-input"
                    className="hidden"
                  />
                  <label htmlFor="digital-receipt-input" className="cursor-pointer flex flex-col items-center justify-center">
                    <div className="p-3 bg-white shadow-sm rounded-full border border-slate-100 text-slate-400 mb-3">
                      {uploading ? (
                        <RefreshCw className="h-5 w-5 text-edu-navy animate-spin" />
                      ) : (
                        <Upload className="h-5 w-5" />
                      )}
                    </div>
                    <span className="text-sm font-bold text-slate-800">
                      {uploading ? "Uploading receipt..." : "Click to upload payment receipt"}
                    </span>
                    <span className="text-xs text-slate-400 mt-1">JPEG, PNG, WebP up to 5MB</span>
                  </label>
                </div>
              ) : (
                <div className="flex items-center justify-between border border-emerald-100 bg-emerald-50/50 rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500 text-white rounded-xl">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Receipt uploaded successfully</p>
                      <p className="text-xs text-emerald-600 font-medium">Click standard browse to replace the image</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptUrl("")}
                    className="text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl transition-all"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Submission trigger */}
      <button
        type="submit"
        disabled={submitting || uploading}
        className="w-full rounded-2xl bg-edu-navy py-4 text-sm font-bold text-white shadow-md hover:bg-edu-navy-dark transition-all duration-300 disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {submitting ? "Submitting payment..." : "Confirm & Send for Verification"}
      </button>
    </form>
  );
}

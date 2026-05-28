"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { Role } from "@/lib/types";

export async function submitPayment(data: {
  studentId: string;
  amount: number;
  paymentMethod: string;
  transactionId?: string;
  receiptUrl?: string;
  targetType: "FEE" | "FINE";
  targetId: string;
}) {
  await requireSession([Role.STUDENT]);
  
  const { studentId, amount, paymentMethod, transactionId, receiptUrl, targetType, targetId } = data;

  if (paymentMethod !== "CASH" && !transactionId && !receiptUrl) {
    throw new Error("Digital payments require a Transaction ID or Receipt Upload.");
  }

  let label = "";
  if (targetType === "FEE") {
    const feeItem = await prisma.feeItem.findUnique({ where: { id: targetId } });
    if (!feeItem) throw new Error("Fee item not found");
    label = `Fee Payment: ${feeItem.label}`;
  } else {
    const fine = await prisma.fine.findUnique({ where: { id: targetId } });
    if (!fine) throw new Error("Fine not found");
    label = `Fine Payment: ${fine.reason}`;
  }

  // Create the payment as PENDING
  const payment = await prisma.payment.create({
    data: {
      studentId,
      label,
      amount,
      paymentMethod,
      transactionId: transactionId || null,
      receiptUrl: receiptUrl || null,
      status: "PENDING",
    },
  });

  // For a Fine, we can store the pending link or handle it upon approval.
  // We will link it upon approval to maintain the transaction integrity.

  revalidatePath("/fees");
  revalidatePath("/home");
  return { ok: true, paymentId: payment.id };
}

export async function approvePayment(paymentId: string) {
  await requireSession([Role.ADMIN]);

  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
    include: { student: true },
  });

  if (!payment) throw new Error("Payment not found");
  if (payment.status !== "PENDING") throw new Error("Payment is already processed");

  // Update payment status to APPROVED
  await prisma.payment.update({
    where: { id: paymentId },
    data: { status: "APPROVED" },
  });

  // Now update the corresponding FeeItem or Fine
  if (payment.label.startsWith("Fee Payment: ")) {
    const feeLabel = payment.label.replace("Fee Payment: ", "");
    // Find outstanding fee item for this student with this label
    const feeItem = await prisma.feeItem.findFirst({
      where: {
        studentId: payment.studentId,
        label: feeLabel,
        status: { not: "PAID" },
      },
    });

    if (feeItem) {
      await prisma.feeItem.update({
        where: { id: feeItem.id },
        data: { status: "PAID" },
      });
    }
  } else if (payment.label.startsWith("Fine Payment: ")) {
    const fineReason = payment.label.replace("Fine Payment: ", "");
    const fine = await prisma.fine.findFirst({
      where: {
        studentId: payment.studentId,
        reason: fineReason,
        status: "UNPAID",
      },
    });

    if (fine) {
      await prisma.fine.update({
        where: { id: fine.id },
        data: {
          status: "PAID",
          paidPaymentId: payment.id,
        },
      });
    }
  }

  revalidatePath("/fees");
  revalidatePath("/admin/payments");
  revalidatePath("/home");
  return { ok: true };
}

export async function rejectPayment(paymentId: string, rejectionNote: string) {
  await requireSession([Role.ADMIN]);

  const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
  if (!payment) throw new Error("Payment not found");
  if (payment.status !== "PENDING") throw new Error("Payment is already processed");

  await prisma.payment.update({
    where: { id: paymentId },
    data: {
      status: "REJECTED",
      rejectionNote: rejectionNote.trim() || "Receipt verification failed",
    },
  });

  revalidatePath("/fees");
  revalidatePath("/admin/payments");
  revalidatePath("/home");
  return { ok: true };
}

export async function assignFine(data: {
  studentId: string;
  reason: string;
  amount: number;
}) {
  await requireSession([Role.ADMIN]);

  const { studentId, reason, amount } = data;
  if (!reason.trim()) throw new Error("Reason is required");
  if (amount <= 0) throw new Error("Amount must be greater than 0");

  const fine = await prisma.fine.create({
    data: {
      studentId,
      reason: reason.trim(),
      amount,
      status: "UNPAID",
    },
  });

  revalidatePath("/fees");
  revalidatePath("/admin");
  revalidatePath("/home");
  return { ok: true, fineId: fine.id };
}

export async function assignFee(data: {
  studentId: string;
  label: string;
  amount: number;
  dueDateIso: string;
}) {
  await requireSession([Role.ADMIN]);

  const { studentId, label, amount, dueDateIso } = data;
  if (!label.trim()) throw new Error("Fee label is required");
  if (amount <= 0) throw new Error("Amount must be greater than 0");

  const dueDate = new Date(dueDateIso);

  const fee = await prisma.feeItem.create({
    data: {
      studentId,
      label: label.trim(),
      amount,
      status: "UNPAID",
      dueDate,
    },
  });

  revalidatePath("/fees");
  revalidatePath("/admin");
  revalidatePath("/home");
  return { ok: true, feeId: fee.id };
}


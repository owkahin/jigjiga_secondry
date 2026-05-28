export const Role = {
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
  STUDENT: "STUDENT",
  PARENT: "PARENT",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const AttendanceStatus = {
  PRESENT: "PRESENT",
  ABSENT: "ABSENT",
  LATE: "LATE",
  EXCUSED: "EXCUSED",
} as const;

export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export const FeeStatus = {
  PAID: "PAID",
  UNPAID: "UNPAID",
  PARTIAL: "PARTIAL",
} as const;

export type FeeStatus = (typeof FeeStatus)[keyof typeof FeeStatus];

export const PaymentMethod = {
  BANK: "BANK",
  EBIRR: "EBIRR",
  TELEBIRR: "TELEBIRR",
  CASH: "CASH",
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const PaymentStatus = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;

export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const FineStatus = {
  UNPAID: "UNPAID",
  PAID: "PAID",
} as const;

export type FineStatus = (typeof FineStatus)[keyof typeof FineStatus];


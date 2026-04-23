// ============================================
// DATABASE — JSON file-based (hackathon speed)
// Swap for Postgres/Supabase in production
// ============================================

import fs from "fs";
import path from "path";
import { User, Roast, Payment, Referral } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON<T>(filename: string): T[] {
  ensureDir();
  const filepath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filepath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filepath, "utf-8"));
  } catch {
    return [];
  }
}

function writeJSON<T>(filename: string, data: T[]) {
  ensureDir();
  const filepath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filepath, JSON.stringify(data, null, 2));
}

// ---- Users ----
export function getUsers(): User[] {
  return readJSON<User>("users.json");
}

export function getUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email === email.toLowerCase());
}

export function createUser(user: User): User {
  const users = getUsers();
  users.push(user);
  writeJSON("users.json", users);
  return user;
}

export function updateUser(id: string, updates: Partial<User>): User | undefined {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return undefined;
  users[idx] = { ...users[idx], ...updates };
  writeJSON("users.json", users);
  return users[idx];
}

export function deductCredit(userId: string): boolean {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1 || users[idx].credits <= 0) return false;
  users[idx].credits -= 1;
  users[idx].totalRoasts += 1;
  writeJSON("users.json", users);
  return true;
}

export function addCredits(userId: string, amount: number): User | undefined {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return undefined;
  users[idx].credits += amount;
  writeJSON("users.json", users);
  return users[idx];
}

// ---- Roasts ----
export function getRoasts(): Roast[] {
  return readJSON<Roast>("roasts.json");
}

export function getRoastsByUser(userId: string): Roast[] {
  return getRoasts()
    .filter((r) => r.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getRoastById(id: string): Roast | undefined {
  return getRoasts().find((r) => r.id === id);
}

export function saveRoast(roast: Roast): Roast {
  const roasts = getRoasts();
  roasts.push(roast);
  writeJSON("roasts.json", roasts);
  return roast;
}

export function updateRoast(id: string, updates: Partial<Roast>): Roast | undefined {
  const roasts = getRoasts();
  const idx = roasts.findIndex((r) => r.id === id);
  if (idx === -1) return undefined;
  roasts[idx] = { ...roasts[idx], ...updates };
  writeJSON("roasts.json", roasts);
  return roasts[idx];
}

// ---- Payments ----
export function getPayments(): Payment[] {
  return readJSON<Payment>("payments.json");
}

export function getPaymentsByUser(userId: string): Payment[] {
  return getPayments().filter((p) => p.userId === userId);
}

export function savePayment(payment: Payment): Payment {
  const payments = getPayments();
  payments.push(payment);
  writeJSON("payments.json", payments);
  return payment;
}

export function updatePayment(razorpayOrderId: string, updates: Partial<Payment>): Payment | undefined {
  const payments = getPayments();
  const idx = payments.findIndex((p) => p.razorpayOrderId === razorpayOrderId);
  if (idx === -1) return undefined;
  payments[idx] = { ...payments[idx], ...updates };
  writeJSON("payments.json", payments);
  return payments[idx];
}

export function getPaymentByOrderId(orderId: string): Payment | undefined {
  return getPayments().find((p) => p.razorpayOrderId === orderId);
}

// ---- Referrals ----
export function getReferrals(): Referral[] {
  return readJSON<Referral>("referrals.json");
}

export function saveReferral(referral: Referral): Referral {
  const referrals = getReferrals();
  referrals.push(referral);
  writeJSON("referrals.json", referrals);
  return referral;
}

export function getReferralByCode(code: string): User | undefined {
  return getUsers().find((u) => u.referralCode === code);
}

// ---- Stats ----
export function getStats() {
  const users = getUsers();
  const roasts = getRoasts();
  const payments = getPayments();
  const paidPayments = payments.filter((p) => p.status === "paid");

  return {
    totalUsers: users.length,
    totalRoasts: roasts.length,
    totalRevenue: paidPayments.reduce((sum, p) => sum + p.amount, 0) / 100,
    paidUsers: new Set(paidPayments.map((p) => p.userId)).size,
    todayRoasts: roasts.filter(
      (r) => new Date(r.createdAt).toDateString() === new Date().toDateString()
    ).length,
  };
}

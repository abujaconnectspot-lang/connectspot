import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { dbExecute, dbQuery, dbQueryOne, getDb } from "@/lib/db/client";
import { sendEmail, sendWelcomeEmail } from "@/lib/email";
import { hashPassword, hashToken, randomToken, sha256, verifyPassword } from "@/lib/security";
import { serverEnv } from "@/lib/server/env";
import { sendSms } from "@/lib/sms";

export const SESSION_COOKIE = "acs-session";
const SESSION_DAYS = 30;
const EMAIL_TOKEN_HOURS = 24;
const OTP_MINUTES = 10;

export interface AuthRecord {
  id: string;
  email: string;
  phone: string | null;
  email_verified_at: string | null;
  phone_verified_at: string | null;
  last_sign_in_at: string | null;
  created_at: string;
}

type UserRow = {
  id: string;
  email: string;
  phone: string | null;
  password_hash: string;
  email_verified_at: string | null;
  phone_verified_at: string | null;
  last_sign_in_at: string | null;
  created_at: string;
};

const USER_COLUMNS =
  "id, email, phone, email_verified_at, phone_verified_at, last_sign_in_at, created_at";

function toAuthRecord(row: UserRow): AuthRecord {
  return {
    id: row.id,
    email: row.email,
    phone: row.phone,
    email_verified_at: row.email_verified_at,
    phone_verified_at: row.phone_verified_at,
    last_sign_in_at: row.last_sign_in_at,
    created_at: row.created_at,
  };
}

function addDuration(hours: number) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

export async function getUserById(id: string): Promise<AuthRecord | null> {
  const row = await dbQueryOne(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, [id]);
  return row ? toAuthRecord(row as unknown as UserRow) : null;
}

export async function getUserByEmail(email: string): Promise<AuthRecord | null> {
  const row = await dbQueryOne(`SELECT ${USER_COLUMNS} FROM users WHERE email = ? COLLATE NOCASE`, [email]);
  return row ? toAuthRecord(row as unknown as UserRow) : null;
}

export async function listAuthUsers(limit = 200): Promise<AuthRecord[]> {
  const rows = await dbQuery(
    `SELECT ${USER_COLUMNS} FROM users ORDER BY created_at DESC LIMIT ?`,
    [limit],
  );
  return rows.map((row) => toAuthRecord(row as unknown as UserRow));
}

export async function deleteAuthUser(id: string) {
  await dbExecute("DELETE FROM users WHERE id = ?", [id]);
}

export async function createUser(input: {
  email: string;
  password: string;
  displayName?: string | null;
  acceptedTerms?: boolean;
  acceptedPrivacy?: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  const id = randomUUID();
  const passwordHash = await hashPassword(input.password);
  const now = new Date().toISOString();
  const displayName = input.displayName?.trim() || input.email.split("@")[0] || "New member";
  const transaction = await getDb().transaction("write");
  try {
    await transaction.execute({
      sql: `INSERT INTO users (id, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      args: [id, input.email.trim().toLowerCase(), passwordHash, now, now],
    });
    await transaction.execute({
      sql: `INSERT INTO profiles (id, display_name, status, role, created_at, updated_at) VALUES (?, ?, 'active', 'member', ?, ?)`,
      args: [id, displayName.slice(0, 80), now, now],
    });
    const version = "2026-01";
    if (input.acceptedTerms) {
      await transaction.execute({
        sql: `INSERT INTO consents (id, user_id, kind, version, accepted, ip_address, user_agent, created_at) VALUES (?, ?, 'terms', ?, 1, ?, ?, ?)`,
        args: [randomUUID(), id, version, input.ipAddress ?? null, input.userAgent ?? null, now],
      });
    }
    if (input.acceptedPrivacy) {
      await transaction.execute({
        sql: `INSERT INTO consents (id, user_id, kind, version, accepted, ip_address, user_agent, created_at) VALUES (?, ?, 'privacy', ?, 1, ?, ?, ?)`,
        args: [randomUUID(), id, version, input.ipAddress ?? null, input.userAgent ?? null, now],
      });
    }
    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
  return getUserById(id);
}

export async function signIn(email: string, password: string) {
  const row = await dbQueryOne("SELECT * FROM users WHERE email = ? COLLATE NOCASE", [email]);
  if (!row || !row.password_hash || typeof row.password_hash !== "string") return null;
  const valid = await verifyPassword(password, row.password_hash);
  if (!valid) return null;
  const now = new Date().toISOString();
  await dbExecute("UPDATE users SET last_sign_in_at = ?, updated_at = ? WHERE id = ?", [now, now, row.id]);
  await createSession(String(row.id));
  return getUserById(String(row.id));
}

export async function createSession(userId: string) {
  const token = randomToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await dbExecute(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
    [tokenHash, userId, expiresAt],
  );
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
  return token;
}

export async function getSessionUser(): Promise<AuthRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await dbQueryOne(
    `SELECT u.id, u.email, u.phone, u.email_verified_at, u.phone_verified_at, u.last_sign_in_at, u.created_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [hashToken(token), new Date().toISOString()],
  );
  return row ? toAuthRecord(row as unknown as UserRow) : null;
}

export async function signOut() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await dbExecute("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
  }
  cookieStore.delete(SESSION_COOKIE);
}

async function createEmailToken(userId: string, type: "email_confirmation" | "password_reset", nextPath: string | null) {
  const token = randomToken();
  await dbExecute(
    `INSERT INTO auth_tokens (token_hash, user_id, type, next_path, expires_at) VALUES (?, ?, ?, ?, ?)`,
    [hashToken(token), userId, type, nextPath, addDuration(EMAIL_TOKEN_HOURS)],
  );
  return token;
}

async function consumeEmailToken(token: string, type: "email_confirmation" | "password_reset") {
  const tokenHash = hashToken(token);
  const row = await dbQueryOne(
    `SELECT user_id, next_path FROM auth_tokens WHERE token_hash = ? AND type = ? AND consumed_at IS NULL AND expires_at > ?`,
    [tokenHash, type, new Date().toISOString()],
  );
  if (!row) return null;
  await dbExecute("UPDATE auth_tokens SET consumed_at = ? WHERE token_hash = ?", [new Date().toISOString(), tokenHash]);
  return { userId: String(row.user_id), nextPath: row.next_path ? String(row.next_path) : null };
}

export async function sendConfirmationEmail(to: string, userId: string, nextPath = "/app/onboarding") {
  const token = await createEmailToken(userId, "email_confirmation", nextPath);
  const url = `${serverEnv.siteUrl}/auth/callback?token=${encodeURIComponent(token)}&type=signup&next=${encodeURIComponent(nextPath)}`;
  return sendEmail({
    to,
    subject: "Confirm your Abuja Connect Spot account",
    html: `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#FFF9F6;color:#2A1620;padding:32px;"><h1 style="color:#A8325F;font-size:22px;">Confirm your email</h1><p>Open the link below to activate your account.</p><p><a href="${url}" style="background:#A8325F;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block;">Confirm email</a></p><p style="font-size:12px;color:#6b5862;">This link expires in ${EMAIL_TOKEN_HOURS} hours.</p></body></html>`,
    text: `Confirm your email: ${url}`,
    tags: ["confirmation"],
  });
}

export async function confirmEmail(token: string) {
  const consumed = await consumeEmailToken(token, "email_confirmation");
  if (!consumed) return null;
  const now = new Date().toISOString();
  await dbExecute("UPDATE users SET email_verified_at = ?, updated_at = ? WHERE id = ?", [now, now, consumed.userId]);
  const user = await getUserById(consumed.userId);
  if (user) void sendWelcomeEmail(user.email, user.email.split("@")[0]);
  return user;
}

export async function requestPasswordReset(email: string) {
  const user = await getUserByEmail(email);
  if (!user) return { sent: false };
  const token = await createEmailToken(user.id, "password_reset", "/reset-password");
  const url = `${serverEnv.siteUrl}/auth/callback?token=${encodeURIComponent(token)}&type=recovery&next=${encodeURIComponent("/reset-password")}`;
  const result = await sendEmail({
    to: user.email,
    subject: "Reset your Abuja Connect Spot password",
    html: `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#FFF9F6;color:#2A1620;padding:32px;"><h1 style="color:#A8325F;font-size:22px;">Reset your password</h1><p>Open the link below within ${EMAIL_TOKEN_HOURS} hours.</p><p><a href="${url}" style="background:#A8325F;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block;">Reset password</a></p><p style="font-size:12px;color:#6b5862;">If you did not ask for this, you can ignore this email.</p></body></html>`,
    text: `Reset your password: ${url}`,
    tags: ["password-reset"],
  });
  return { sent: result.sent };
}

export async function resetPassword(token: string, password: string) {
  const consumed = await consumeEmailToken(token, "password_reset");
  if (!consumed) return false;
  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();
  await dbExecute("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?", [passwordHash, now, consumed.userId]);
  await dbExecute("DELETE FROM sessions WHERE user_id = ?", [consumed.userId]);
  return true;
}

export async function requestPhoneOtp(userId: string, phone: string) {
  const code = String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0");
  await dbExecute(
    "INSERT INTO phone_otps (id, user_id, phone, code_hash, expires_at) VALUES (?, ?, ?, ?, ?)",
    [randomUUID(), userId, phone, hashToken(code), addDuration(OTP_MINUTES / 60)],
  );
  const result = await sendSms(phone, `Your Abuja Connect Spot code is ${code}. It expires in ${OTP_MINUTES} minutes. Do not share it.`);
  if (!result.sent && process.env.NODE_ENV === "production") {
    throw new Error("SMS delivery is not configured. Contact support.");
  }
  return { sent: result.sent, phone };
}

export async function verifyPhoneOtp(userId: string, phone: string, code: string) {
  const row = await dbQueryOne(
    `SELECT id, attempts FROM phone_otps WHERE user_id = ? AND phone = ? AND consumed_at IS NULL AND expires_at > ? ORDER BY created_at DESC LIMIT 1`,
    [userId, phone, new Date().toISOString()],
  );
  if (!row) return false;
  if (hashToken(code) !== row.code_hash || Number(row.attempts) >= 5) {
    await dbExecute("UPDATE phone_otps SET attempts = attempts + 1 WHERE id = ?", [row.id]);
    return false;
  }
  const now = new Date().toISOString();
  const transaction = await getDb().transaction("write");
  try {
    await transaction.execute({
      sql: "UPDATE phone_otps SET consumed_at = ? WHERE id = ?",
      args: [now, row.id],
    });
    await transaction.execute({
      sql: "UPDATE users SET phone = ?, phone_verified_at = ?, updated_at = ? WHERE id = ?",
      args: [phone, now, now, userId],
    });
    await transaction.execute({
      sql: "UPDATE profiles SET phone = ?, verified_phone = 1, updated_at = ? WHERE id = ?",
      args: [phone, now, userId],
    });
    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    const message = error instanceof Error ? error.message : String(error);
    if (/UNIQUE constraint failed/i.test(message)) {
      const duplicate = new Error("That phone number is already linked to another account.") as Error & { code?: string };
      duplicate.code = "23505";
      throw duplicate;
    }
    throw error;
  }
  return true;
}

export function fingerprint(value: string) {
  return sha256(value);
}

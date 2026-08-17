import { i18n } from "@better-auth/i18n";

/**
 * OpenITA — Better Auth error message translations (`@better-auth/i18n`).
 *
 * Thai (`th`) users get Thai error messages; every other locale falls back
 * to Better Auth's built-in English (`defaultLocale: "en"`), so the dict
 * only needs Thai. Locale is detected from the URL path first (`/th/…` →
 * Thai — the same source of truth as the site's `[lang]` routing), then the
 * `Accept-Language` header. The response keeps both keys: `message`
 * (translated) and `originalMessage` (English).
 *
 * The keys below cover the email/password, session, username and admin
 * plugin codes plus the generic HTTP-level ones; unknown codes are left
 * untouched (English) by the plugin.
 */
const th = {
  // ── Sign-in / sign-up / credentials ──────────────────────────────────
  USER_NOT_FOUND: "ไม่พบผู้ใช้ในระบบ",
  USER_ALREADY_EXISTS: "มีบัญชีผู้ใช้นี้อยู่แล้ว",
  INVALID_EMAIL_OR_PASSWORD: "อีเมล/ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง",
  INVALID_PASSWORD: "รหัสผ่านไม่ถูกต้อง",
  INVALID_USERNAME: "ชื่อผู้ใช้ไม่ถูกต้อง",
  INVALID_EMAIL: "รูปแบบอีเมลไม่ถูกต้อง",
  EMAIL_NOT_VERIFIED: "ยังไม่ได้ยืนยันอีเมล",
  EMAIL_ALREADY_USED: "อีเมลนี้ถูกใช้งานแล้ว",
  USER_EMAIL_NOT_FOUND: "ไม่พบอีเมลนี้ในระบบ",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "ไม่พบบัญชีสำหรับข้อมูลที่กรอก",
  ACCOUNT_NOT_FOUND: "ไม่พบบัญชีผู้ใช้",
  PASSWORD_TOO_SHORT: "รหัสผ่านสั้นเกินไป",
  PASSWORD_TOO_LONG: "รหัสผ่านยาวเกินไป",
  USERNAME_TAKEN: "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว",
  USERNAME_TOO_SHORT: "ชื่อผู้ใช้สั้นเกินไป",
  USERNAME_TOO_LONG: "ชื่อผู้ใช้ยาวเกินไป",

  // ── Session / token ──────────────────────────────────────────────────
  SESSION_EXPIRED: "เซสชันหมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่",
  SESSION_NOT_FOUND: "ไม่พบเซสชัน",
  INVALID_TOKEN: "โทเคนไม่ถูกต้อง",
  TOKEN_EXPIRED: "โทเคนหมดอายุแล้ว",
  REFRESH_TOKEN_NOT_FOUND: "ไม่พบ refresh token",
  ACCESS_TOKEN_NOT_FOUND: "ไม่พบ access token",
  TOKEN_REFRESH_NOT_SUPPORTED: "ไม่รองรับการรีเฟรชโทเคน",

  // ── Admin plugin / user management ───────────────────────────────────
  BANNED_USER: "บัญชีนี้ถูกระงับการใช้งาน",
  BAN_USER: "ไม่สามารถระงับผู้ใช้รายนี้ได้",
  UNBAN_USER: "ไม่สามารถปลดระงับผู้ใช้รายนี้ได้",
  REMOVE_USER: "ไม่สามารถลบผู้ใช้รายนี้ได้",
  INVALID_USER_ID: "รหัสผู้ใช้ไม่ถูกต้อง",
  USER_ID_OR_SESSION_REQUIRED: "ต้องระบุรหัสผู้ใช้หรือเซสชัน",
  ACCESS_DENIED: "ไม่มีสิทธิ์เข้าถึง",
  IMPERSONATE_USER: "ไม่สามารถสวมรอยเป็นผู้ใช้รายนี้ได้",
  USER_IMPERSONATED: "กำลังใช้งานในโหมดสวมรอยผู้ใช้",

  // ── Generic HTTP / feature flags ─────────────────────────────────────
  UNAUTHORIZED: "ไม่ได้รับอนุญาต — กรุณาเข้าสู่ระบบ",
  FORBIDDEN: "ไม่มีสิทธิ์ดำเนินการนี้",
  NOT_FOUND: "ไม่พบข้อมูลที่ร้องขอ",
  BAD_REQUEST: "คำขอไม่ถูกต้อง",
  INTERNAL_SERVER_ERROR: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
  METHOD_NOT_ALLOWED: "ไม่อนุญาตให้ใช้วิธีนี้",
  UNPROCESSABLE_ENTITY: "ไม่สามารถประมวลผลคำขอได้",
  EXPECTATION_FAILED: "คำขอไม่ตรงตามเงื่อนไข",
  UNKNOWN: "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ",
  EMAIL_PASSWORD_DISABLED: "การเข้าสู่ระบบด้วยอีเมลถูกปิดใช้งาน",
  EMAIL_PASSWORD_SIGN_UP_DISABLED: "การสมัครสมาชิกถูกปิดใช้งาน",
  RESET_PASSWORD_DISABLED: "การรีเซ็ตรหัสผ่านถูกปิดใช้งาน",
  PROVIDER_NOT_CONFIGURED: "ผู้ให้บริการลงชื่อเข้ายังไม่ได้ตั้งค่า",
  PROVIDER_NOT_SUPPORTED: "ไม่รองรับผู้ให้บริการนี้",
  OAUTH_LINK_ERROR: "เกิดข้อผิดพลาดในการเชื่อมบัญชี",
  LINKING_NOT_ALLOWED: "ไม่อนุญาตให้เชื่อมบัญชีนี้",
  LINKING_FAILED: "เชื่อมบัญชีไม่สำเร็จ",
  LINKING_DIFFERENT_EMAILS_NOT_ALLOWED: "ไม่สามารถเชื่อมบัญชีที่มีอีเมลต่างกัน",
  AMBIGUOUS_ACCOUNT: "ไม่สามารถระบุบัญชีได้อย่างชัดเจน",
  FAILED_TO_CREATE_USER: "สร้างผู้ใช้ไม่สำเร็จ",
  FAILED_TO_CREATE_SESSION: "สร้างเซสชันไม่สำเร็จ",
  FAILED_TO_UPDATE_USER: "อัปเดตผู้ใช้ไม่สำเร็จ",
  FAILED_TO_DELETE_USER: "ลบผู้ใช้ไม่สำเร็จ",
  FAILED_TO_GET_ACCESS_TOKEN: "ไม่สามารถรับ access token ได้",
  FAILED_TO_REFRESH_ACCESS_TOKEN: "ไม่สามารถรีเฟรช access token ได้",
  INVALID_CALLBACK_REQUEST: "คำขอ callback ไม่ถูกต้อง",
  EMAIL_CANNOT_CHANGE: "ไม่สามารถเปลี่ยนอีเมลได้",
  UNVERIFIED_EMAIL: "อีเมลยังไม่ได้รับการยืนยัน",
};

/**
 * The i18n plugin instance — add to the `plugins` array in `src/lib/auth.ts`.
 * Locale resolution: the `lang` cookie first (kept in sync by the
 * LanguageSwitcher — the same choice the UI shows), then the
 * `Accept-Language` header; anything else gets English.
 */
export const authI18n = i18n({
  translations: { th },
  defaultLocale: "en",
  detection: ["cookie", "header"],
  localeCookie: "lang",
});

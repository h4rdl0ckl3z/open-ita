/**
 * OpenITA — Thai localization for the Better Auth UI views.
 *
 * `@better-auth-ui` ships English-only component labels (Email, Password,
 * Sign In, …). The auth provider deep-merges a `DeepPartial<Localization>`
 * over the English defaults, so this file provides the Thai overrides for the
 * views under `src/components/auth/*` and returns `undefined` for English
 * (the defaults). Wired in `src/components/providers.tsx` via the `lang`
 * prop — same place the "last used" badge localization lives.
 */
import type { DeepPartial, Localization } from "@better-auth-ui/core";

import type { Locale } from "@/i18n/config";

const thAuthLocalization = {
  auth: {
    account: "บัญชี",
    alreadyHaveAnAccount: "มีบัญชีอยู่แล้ว?",
    alreadyVerifiedYourEmail: "ยืนยันอีเมลแล้ว?",
    confirmPassword: "ยืนยันรหัสผ่าน",
    confirmPasswordPlaceholder: "ยืนยันรหัสผ่านของคุณ",
    checkYourEmail: "ตรวจสอบอีเมลของคุณเพื่อลิงก์ยืนยัน",
    checkYourEmailTitle: "ตรวจสอบอีเมลของคุณ",
    continueWith: "ดำเนินการต่อด้วย {{provider}}",
    email: "อีเมล",
    emailPlaceholder: "m@example.com",
    fieldRequired: "กรุณากรอกข้อมูลนี้",
    forgotPassword: "ลืมรหัสผ่าน",
    forgotPasswordLink: "ลืมรหัสผ่าน?",
    hidePassword: "ซ่อนรหัสผ่าน",
    invalidEmail: "กรุณากรอกอีเมลที่ถูกต้อง",
    invalidResetPasswordToken: "โทเค็นรีเซ็ตรหัสผ่านไม่ถูกต้อง",
    name: "ชื่อ",
    namePlaceholder: "ชื่อของคุณ",
    needToCreateAnAccount: "ยังไม่มีบัญชี?",
    newPassword: "รหัสผ่านใหม่",
    newPasswordPlaceholder: "รหัสผ่านใหม่",
    openEmailProvider: "เปิด {{provider}}",
    or: "หรือ",
    optional: " (ไม่บังคับ)",
    password: "รหัสผ่าน",
    passwordPlaceholder: "รหัสผ่าน",
    passwordResetEmailSent: "ส่งอีเมลรีเซ็ตรหัสผ่านแล้ว",
    passwordResetErrorDescription: "ไม่สามารถรีเซ็ตรหัสผ่านได้ ลองอีกครั้ง",
    passwordResetSuccess: "รีเซ็ตรหัสผ่านสำเร็จ",
    passwordResetSuccessDescription:
      "รีเซ็ตรหัสผ่านสำเร็จ คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้",
    passwordsDoNotMatch: "รหัสผ่านไม่ตรงกัน",
    rememberMe: "จดจำฉัน",
    tooLong: "ต้องไม่เกิน {{max}} ตัวอักษร",
    tooShort: "ต้องอย่างน้อย {{min}} ตัวอักษร",
    rememberYourPassword: "จำรหัสผ่านได้?",
    resend: "ส่งอีกครั้ง",
    resendIn: "ส่งอีกครั้งใน {{seconds}} วินาที",
    resetLinkSentTo: "ส่งลิงก์รีเซ็ตรหัสผ่านไปที่ {{email}}",
    resetPassword: "รีเซ็ตรหัสผ่าน",
    sendResetLink: "ส่งลิงก์รีเซ็ต",
    scanToOpenEmailProvider: "สแกนเพื่อเปิด {{provider}} บนโทรศัพท์",
    showPassword: "แสดงรหัสผ่าน",
    signIn: "เข้าสู่ระบบ",
    signOut: "ออกจากระบบ",
    signUp: "สมัครสมาชิก",
    verificationEmailSent: "ส่งอีเมลยืนยันแล้ว!",
    verifyEmail: "ยืนยันอีเมล",
  },
  settings: {
    account: "บัญชี",
    accountUnlinked: "ยกเลิกการเชื่อมโยงบัญชีแล้ว",
    active: "ใช้งานอยู่",
    activeSessions: "เซสชันที่ใช้งานอยู่",
    avatar: "รูปโปรไฟล์",
    currentSession: "เซสชันปัจจุบัน",
    avatarChangedSuccess: "เปลี่ยนรูปโปรไฟล์สำเร็จ",
    avatarDeletedSuccess: "ลบรูปโปรไฟล์สำเร็จ",
    changeAvatar: "เปลี่ยนรูปโปรไฟล์",
    deleteAvatar: "ลบรูปโปรไฟล์",
    link: "เชื่อมโยง",
    linkedAccounts: "บัญชีที่เชื่อมโยง",
    linkProvider: "เชื่อมโยง {{provider}}",
    cancel: "ยกเลิก",
    copyToClipboard: "คัดลอก",
    copiedToClipboard: "คัดลอกแล้ว",
    changeEmail: "เปลี่ยนอีเมล",
    changeEmailSuccess: "เปลี่ยนอีเมลสำเร็จ",
    changePassword: "เปลี่ยนรหัสผ่าน",
    changePasswordSuccess: "เปลี่ยนรหัสผ่านสำเร็จ",
    currentPassword: "รหัสผ่านปัจจุบัน",
    currentPasswordPlaceholder: "รหัสผ่านปัจจุบัน",
    dangerZone: "โซนอันตราย",
    delete: "ลบ",
    optional: " (ไม่บังคับ)",
    profileUpdatedSuccess: "อัปเดตโปรไฟล์สำเร็จ",
    revoke: "เพิกถอน",
    revokeSession: "เพิกถอนเซสชัน",
    revokeSessionSuccess: "เพิกถอนเซสชันสำเร็จ",
    saveChanges: "บันทึกการเปลี่ยนแปลง",
    setPassword: "ตั้งรหัสผ่าน",
    setPasswordDescription:
      "คุณยังไม่มีรหัสผ่าน ขอรับลิงก์รีเซ็ตเพื่อตั้งรหัสผ่าน",
    security: "ความปลอดภัย",
    settings: "การตั้งค่า",
    time: "เวลา",
    unlinkProvider: "ยกเลิกการเชื่อมโยง {{provider}}",
    updateEmail: "อัปเดตอีเมล",
    updatePassword: "อัปเดตรหัสผ่าน",
    uploadAvatar: "อัปโหลดรูปโปรไฟล์",
    userProfile: "โปรไฟล์ผู้ใช้",
  },
} satisfies DeepPartial<Localization>;

/**
 * Thai localization overrides for the Better Auth UI views; `undefined` for
 * English so the library defaults apply unchanged.
 */
export function getAuthLocalization(
  lang: Locale,
): DeepPartial<Localization> | undefined {
  return lang === "th" ? thAuthLocalization : undefined;
}

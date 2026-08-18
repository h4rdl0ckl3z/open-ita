/**
 * OpenITA — User Profiles schema
 *
 * Extends the Better Auth `users` table with additional profile fields
 * for e-service interactions. References `users.id` (UUID) as a one-to-one
 * relationship.
 *
 * Fields include:
 * - Personal info (national ID, phone, address for tax/permit forms)
 * - Notification preferences (email, LINE, push)
 * - E-service preferences (default language, favorite services)
 * - OAuth profile data (Google/LINE profile extras)
 */

import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { users } from "./auth-schema";

/** Notification channel preferences for e-service updates. */
export type ProfileNotificationPrefs = {
  email: boolean;
  line: boolean;
  push: boolean;
};

/** E-service display preferences. */
export type EServicePrefs = {
  /** Preferred language for e-service forms ("th" | "en"). */
  defaultLang: string;
  /** Favorite/quick-access e-service slugs. */
  favoriteServices: string[];
};

/** Address structure for Thai address format. */
export type ThaiAddress = {
  houseNo?: string;
  moo?: string;
  soi?: string;
  road?: string;
  subdistrict: string;
  district: string;
  province: string;
  zipCode: string;
};

/**
 * User profile — one-to-one with `users` table.
 * Created on first login or profile completion.
 */
export const userProfiles = pgTable(
  "user_profiles",
  {
    id: uuid("id")
      .defaultRandom()
      .primaryKey(),
    /** FK to users.id (UUID) — one-to-one relationship. */
    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),

    // ── Personal Information ──────────────────────────────────────────
    /** Thai national ID (13 digits) — required for tax/permit services. */
    nationalId: varchar("national_id", { length: 13 }),
    /** Phone number (Thai format: 0XXXXXXXXX). */
    phone: varchar("phone", { length: 20 }),
    /** Date of birth (ISO date). */
    dateOfBirth: varchar("date_of_birth", { length: 10 }),
    /** Gender ("male" | "female" | "other"). */
    gender: varchar("gender", { length: 10 }),

    // ── Address ───────────────────────────────────────────────────────
    /** Structured Thai address (JSONB for flexible querying). */
    address: jsonb("address").$type<ThaiAddress>(),

    // ── Organization ──────────────────────────────────────────────────
    /** Organization/agency name (for staff). */
    organization: varchar("organization", { length: 255 }),
    /** Position/title (for staff). */
    position: varchar("position", { length: 255 }),

    // ── E-Service Preferences ─────────────────────────────────────────
    /** E-service display and language preferences. */
    eservicePrefs: jsonb("eservice_prefs")
      .$type<EServicePrefs>()
      .default({ defaultLang: "th", favoriteServices: [] })
      .notNull(),

    // ── Notification Preferences ──────────────────────────────────────
    /** Which channels to receive e-service notifications on. */
    notificationPrefs: jsonb("notification_prefs")
      .$type<ProfileNotificationPrefs>()
      .default({ email: true, line: true, push: false })
      .notNull(),

    // ── OAuth Profile Extras ──────────────────────────────────────────
    /** Google profile picture URL (overrides users.image if set). */
    googleImage: text("google_image"),
    /** LINE profile picture URL. */
    lineImage: text("line_image"),
    /** LINE display name. */
    lineDisplayName: text("line_display_name"),

    // ── Metadata ──────────────────────────────────────────────────────
    /** Whether the user has completed their profile (required for e-services). */
    profileCompleted: boolean("profile_completed").default(false).notNull(),
    /** Timestamp of last profile update. */
    lastProfileUpdate: timestamp("last_profile_update"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => ({
    profileUserIdIdx: uniqueIndex("user_profiles_user_id_idx").on(table.userId),
    profileNationalIdIdx: index("user_profiles_national_id_idx").on(
      table.nationalId,
    ),
    profilePhoneIdx: index("user_profiles_phone_idx").on(table.phone),
  }),
);

// ── Relations ───────────────────────────────────────────────────────────

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

// ── Types ───────────────────────────────────────────────────────────────

export type UserProfileRow = typeof userProfiles.$inferSelect;
export type NewUserProfileRow = typeof userProfiles.$inferInsert;

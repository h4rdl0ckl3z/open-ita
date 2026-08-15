# 📋 SCHEMA.md: Database Schema, Entity Specifications & Multi-DB Architecture

**Project:** Enterprise Web Portal & ITA Management System

**Specification Standard:** Production Enterprise Architecture Specification

**Version:** 3.0.0 (2026 Release Specification)

**Supported Engines:** Payload CMS v3 | Better Auth Engine (Advanced UUID v4) | Next.js 15 App Router

---

## 📖 สารบัญ (Table of Contents)

1. [ยุทธศาสตร์ Primary Key และการสร้าง ID (ID Generation Strategy)](https://www.google.com/search?q=%231-%E0%B8%A2%E0%B8%B8%E0%B8%97%E0%B8%98%E0%B8%A8%E0%B8%B2%E0%B8%AA%E0%B8%95%E0%B8%A3%E0%B9%8C-primary-key-%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87-id-id-generation-strategy)
2. [แผนผังการจับคู่ฐานข้อมูล Multi-Database Architecture Mapping](https://www.google.com/search?q=%232-%E0%B9%81%E0%B8%9C%E0%B8%99%E0%B8%9C%E0%B8%B1%E0%B8%87%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%88%E0%B8%B1%E0%B8%9A%E0%B8%84%E0%B8%B9%E0%B9%88%E0%B8%90%E0%B8%B2%E0%B8%99%E0%B8%82%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%B9%E0%B8%A5-multi-database-architecture-mapping)
3. [ตารางระบบยืนยันตัวตน Better Auth Schema Definitions](https://www.google.com/search?q=%233-%E0%B8%95%E0%B8%B2%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%A3%E0%B8%B0%E0%B8%9A%E0%B8%9A%E0%B8%A2%E0%B8%B7%E0%B8%99%E0%B8%A2%E0%B8%B1%E0%B8%99%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%95%E0%B8%99-better-auth-schema-definitions)
4. [โครงสร้าง Collections สำหรับ Payload CMS](https://www.google.com/search?q=%234-%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87-collections-%E0%B8%AA%E0%B8%B3%E0%B8%AB%E0%B8%A3%E0%B8%B1%E0%B8%9A-payload-cms)
5. [โครงสร้าง Globals สำหรับ Payload CMS](https://www.google.com/search?q=%235-%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87-globals-%E0%B8%AA%E0%B8%B3%E0%B8%AB%E0%B8%A3%E0%B8%B1%E0%B8%9A-payload-cms)
6. [โครงสร้างรองรับหลายภาษา (Multi-Language TH/EN Localized Fields)](https://www.google.com/search?q=%236-%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%AA%E0%B8%A3%E0%B9%89%E0%B8%B2%E0%B8%87%E0%B8%A3%E0%B8%AD%E0%B8%87%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%AB%E0%B8%A5%E0%B8%B2%E0%B8%A2%E0%B8%A0%E0%B8%B2%E0%B8%A9%E0%B8%B2-multi-language-then-localized-fields)
7. [เครื่องมือและคำสั่งสำหรับการจัดการ Schema (CLI & Migration Tools)](https://www.google.com/search?q=%237-%E0%B9%80%E0%B8%84%E0%B8%A3%E0%B8%B7%E0%B9%88%E0%B8%AD%E0%B8%87%E0%B8%A1%E0%B8%B7%E0%B8%AD%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%84%E0%B8%B3%E0%B8%AA%E0%B8%B1%E0%B9%88%E0%B8%87%E0%B8%AA%E0%B8%B3%E0%B8%AB%E0%B8%A3%E0%B8%B1%E0%B8%9A%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%88%E0%B8%B1%E0%B8%94%E0%B8%81%E0%B8%B2%E0%B8%A3-schema-cli--migration-tools)

---

## 1. ยุทธศาสตร์ Primary Key และการสร้าง ID (ID Generation Strategy)

ระบบมีการแบ่งแยกการบริหารจัดการ Primary Key ออกเป็น 2 ส่วนหลัก เพื่อให้สอดคล้องกับมาตรฐานความปลอดภัย และความสามารถในการทำงานร่วมกับฐานข้อมูลหลายประเภท (Multi-Database Support):

| Subsystem / Engine | Primary Key Data Type | Generation Strategy / Engine | Format Example | Target Column Type (SQL / NoSQL) |
| --- | --- | --- | --- | --- |
| **Better Auth Layer** | `UUID v4` (Universal Unique Identifier) | Enforced globally via `advanced.generateId` using Node.js Native `crypto.randomUUID()` | `f47ac10b-58cc-4372-a567-0e02b2c3d479` | `TEXT` (SQLite), `UUID` / `VARCHAR(36)` (Postgres / MySQL), `String` (MongoDB) |
| **Payload CMS Layer** | Native Auto-Increment / ObjectId | Handled natively by Payload DB Adapters | `1`, `2` (SQL Dialects) / `60c72b2f9b1e8a001f3e4b5a` (Mongo) | `INTEGER` / `BIGINT` (SQL), `ObjectId` (MongoDB) |

---

## 2. แผนผังการจับคู่ฐานข้อมูล Multi-Database Architecture Mapping

ระบบรองรับการเชื่อมต่อและสลับเปลี่ยนเอนจินฐานข้อมูลได้ 4 ตระกูลหลัก ผ่านการตั้งค่า Environment Variable (`DATABASE_TYPE`) เพียงจุดเดียว โดยมีการจับคู่ Adapter ของทั้ง Payload CMS และ Better Auth ดังนี้:

| `DATABASE_TYPE` | Payload CMS Adapter | Better Auth Adapter / Driver | Better Auth Primary Key Column Type | Payload CMS Primary Key Column Type |
| --- | --- | --- | --- | --- |
| **`sqlite`** (Default) | `@payloadcms/db-sqlite` | `sqliteAdapter` (`better-sqlite3`) | `TEXT` (UUID v4) | `INTEGER` (Auto Increment) |
| **`postgres`** | `@payloadcms/db-postgres` | `poolAdapter` (`pg`) | `UUID` หรือ `VARCHAR(36)` | `SERIAL` / `INTEGER` |
| **`mariadb` / `mysql**` | `@payloadcms/db-postgres` (MySQL Dialect) | `poolAdapter` (`mysql2`) | `VARCHAR(36)` | `INT AUTO_INCREMENT` |
| **`mongodb`** | `@payloadcms/db-mongodb` | `mongodbAdapter` (`mongodb`) | `String` (`_id` Field) | `ObjectId` (`_id` Field) |

---

## 3. ตารางระบบยืนยันตัวตน Better Auth Schema Definitions

ตารางทั้งหมดใน Authentication Subsystem ถูกควบคุมโดย Better Auth โดยใช้มาตรฐาน Primary Key รูปแบบ **UUID v4** ทุกตาราง:

### 3.1 `user` (ตารางข้อมูลผู้ใช้งาน)

* **`id`** (`VARCHAR(36)` / `UUID` / `TEXT`, Primary Key): รหัสผู้ใช้รูปแบบ UUID v4
* **`name`** (`VARCHAR(255)` / `TEXT`, Required): ชื่อ-นามสกุล ผู้ใช้งาน
* **`email`** (`VARCHAR(255)` / `TEXT`, Unique, Required): อีเมลสำหรับเข้าสู่ระบบ
* **`emailVerified`** (`BOOLEAN`, Default: `false`): สถานะการยืนยันตัวตนผ่านอีเมล
* **`image`** (`TEXT`, Optional): URL รูปโปรไฟล์ผู้ใช้งาน
* **`createdAt`** (`TIMESTAMP` / `DATETIME`, Required): เวลาที่สร้างบัญชี
* **`updatedAt`** (`TIMESTAMP` / `DATETIME`, Required): เวลาที่อัปเดตข้อมูลล่าสุด

### 3.2 `session` (ตารางจัดการ Active Sessions)

* **`id`** (`VARCHAR(36)` / `UUID` / `TEXT`, Primary Key): รหัส Session รูปแบบ UUID v4
* **`userId`** (`VARCHAR(36)` / `UUID` / `TEXT`, Foreign Key -> `user.id`): รหัสอ้างอิงผู้ใช้งาน
* **`token`** (`VARCHAR(512)` / `TEXT`, Unique, Required): Session Token ที่ถูกเข้ารหัส
* **`expiresAt`** (`TIMESTAMP` / `DATETIME`, Required): วันเวลาหมดอายุของ Session
* **`ipAddress`** (`VARCHAR(45)`, Optional): หมายเลข IP Address ของผู้เข้าใช้
* **`userAgent`** (`TEXT`, Optional): ข้อมูล Browser & Device User-Agent
* **`createdAt`** (`TIMESTAMP` / `DATETIME`, Required): วันเวลาที่สร้าง Session
* **`updatedAt`** (`TIMESTAMP` / `DATETIME`, Required): วันเวลาที่อัปเดต Session

### 3.3 `account` (ตารางเชื่อมโยง OAuth / Social Providers)

* **`id`** (`VARCHAR(36)` / `UUID` / `TEXT`, Primary Key): รหัส Account รูปแบบ UUID v4
* **`userId`** (`VARCHAR(36)` / `UUID` / `TEXT`, Foreign Key -> `user.id`): รหัสอ้างอิงผู้ใช้งาน
* **`accountId`** (`VARCHAR(255)` / `TEXT`, Required): รหัส ID จากผู้ให้บริการ OAuth (เช่น Google Sub ID)
* **`providerId`** (`VARCHAR(512)` / `TEXT`, Required): รหัสชื่อผู้ให้บริการ (เช่น `google`, `github`)
* **`accessToken`** (`TEXT`, Optional): Encrypted OAuth Access Token
* **`refreshToken`** (`TEXT`, Optional): Encrypted OAuth Refresh Token
* **`idToken`** (`TEXT`, Optional): Encrypted OpenID Connect ID Token
* **`accessTokenExpiresAt`** (`TIMESTAMP`, Optional): วันเวลาหมดอายุ Access Token
* **`refreshTokenExpiresAt`** (`TIMESTAMP`, Optional): วันเวลาหมดอายุ Refresh Token
* **`scope`** (`TEXT`, Optional): OAuth Granted Scopes
* **`password`** (`TEXT`, Optional): Hashed Password (กรณีใช้งาน Email & Password Login)
* **`createdAt`** (`TIMESTAMP`, Required): เวลาสร้างข้อมูล
* **`updatedAt`** (`TIMESTAMP`, Required): เวลาอัปเดตข้อมูล

### 3.4 `verification` (ตารางสตรีม Tokens พิสูจน์ตัวตน)

* **`id`** (`VARCHAR(36)` / `UUID` / `TEXT`, Primary Key): รหัส Verification รูปแบบ UUID v4
* **`identifier`** (`VARCHAR(255)` / `TEXT`, Required): ข้อความระบุตัวตน (เช่น Email หรือ Phone Number)
* **`value`** (`TEXT`, Required): Hashed OTP หรือ Verification Token Value
* **`expiresAt`** (`TIMESTAMP` / `DATETIME`, Required): วันเวลาหมดอายุของ Token
* **`createdAt`** (`TIMESTAMP`, Default: Current Time): เวลาสร้าง Token
* **`updatedAt`** (`TIMESTAMP`, Default: Current Time): เวลาอัปเดต Token

---

## 4. โครงสร้าง Collections สำหรับ Payload CMS

### 4.1 `pages` (โครงสร้างจัดการหน้าเพจแบบ Dynamic)

* **`title`** (`Text`, Required, Localized: `true`): ชื่อหน้าเพจ
* **`slug`** (`Text`, Index, Required, Localized: `true`): URL Slug (เช่น `about-us`, `contact`)
* **`layout`** (`Blocks`, Required): Lexical Layout Builder Blocks (ประกอบด้วย Hero Banner, Card Grid, Rich Text, Accordion, Dynamic Documents Table)
* **`meta`** (`Group`): SEO Metadata (`title`, `description`, `image`)

### 4.2 `posts` (โครงสร้างข่าวสารและกิจกรรม)

* **`title`** (`Text`, Required, Localized: `true`): หัวข้อข่าวสาร
* **`slug`** (`Text`, Unique, Index, Localized: `true`): URL Slug ข่าวสาร
* **`category`** (`Relationship` -> `categories` Collection): หมวดหมู่ข่าว
* **`publishedDate`** (`Date`, Required): วันที่ลงข่าว
* **`excerpt`** (`Textarea`, Localized: `true`): บทย่อข่าวสาร
* **`content`** (`RichText` - Lexical, Localized: `true`): เนื้อหาข่าวแบบ Rich Text
* **`coverImage`** (`Upload` -> `media` Collection): รูปภาพปกข่าวสาร

### 4.3 `media` (คลังเก็บสื่อและไฟล์เอกสาร)

* **`filename`** (`Text`, Required): ชื่อไฟล์สื่อ
* **`alt`** (`Text`, Required, Localized: `true`): ข้อความกำกับภาพ (Alternative Text)
* **`mimeType`** (`Text`, Required): ประเภท MIME Type ของไฟล์
* **`filesize`** (`Number`, Required): ขนาดไฟล์ (Bytes)
* **`sizes`** (`Group`): ไฟล์ย่อยที่ถูกแปลงขนาดโดย `sharp` (`thumbnail`, `card`, `desktop`)
* **`url`** (`Text`): Public Endpoint URL บน Cloudflare R2 / AWS S3 Storage

### 4.4 `ita-measures` (คลังจัดการข้อมูล ITA 41 ตัวชี้วัด OIT)

* **`itemCode`** (`Select`, Required, Unique): รหัสตัวชี้วัด (`o1` ถึง `o41`)
* **`title`** (`Text`, Required, Localized: `true`): หัวข้อตัวชี้วัด ITA
* **`categoryGroup`** (`Select`, Required): กลุ่มตัวชี้วัด (5 กลุ่มหลักตามเกณฑ์การประเมิน OIT)
* **`description`** (`RichText` - Lexical, Localized: `true`): รายละเอียดคำชี้แจงและแนวทาง
* **`documents`** (`Array`, Localized: `true`): รายการไฟล์เอกสารเผยแพร่สาธารณะ
* **`docName`** (`Text`, Required): ชื่อไฟล์/เอกสาร
* **`file`** (`Upload` -> `media` Collection): ไฟล์เอกสารแนบ
* **`externalUrl`** (`Text`): URL ลิงก์ภายนอกกรณีเปิดเผยผ่านเว็บไซต์อื่น



---

## 5. โครงสร้าง Globals สำหรับ Payload CMS

### 5.1 `site-settings` (การตั้งค่าทั่วไปของเว็บไซต์)

* **`siteName`** (`Text`, Localized: `true`): ชื่อองค์กร / ชื่อเว็บไซต์
* **`logo`** (`Upload` -> `media` Collection): โลโก้หลักขององค์กร
* **`contactInfo`** (`Group`, Localized: `true`): ข้อมูลการติดต่อ (ที่อยู่, เบอร์โทรศัพท์, อีเมล, แผนที่)
* **`socialLinks`** (`Array`): ลิงก์โซเชียลมีเดีย (Facebook, YouTube, Line OA)

### 5.2 `navigation` (เมนูนำทางหลักของเว็บไซต์)

* **`mainMenu`** (`Array`, Localized: `true`): โครงสร้างเมนูหลัก รองรับ Dropdown Sub-menus
* **`label`** (`Text`, Required): ข้อความบนเมนู
* **`type`** (`Select`): ประเภทลิงก์ (`page` / `custom`)
* **`page`** (`Relationship` -> `pages` Collection)
* **`url`** (`Text`)
* **`children`** (`Array`): เมนูย่อยระดับที่ 2



---

## 6. โครงสร้างรองรับหลายภาษา (Multi-Language TH/EN Localized Fields)

Payload CMS ใช้ฟีเจอร์ Native Field-Level Localization เพื่อจัดการเนื้อหา 2 ภาษา (`th` และ `en`) โดยมีมาตรฐานการกำหนดโครงสร้างและกลยุทธ์ Fallback ดังนี้:

### 6.1 ตารางสรุปการตั้งค่า Localized Fields

| Collection / Global | Localized Fields (`localized: true`) | Default Locale | Fallback Strategy |
| --- | --- | --- | --- |
| **`pages`** | `title`, `slug`, `layout` | `th` | Auto-fallback to `th` |
| **`posts`** | `title`, `slug`, `excerpt`, `content` | `th` | Auto-fallback to `th` |
| **`media`** | `alt` | `th` | Auto-fallback to `th` |
| **`ita-measures`** | `title`, `description`, `documents` | `th` | Auto-fallback to `th` |
| **`site-settings`** | `siteName`, `contactInfo` | `th` | Auto-fallback to `th` |
| **`navigation`** | `mainMenu` | `th` | Auto-fallback to `th` |

### 6.2 พฤติกรรมของ Locale Fallback Engine

1. เมื่อมีการร้องขอข้อมูลภาษาอังกฤษ (`locale=en`) แต่ Field นั้นไม่ได้ระบุข้อมูลภาษาอังกฤษไว้ ระบบจะดึงข้อมูลภาษาไทย (`locale=th`) มาแสดงผลแทนโดยอัตโนมัติ เพื่อป้องกันปัญหาหน้าเว็บว่างเปล่า
2. ข้อมูลการลงทะเบียนผู้ใช้งาน และข้อมูลยืนยันตัวตนใน Better Auth (`user`, `session`, `account`, `verification`) จะเก็บข้อมูลเป็นแบบ Global ไม่ขึ้นกับ Locale

---

## 7. เครื่องมือและคำสั่งสำหรับการจัดการ Schema (CLI & Migration Tools)

### 7.1 การสร้าง Better Auth Database Schema

หากมีการแก้ไขการตั้งค่า Better Auth ใน `src/lib/auth.ts` สามารถสั่งสร้างหรืออัปเดต Migration Schema ของฐานข้อมูลได้ด้วยคำสั่ง:

```bash
npm run auth:generate
# หรือ
npx auth@latest generate

```

### 7.2 การลงข้อมูลเริ่มต้นด้วย Seed Data Engine

สั่งรันสคริปต์เติมข้อมูลเริ่มต้น (Default Pages, Admin User, และ ITA 41 ตัวชี้วัด OIT) ลงในฐานข้อมูล:

```bash
npm run seed

```
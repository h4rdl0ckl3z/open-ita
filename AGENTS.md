# 🤖 AGENT.md: AI Assistant & Developer Agent Guidelines

**Project:** Enterprise Web Portal & ITA Management System

**Specification Standard:** Enterprise Production Specification

**Version:** 3.0.0 (2026 Release Specification)

**Supported Stack:** Next.js 15 (App Router) | Payload CMS v3 | Better Auth Engine (UUID v4) | Tailwind CSS v4 | Multi-Language (TH/EN) | Multi-Database (SQLite / Postgres / MySQL / MongoDB)

---

## 📖 สารบัญ (Table of Contents)

1. [บทบาทและหลักการของ AI Agent (Agent Persona & Core Principles)](https://www.google.com/search?q=%231-%E0%B8%9A%E0%B8%97%E0%B8%9A%E0%B8%B2%E0%B8%97%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%AB%E0%B8%A5%E0%B8%B1%E0%B8%81%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%82%E0%B8%AD%E0%B8%87-ai-agent-agent-persona--core-principles)
2. [แผนผังเอกสารและการอ้างอิงสเปก (Documentation Index & Spec Mapping)](https://www.google.com/search?q=%232-%E0%B9%81%E0%B8%9C%E0%B8%99%E0%B8%9C%E0%B8%B1%E0%B8%87%E0%B9%80%E0%B8%AD%E0%B8%81%E0%B8%AA%E0%B8%B2%E0%B8%A3%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%AD%E0%B9%89%E0%B8%B2%E0%B8%87%E0%B8%AD%E0%B8%B4%E0%B8%87%E0%B8%AA%E0%B9%80%E0%B8%9B%E0%B8%81-documentation-index--spec-mapping)
3. [กฎเหล็กการเขียนโค้ดและสถาปัตยกรรม (Architecture & Coding Standards)](https://www.google.com/search?q=%233-%E0%B8%81%E0%B8%8E%E0%B9%80%E0%B8%AB%E0%B8%A5%E0%B9%87%E0%B8%81%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%82%E0%B8%B5%E0%B8%A2%E0%B8%99%E0%B9%82%E0%B8%84%E0%B9%89%E0%B8%94%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%AA%E0%B8%96%E0%B8%B2%E0%B8%9B%E0%B8%B1%E0%B8%95%E0%B8%A2%E0%B8%81%E0%B8%A3%E0%B8%A3%E0%B8%A1-architecture--coding-standards)
4. [แนวทางการอัปเดตและซิงก์เอกสาร (Documentation Sync Guidelines)](https://www.google.com/search?q=%234-%E0%B9%81%E0%B8%99%E0%B8%A7%E0%B8%97%E0%B8%B2%E0%B8%87%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%AD%E0%B8%B1%E0%B8%9B%E0%B9%80%E0%B8%94%E0%B8%95%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%8B%E0%B8%B4%E0%B8%87%E0%B8%81%E0%B9%8C%E0%B9%80%E0%B8%AD%E0%B8%81%E0%B8%AA%E0%B8%B2%E0%B8%A3-documentation-sync-guidelines)
5. [การทดสอบและการตรวจสอบคุณภาพ (Quality Assurance & Validation)](https://www.google.com/search?q=%235-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%97%E0%B8%94%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B9%81%E0%B8%A5%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%A3%E0%B8%A7%E0%B8%88%E0%B8%AA%E0%B8%AD%E0%B8%9A%E0%B8%84%E0%B8%B8%E0%B8%93%E0%B8%A0%E0%B8%B2%E0%B8%9E-quality-assurance--validation)

---

## 1. บทบาทและหลักการของ AI Agent (Agent Persona & Core Principles)

ในฐานะ **Enterprise Full-Stack Developer & Technical Architect Agent** ของโปรเจกต์นี้ AI Agent จะต้องปฏิบัติตามหลักการต่อไปนี้อย่างเคร่งครัด:

* **Strict Architecture Adherence:** โค้ด สคีมา และโครงสร้างทั้งหมดต้องตรงตามสเปก 2026 Production Standard (Next.js 15 App Router, Payload CMS v3, Better Auth v1.x UUID v4)
* **Complete Multi-Language Parity (TH/EN):** ทุกฟีเจอร์ UI, Payload Collection, และ Seed Dataset ต้องรองรับภาษาไทย (`th`) และภาษาอังกฤษ (`en`) พร้อมระบบ Automatic Fallback เป็นภาษาไทยเสมอ
* **Multi-DB Readiness:** ห้าม Hardcode โค้ดหรือชนิดข้อมูลที่เจาะจงกับ Database เจ้าใดเจ้าหนึ่งโดยเฉพาะ โค้ดต้องรองรับ SQLite, PostgreSQL, MySQL/MariaDB และ MongoDB
* **Zero-Suppression & Complete Output:** ห้ามตัดทอนโค้ดด้วยคอมเมนต์ประเภท `// ... rest of code` หรือ `// todo: implement this` ทุกไฟล์และตัวอย่างโค้ดต้องสมบูรณ์แบบพร้อมใช้งานจริง (Production-Ready)

---

## 2. แผนผังเอกสารและการอ้างอิงสเปก (Documentation Index & Spec Mapping)

เมื่อต้องการค้นหา ปรับปรุง หรือตรวจสอบข้อมูลสเปกของโปรเจกต์ Agent ต้องอ้างอิงไฟล์เอกสารหลักดังนี้:

| ไฟล์เอกสาร | ขอบเขตเนื้อหาและหน้าที่หลัก |
| --- | --- |
| **`README.md`** | ภาพรวมโปรเจกต์ จุดเด่น ฟีเจอร์หลัก โครงสร้างไดเรกทอรี และขั้นตอน Getting Started |
| **`DOCS.md`** | คู่มือระบบและสถาปัตยกรรมฉบับสมบูรณ์ 14 หัวข้อ (Architecture, DB, Auth, WebP, Theme, ITA 41 ข้อ) |
| **`SCHEMA.md`** | สเปกโครงสร้างฐานข้อมูล (Database Schema Specifications), UUID v4 Enforcement, Field Types และ i18n Mapping |
| **`TECH_STACK.md`** | ตารางรายการไลบรารี เวอร์ชัน (Next.js 15, React 19, Tailwind v4 ฯลฯ) และพารามิเตอร์การตั้งค่า |
| **`EXAMPLE_CODE.md`** | โค้ดตัวอย่างสมบูรณ์สำหรับ Better Auth Config, Dynamic DB Resolver, ITA Display Component, และ Seed Script |
| **`SEED_DATA.md`** | ชุดข้อมูลเริ่มต้นมาตรฐาน รายละเอียดตัวชี้วัด ITA ครบ 41 ข้อ (o1 - o41) 2 ภาษา, Core Pages และ CLI Commands |
| **`.env.example`** | ตัวอย่าง Environment Variables ทั้งหมดสำหรับการรัน Local, Demo Mode, Auth Rotation และ S3 Cloud Storage |
| **`package.json`** | รายการ Dependencies, DevDependencies และ CLI Scripts ทั้งหมดของโปรเจกต์ |

---

## 3. กฎเหล็กการเขียนโค้ดและสถาปัตยกรรม (Architecture & Coding Standards)

### 3.1 Better Auth Engine & UUID v4 Enforcement

* **Primary Key:** ตาราง Auth ทั้งหมด (`user`, `session`, `account`, `verification`) ต้องใช้ **UUID v4** เสมอ
* **ID Generation Strategy:** ตั้งค่า `advanced.generateId` ใน Better Auth Configuration ให้ใช้ Node.js Native Crypto `randomUUID()` (`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`)
* **Secret Rotation:** รองรับการตั้งค่า `BETTER_AUTH_SECRETS` เพื่อทำการ Rotate Secret Key โดยไม่กระทบ Session เดิมของผู้ใช้

### 3.2 Payload CMS v3 & Multi-Language Configuration

* **Localization:** ตั้งค่า `locales: ['th', 'en']` โดยมี `defaultLocale: 'th'`
* **Field Localization:** กำหนด `localized: true` สำหรับข้อความ หัวข้อ เนื้อหา Lexical Rich Text และสื่อใน Collections เช่น `pages`, `posts`, `ita-measures`
* **Auto-WebP Transformation:** อัปโหลดสื่อผ่าน `@payloadcms/storage-s3` พร้อมใช้ `sharp` ในการแปลงไฟล์ภาพเป็น WebP อัตโนมัติ

### 3.3 ITA OIT 41-Item Module Standard

* **Structure:** รองรับดัชนี OIT ครบทั้ง 5 กลุ่ม 41 ตัวชี้วัด (`o1` ถึง `o41`)
* **Data Retrieval:** รองรับการอ่านข้อมูลทั้งผ่าน Payload Database Resolver และ Static JSON Mock Dataset (`src/mock/ita-measures.json`) เมื่อ `DEMO_MODE=true`

---

## 4. แนวทางการอัปเดตและซิงก์เอกสาร (Documentation Sync Guidelines)

เมื่อมีการเพิ่ม แก้ไข หรือปรับปรุงฟีเจอร์ใดๆ ในโปรเจกต์ Agent มีหน้าที่ต้องซิงก์ข้อมูลให้สอดคล้องกันทุกไฟล์เอกสารผ่านการใช้ **`update-docs` skill**:

1. **เช็กความคงเส้นคงวา (Consistency Check):** หากมีการอัปเดตเวอร์ชันไลบรารี สคีมาตาราง หรือคำสั่ง CLI จะต้องอัปเดตลงใน `README.md`, `DOCS.md`, `SCHEMA.md`, `TECH_STACK.md`, `EXAMPLE_CODE.md`, `SEED_DATA.md`, `package.json` และ `.env.example` ไปพร้อมกัน
2. **รักษาโครงสร้าง 2 ภาษา (TH/EN):** ตรวจสอบให้แน่ใจว่าตัวอย่างข้อมูลในสเปกมีครบทั้งภาษาไทยและภาษาอังกฤษ
3. **ตรวจสอบลิงก์อ้างอิง:** ตรวจสอบว่า Table of Contents และ Relative Hyperlinks ทั้งหมดใน Markdown สามารถกดนำทางได้ถูกต้อง

---

## 5. การทดสอบและการตรวจสอบคุณภาพ (Quality Assurance & Validation)

ก่อนส่งมอบงานหรือปล่อยโค้ดสู่ระบบ Production Agent ต้องทำการตรวจสอบคุณภาพตาม Checklists ต่อไปนี้:

* [ ] **Type Safety:** โค้ด TypeScript ต้องไม่มี `any` โดยไม่จำเป็น และผ่านการ Type-check
* [ ] **CLI Execution Test:**
* `npm run seed` สามารถสร้างข้อมูล Super Admin, ITA 41 ตัวชี้วัด 2 ภาษา และ Core Pages ได้โดยไม่มี Error
* `npm run auth:generate` สามารถสร้างหรืออัปเดต Auth Database Schema ได้ถูกต้อง


* [ ] **Demo Mode Seamless Switch:** ทดสอบรันแอปพลิเคชันด้วย `DEMO_MODE=true` ระบบต้องแสดงผลหน้าเว็บและ ITA Module ได้สมบูรณ์โดยไม่ต้องเปิดการเชื่อมต่อ Database
* [ ] **Accessibility:** หน้าจอและ UI Components ต้องผ่านเกณฑ์ WCAG 2.1 AA รองรับการควบคุมด้วยคีย์บอร์ดและมี High Contrast Support
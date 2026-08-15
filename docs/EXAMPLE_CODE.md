# 💻 EXAMPLE_CODE.md: Production Code Examples & Technical Reference

**Project:** Enterprise Web Portal & ITA Management System

**Specification Standard:** Enterprise Production Specification

**Version:** 3.0.0 (2026 Release Specification)

**Core Stack:** Payload CMS v3 | Better Auth Engine (Advanced UUID v4) | Next.js 15 (App Router) | Multi-Language (TH/EN)

---

## 📖 สารบัญ (Table of Contents)

1. [การตั้งค่า Better Auth Engine (UUID v4 & Multi-DB Adapters)](https://www.google.com/search?q=%231-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B8%84%E0%B9%88%E0%B8%B2-better-auth-engine-uuid-v4--multi-db-adapters)
2. [การตั้งค่า Payload CMS Dynamic DB Resolver](https://www.google.com/search?q=%232-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B8%84%E0%B9%88%E0%B8%B2-payload-cms-dynamic-db-resolver)
3. [การตั้งค่า Multi-Language (TH/EN) & Storage Config ใน Payload](https://www.google.com/search?q=%233-%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%95%E0%B8%B1%E0%B9%89%E0%B8%87%E0%B8%84%E0%B9%88%E0%B8%B2-multi-language-then--storage-config-%E0%B9%83%E0%B8%99-payload)
4. [ตัวอย่าง Collection Spec (`ita-measures.ts`) รองรับ Localized Fields](https://www.google.com/search?q=%234-%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%AD%E0%B8%A2%E0%B9%88%E0%B8%B2%E0%B8%87-collection-spec-ita-measurests-%E0%B8%A3%E0%B8%AD%E0%B8%87%E0%B8%A3%E0%B8%B1%E0%B8%9A-localized-fields)
5. [ตัวอย่าง Component แสดงผล ITA 41 ข้อ พร้อมสลับภาษา (TH/EN)](https://www.google.com/search?q=%235-%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%AD%E0%B8%A2%E0%B9%88%E0%B8%B2%E0%B8%87-component-%E0%B9%81%E0%B8%AA%E0%B8%94%E0%B8%87%E0%B8%9C%E0%B8%A5-ita-41-%E0%B8%82%E0%B9%89%E0%B8%AD-%E0%B8%9E%E0%B8%A3%E0%B9%89%E0%B8%AD%E0%B8%A1%E0%B8%AA%E0%B8%A5%E0%B8%B1%E0%B8%9A%E0%B8%A0%E0%B8%B2%E0%B8%A9%E0%B8%B2-then)
6. [ตัวอย่าง Seed Data Engine (`src/scripts/seed.ts`)](https://www.google.com/search?q=%236-%E0%B8%95%E0%B8%B1%E0%B8%A7%E0%B8%AD%E0%B8%A2%E0%B9%88%E0%B8%B2%E0%B8%87-seed-data-engine-srcscriptsseedts)

---

## 1. การตั้งค่า Better Auth Engine (UUID v4 & Multi-DB Adapters)

**File Path:** `src/lib/auth.ts`

ไฟล์คอนฟิกูเรชันสำหรับระบบยืนยันตัวตน Better Auth ที่มาพร้อมการบังคับใช้ UUID v4, Multi-DB Adapter, Secret Rotation และ Dynamic Base URL / Origins Security Guard

```typescript
import { betterAuth } from 'better-auth'
import { randomUUID } from 'crypto'

// Direct Database Adapters
import { mongodbAdapter } from 'better-auth/adapters/mongodb'
import { poolAdapter } from 'better-auth/adapters/pool' // for Postgres & MySQL/MariaDB
import { sqliteAdapter } from 'better-auth/adapters/sqlite'

// Dedicated Drivers
import { MongoClient } from 'mongodb'
import { Pool as PgPool } from 'pg'
import mysql from 'mysql2/promise'
import Database from 'better-sqlite3'

function getBetterAuthAdapter() {
  const dbType = process.env.DATABASE_TYPE || 'sqlite'
  const dbUri = process.env.DATABASE_URI || 'file:./payload.db'

  switch (dbType) {
    case 'postgres': {
      const pool = new PgPool({ connectionString: dbUri })
      return poolAdapter(pool, { provider: 'postgres' })
    }
    case 'mariadb':
    case 'mysql': {
      const pool = mysql.createPool(dbUri)
      return poolAdapter(pool, { provider: 'mysql' })
    }
    case 'mongodb': {
      const client = new MongoClient(dbUri)
      return mongodbAdapter(client.db())
    }
    case 'sqlite':
    default: {
      const filePath = dbUri.replace('file:', '')
      const db = new Database(filePath)
      return sqliteAdapter(db, { provider: 'sqlite' })
    }
  }
}

export const auth = betterAuth({
  appName: 'Enterprise Web Portal & ITA System',

  // Dynamic Base URL & Origin Security Options
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  basePath: '/api/auth',
  trustedOrigins: [
    process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    'https://*.example.com',
  ],

  // Primary Secret & Secret Rotation Support
  secret: process.env.BETTER_AUTH_SECRET,

  database: getBetterAuthAdapter(),

  // Advanced Custom ID Generation Engine (Enforces UUID v4 Globally)
  advanced: {
    generateId: () => {
      return randomUUID()
    },
  },

  // Security Options
  account: {
    encryptOAuthTokens: true,
    storeStateStrategy: 'database',
  },

  // Authentication Providers
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    },
  },
})

```

---

## 2. การตั้งค่า Payload CMS Dynamic DB Resolver

**File Path:** `src/lib/db.ts`

เอนจินสลับเปลี่ยนฐานข้อมูลแบบไดนามิกสำหรับ Payload CMS v3

```typescript
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'

export function getDatabaseAdapter() {
  const dbType = process.env.DATABASE_TYPE || 'sqlite'
  const dbUri = process.env.DATABASE_URI || 'file:./payload.db'

  switch (dbType) {
    case 'postgres':
    case 'mariadb':
    case 'mysql':
      return postgresAdapter({
        pool: {
          connectionString: dbUri,
        },
      })
    case 'mongodb':
      return mongooseAdapter({
        url: dbUri,
      })
    case 'sqlite':
    default:
      return sqliteAdapter({
        client: {
          url: dbUri,
        },
      })
  }
}

```

---

## 3. การตั้งค่า Multi-Language (TH/EN) & Storage Config ใน Payload

**File Path:** `payload.config.ts`

การตั้งค่า Payload CMS ที่บูรณาการ Multi-language (TH/EN), Cloudflare R2 / S3 Storage และ Lexical Editor

```typescript
import { buildConfig } from 'payload'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { getDatabaseAdapter } from './src/lib/db'

// Collections
import { Pages } from './src/collections/Pages'
import { Posts } from './src/collections/Posts'
import { Media } from './src/collections/Media'
import { ITAMeasures } from './src/collections/ITAMeasures'

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  secret: process.env.PAYLOAD_SECRET || 'DEFAULT_PAYLOAD_SECRET_KEY',
  
  // Database Adapter Integration
  db: getDatabaseAdapter(),

  // Multi-Language (TH/EN) Localization Engine
  localization: {
    locales: [
      { label: 'ภาษาไทย', code: 'th' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'th',
    fallback: true, // Auto Fallback to Thai when English is undefined
  },

  // Collections & Admin Setup
  collections: [Pages, Posts, Media, ITAMeasures],
  editor: lexicalEditor({}),

  // S3 / Cloudflare R2 Cloud Storage Plugin
  plugins: [
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.S3_BUCKET || 'ita-media',
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
        region: process.env.S3_REGION || 'auto',
        endpoint: process.env.S3_ENDPOINT || '',
      },
    }),
  ],
})

```

---

## 4. ตัวอย่าง Collection Spec (`ita-measures.ts`) รองรับ Localized Fields

**File Path:** `src/collections/ITAMeasures.ts`

โครงสร้าง Collection สำหรับจัดการข้อมูลการประเมินคุณธรรมและความโปร่งใส ITA 41 ข้อ (OIT) พร้อมรองรับ 2 ภาษา

```typescript
import type { CollectionConfig } from 'payload'

export const ITAMeasures: CollectionConfig = {
  slug: 'ita-measures',
  admin: {
    useAsTitle: 'itemCode',
    defaultColumns: ['itemCode', 'title', 'categoryGroup'],
  },
  fields: [
    {
      name: 'itemCode',
      type: 'select',
      required: true,
      unique: true,
      options: Array.from({ length: 41 }, (_, i) => ({
        label: `o${i + 1}`,
        value: `o${i + 1}`,
      })),
    },
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true, // TH/EN Support
    },
    {
      name: 'categoryGroup',
      type: 'select',
      required: true,
      options: [
        { label: '1. ข้อมูลพื้นฐานองค์กร (o1-o9)', value: 'group1' },
        { label: '2. การบริหารงานและงบประมาณ (o10-o17)', value: 'group2' },
        { label: '3. การบริหารและพัฒนาทรัพยากรบุคคล (o18-o24)', value: 'group3' },
        { label: '4. การจัดการเรื่องร้องเรียนและความโปร่งใส (o25-o33)', value: 'group4' },
        { label: '5. การป้องกันการทุจริตและประมวลจริยธรรม (o34-o41)', value: 'group5' },
      ],
    },
    {
      name: 'description',
      type: 'richText',
      localized: true, // TH/EN Support
    },
    {
      name: 'documents',
      type: 'array',
      localized: true, // TH/EN Support
      fields: [
        {
          name: 'docName',
          type: 'text',
          required: true,
        },
        {
          name: 'file',
          type: 'upload',
          relationTo: 'media',
        },
        {
          name: 'externalUrl',
          type: 'text',
        },
      ],
    },
  ],
}

```

---

## 5. ตัวอย่าง Component แสดงผล ITA 41 ข้อ พร้อมสลับภาษา (TH/EN)

**File Path:** `src/components/ITADisplayGrid.tsx`

React Server Component สำหรับดึงข้อมูลและแสดงผลรายการ ITA 41 ข้อ รองรับการเปลี่ยนสลับภาษา

```tsx
import React from 'react'

interface DocumentItem {
  docName: string
  externalUrl?: string
  file?: {
    url: string
  }
}

interface ITAMeasure {
  id: string
  itemCode: string
  title: string
  categoryGroup: string
  documents?: DocumentItem[]
}

interface Props {
  measures: ITAMeasure[]
  locale: 'th' | 'en'
}

export const ITADisplayGrid: React.FC<Props> = ({ measures, locale }) => {
  const labels = {
    th: {
      heading: 'ดัชนีการประเมิน ITA (OIT 41 ข้อ)',
      download: 'ดาวน์โหลดเอกสาร',
      noDocs: 'ไม่มีเอกสารแนบ',
    },
    en: {
      heading: 'ITA Assessment Index (OIT 41 Items)',
      download: 'Download Document',
      noDocs: 'No attachments available',
    },
  }

  const currentLabel = labels[locale] || labels.th

  return (
    <section className="py-8 px-4 max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        {currentLabel.heading}
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {measures.map((item) => (
          <div
            key={item.id || item.itemCode}
            className="p-5 border rounded-lg shadow-sm bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center space-x-3 mb-2">
              <span className="bg-blue-600 text-white font-mono text-sm px-2.5 py-1 rounded">
                {item.itemCode.toUpperCase()}
              </span>
              <h3 className="font-semibold text-lg text-gray-800 dark:text-gray-100">
                {item.title}
              </h3>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
              {item.documents && item.documents.length > 0 ? (
                <ul className="space-y-2">
                  {item.documents.map((doc, idx) => (
                    <li key={idx} className="flex justify-between items-center text-sm">
                      <span className="text-gray-600 dark:text-gray-300">{doc.docName}</span>
                      <a
                        href={doc.file?.url || doc.externalUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-500 hover:underline font-medium text-xs"
                      >
                        {currentLabel.download}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-gray-400 italic">{currentLabel.noDocs}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

```

---

## 6. ตัวอย่าง Seed Data Engine (`src/scripts/seed.ts`)

**File Path:** `src/scripts/seed.ts`

สคริปต์ CLI สำหรับลงข้อมูลเริ่มต้น (ITA 41 ตัวชี้วัด OIT และเนื้อหา 2 ภาษา) ลงในฐานข้อมูล

```typescript
import { getPayload } from 'payload'
import config from '../../payload.config'

async function runSeed() {
  console.log('🌱 Starting Seed Data Engine...')
  const payload = await getPayload({ config })

  // 1. Seed Initial Admin Account
  const adminEmail = 'admin@example.com'
  const existingUsers = await payload.find({
    collection: 'users' as any,
    where: { email: { equals: adminEmail } },
  })

  if (existingUsers.docs.length === 0) {
    console.log('👤 Creating initial admin user...')
    await payload.create({
      collection: 'users' as any,
      data: {
        email: adminEmail,
        password: 'AdminPassword123!',
        role: 'admin',
      },
    })
  }

  // 2. Seed Initial ITA Measures (o1 to o41)
  console.log('📋 Seeding ITA 41 Measures (OIT)...')
  const itaSampleData = [
    {
      itemCode: 'o1',
      categoryGroup: 'group1',
      titleTh: 'โครงสร้างและการจัดองค์กร',
      titleEn: 'Organization Structure and Setup',
    },
    {
      itemCode: 'o2',
      categoryGroup: 'group1',
      titleTh: 'ข้อมูลผู้บริหารองค์กร',
      titleEn: 'Executive Officers Information',
    },
    {
      itemCode: 'o3',
      categoryGroup: 'group1',
      titleTh: 'อำนาจหน้าที่ตามกฎหมาย',
      titleEn: 'Legal Powers and Duties',
    },
  ]

  for (const item of itaSampleData) {
    const existing = await payload.find({
      collection: 'ita-measures',
      where: { itemCode: { equals: item.itemCode } },
    })

    if (existing.docs.length === 0) {
      // Create Thai Version
      const created = await payload.create({
        collection: 'ita-measures',
        locale: 'th',
        data: {
          itemCode: item.itemCode,
          categoryGroup: item.categoryGroup,
          title: item.titleTh,
        },
      })

      // Update English Version
      await payload.update({
        collection: 'ita-measures',
        id: created.id,
        locale: 'en',
        data: {
          title: item.titleEn,
        },
      })
      console.log(`  └─ Seeded measure [${item.itemCode.toUpperCase()}] TH/EN`)
    }
  }

  console.log('✅ Seed completed successfully!')
  process.exit(0)
}

runSeed().catch((err) => {
  console.error('❌ Seed execution failed:', err)
  process.exit(1)
})

```
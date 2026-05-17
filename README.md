# Job Applicant Management System

ระบบจัดการผู้สมัครงาน สร้างด้วย Next.js + Google Apps Script + Google Sheets

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | Next.js 16, React 19, TypeScript  |
| Styling  | Tailwind CSS v4                   |
| Backend  | Google Apps Script (GAS)          |
| Database | Google Sheets                     |
| Deploy   | Vercel                            |

## Features

- **Applicant List** — แสดงรายการผู้สมัครพร้อม Name, Email, Phone, Position, Status, Created At
- **Create** — เพิ่มผู้สมัครใหม่พร้อม validation (required fields, email format, phone digits)
- **Update** — แก้ไขข้อมูลและเปลี่ยน status ตาม flow ที่กำหนด
- **Delete** — ลบพร้อม confirm dialog
- **Duplicate Check** — ป้องกัน email หรือ phone ซ้ำ (ทำทั้ง frontend + backend)
- **Status Flow** — Applied → Interview → Passed/Rejected (ป้องกันย้อนกลับผิด flow)
- **Search** — ค้นหาตามชื่อ
- **Filter** — กรองตาม status
- **Sort** — เรียงตาม created date (newest/oldest)
- **Pagination** — 10 รายการต่อหน้า

## Project Structure

```
src/
├── app/
│   ├── applicants/page.tsx   # Main page
│   ├── layout.tsx
│   └── page.tsx              # Redirect → /applicants
├── components/
│   ├── applicants/
│   │   ├── ApplicantForm.tsx  # Create/Edit form
│   │   ├── ApplicantRow.tsx   # Table row
│   │   ├── ApplicantTable.tsx # Table wrapper
│   │   └── StatusBadge.tsx    # Status pill
│   └── ui/
│       ├── FilterSort.tsx     # Status filter + sort dropdown
│       ├── Modal.tsx          # Reusable modal
│       ├── Pagination.tsx     # Page navigation
│       └── SearchBar.tsx      # Search input
├── hook/
│   └── useApplicants.ts      # Data fetching + state management
├── services/
│   └── applicantService.ts   # API calls to GAS
├── types/
│   └── applicant.ts          # TypeScript interfaces
└── utils/
    ├── statusFlow.ts          # Status transition logic
    └── validators.ts          # Form validation
gas/
└── Code.gs                   # Google Apps Script backend
```

## วิธีติดตั้งและรัน

### 1. Clone และติดตั้ง dependencies

```bash
git clone <repo-url>
cd job-applicant-frontend
npm install
```

### 2. ตั้งค่า Google Sheets + GAS

1. สร้าง Google Spreadsheet ใหม่
2. ไปที่ **Extensions → Apps Script**
3. วางโค้ดจาก `gas/Code.gs` ลงใน editor
4. กด **Deploy → New deployment**
   - Type: **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy **Deployment URL** ที่ได้

### 3. ตั้งค่า Environment Variable

```bash
cp .env.local.example .env.local
```

แก้ไข `.env.local`:
```
NEXT_PUBLIC_GAS_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

### 4. รัน Development Server

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

## วิธี Deploy บน Vercel

1. Push code ขึ้น GitHub
2. ไปที่ [vercel.com](https://vercel.com) → Import project
3. เพิ่ม Environment Variable: `NEXT_PUBLIC_GAS_URL`
4. Deploy

## Google Sheets Structure

| Column     | Type   | Description              |
|------------|--------|--------------------------|
| id         | string | UUID (auto-generated)    |
| name       | string | ชื่อผู้สมัคร              |
| phone      | string | เบอร์โทร 9-10 หลัก       |
| email      | string | อีเมล (unique)           |
| position   | string | ตำแหน่งที่สมัคร           |
| status     | string | Applied/Interview/Passed/Rejected |
| note       | string | หมายเหตุ (optional)      |
| created_at | string | ISO 8601 timestamp       |

## Status Flow

```
Applied → Interview → Passed
                    → Rejected
```

การเปลี่ยน status ย้อนกลับจะถูกบล็อกทั้ง frontend และ backend

// src/services/applicantService.ts

import {
  Applicant,
  CreateApplicantDTO,
  UpdateApplicantDTO,
  ApiResponse,
} from '@/types/applicant'

// เรียกผ่าน Next.js API proxy (/api/gas) เพื่อหลีกเลี่ยง CORS
// server-side proxy จะส่งต่อไปยัง GAS_URL จริงๆ
const PROXY_URL = '/api/gas'

// ── Helper ───────────────────────────────────────────────────

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    const data = await res.json()

    if (!res.ok) {
      return { success: false, error: data?.error || 'Request failed' }
    }

    // GAS อาจส่ง { error: '...' } กลับมาพร้อม status 200
    if (data?.error) {
      return { success: false, error: data.error }
    }

    return { success: true, data }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Network error',
    }
  }
}

// ── API Functions ─────────────────────────────────────────────

// GET - ดึงรายการทั้งหมด
export async function getApplicants(): Promise<ApiResponse<Applicant[]>> {
  return request<Applicant[]>(`${PROXY_URL}?action=getAll`)
}

// GET - ดึงรายการเดียว
export async function getApplicantById(
  id: string
): Promise<ApiResponse<Applicant>> {
  return request<Applicant>(`${PROXY_URL}?action=getById&id=${encodeURIComponent(id)}`)
}

// POST - สร้างใหม่
export async function createApplicant(
  payload: CreateApplicantDTO
): Promise<ApiResponse<Applicant>> {
  return request<Applicant>(PROXY_URL, {
    method: 'POST',
    body: JSON.stringify({ action: 'create', ...payload }),
  })
}

// PUT - อัปเดต (GAS ไม่รอง PUT จริง ใช้ POST + action แทน)
export async function updateApplicant(
  payload: UpdateApplicantDTO
): Promise<ApiResponse<Applicant>> {
  return request<Applicant>(PROXY_URL, {
    method: 'POST',
    body: JSON.stringify({ action: 'update', ...payload }),
  })
}

// DELETE - ลบ (GAS ไม่รอง DELETE จริง ใช้ POST + action แทน)
export async function deleteApplicant(
  id: string
): Promise<ApiResponse<null>> {
  return request<null>(PROXY_URL, {
    method: 'POST',
    body: JSON.stringify({ action: 'delete', id }),
  })
}
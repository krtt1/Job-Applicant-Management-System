// src/hook/useApplicants.ts
'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Applicant,
  ApplicantFilters,
  CreateApplicantDTO,
  UpdateApplicantDTO,
} from '@/types/applicant'
import {
  getApplicants,
  createApplicant,
  updateApplicant,
  deleteApplicant,
} from '@/services/applicantService'
import { validateTransition } from '@/utils/statusFlow'

const PAGE_SIZE = 10

export function useApplicants() {
  const [applicants, setApplicants] = useState<Applicant[]>([])

  // แยก loading state ออกเป็น 2 ตัว
  // fetchLoading → แสดง skeleton ทั้งตาราง (ตอนโหลดครั้งแรก)
  // mutating     → แสดง loading บนปุ่มใน modal เท่านั้น ไม่ทำให้ตาราง flicker
  const [fetchLoading, setFetchLoading] = useState(false)
  const [mutating, setMutating] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  const [filters, setFilters] = useState<ApplicantFilters>({
    search: '',
    status: 'All',
    sortOrder: 'desc',
  })

  // ── Fetch all ─────────────────────────────────────────────
  const fetchApplicants = useCallback(async () => {
    setFetchLoading(true)
    setError(null)
    const res = await getApplicants()
    if (res.success && res.data) {
      setApplicants(res.data)
    } else {
      setError(res.error || 'Failed to load applicants')
    }
    setFetchLoading(false)
  }, [])

  useEffect(() => {
    fetchApplicants()
  }, [fetchApplicants])

  // ── Client-side filter + sort + paginate ──────────────────
  // ทำงานบน applicants ทั้งหมดที่ fetch มา ไม่ต้องเรียก API ซ้ำ
  const filtered = useMemo(() => {
    let list = [...applicants]

    if (filters.search.trim()) {
      const q = filters.search.toLowerCase()
      list = list.filter((a) => a.name.toLowerCase().includes(q))
    }

    if (filters.status !== 'All') {
      list = list.filter((a) => a.status === filters.status)
    }

    list.sort((a, b) => {
      const diff =
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      return filters.sortOrder === 'desc' ? -diff : diff
    })

    return list
  }, [applicants, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, currentPage])

  // Reset หน้าเมื่อ filter เปลี่ยน
  useEffect(() => {
    setCurrentPage(1)
  }, [filters])

  // ── Create ────────────────────────────────────────────────
  const addApplicant = useCallback(
    async (payload: CreateApplicantDTO): Promise<string | null> => {
      setMutating(true)
      const res = await createApplicant(payload)
      setMutating(false)
      if (res.success && res.data) {
        // เพิ่มเข้า local state โดยตรง ไม่ต้อง refetch ทั้งหมด
        setApplicants((prev) => [...prev, res.data!])
        return null
      }
      return res.error || 'Failed to create applicant'
    },
    []
  )

  // ── Update ────────────────────────────────────────────────
  const editApplicant = useCallback(
    async (payload: UpdateApplicantDTO): Promise<string | null> => {
      // ตรวจ status transition ฝั่ง client ก่อน เพื่อ UX ที่เร็วขึ้น
      // (GAS ก็ตรวจซ้ำอีกรอบเป็น double validation)
      if (payload.status) {
        const current = applicants.find((a) => a.id === payload.id)
        if (current && current.status !== payload.status) {
          const check = validateTransition(current.status, payload.status)
          if (!check.valid) return check.message || 'Invalid status transition'
        }
      }

      setMutating(true)
      const res = await updateApplicant(payload)
      setMutating(false)
      if (res.success && res.data) {
        setApplicants((prev) =>
          prev.map((a) => (a.id === res.data!.id ? res.data! : a))
        )
        return null
      }
      return res.error || 'Failed to update applicant'
    },
    [applicants]
  )

  // ── Delete ────────────────────────────────────────────────
  const removeApplicant = useCallback(
    async (id: string): Promise<string | null> => {
      setMutating(true)
      const res = await deleteApplicant(id)
      setMutating(false)
      if (res.success) {
        setApplicants((prev) => prev.filter((a) => a.id !== id))
        return null
      }
      return res.error || 'Failed to delete applicant'
    },
    []
  )

  return {
    applicants: paginated,
    totalApplicants: filtered.length,
    loading: fetchLoading,   // ใช้กับ table skeleton
    mutating,                // ใช้กับปุ่มใน modal
    error,
    currentPage,
    totalPages,
    setCurrentPage,
    filters,
    setFilters,
    fetchApplicants,
    addApplicant,
    editApplicant,
    removeApplicant,
  }
}

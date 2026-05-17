// src/components/applicants/ApplicantForm.tsx
'use client'

import { useState } from 'react'
import {
  Applicant,
  CreateApplicantDTO,
  UpdateApplicantDTO,
  ApplicantStatus,
} from '@/types/applicant'
import { validateCreateForm, validateUpdateForm, FormErrors } from '@/utils/validators'
import { getAllowedNextStatuses } from '@/utils/statusFlow'

interface ApplicantFormProps {
  mode: 'create' | 'edit'
  initialData?: Applicant
  onSubmit: (data: CreateApplicantDTO | UpdateApplicantDTO) => Promise<string | null>
  onCancel: () => void
}

const EMPTY_FORM: CreateApplicantDTO = {
  name: '',
  phone: '',
  email: '',
  position: '',
  note: '',
}

export default function ApplicantForm({
  mode,
  initialData,
  onSubmit,
  onCancel,
}: ApplicantFormProps) {
  const [form, setForm] = useState<CreateApplicantDTO>(
    initialData
      ? {
          name:     initialData.name,
          phone:    initialData.phone,
          email:    initialData.email,
          position: initialData.position,
          note:     initialData.note ?? '',
        }
      : EMPTY_FORM
  )

  const [status, setStatus] = useState<ApplicantStatus>(
    initialData?.status ?? 'Applied'
  )
  const [errors, setErrors]           = useState<FormErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [submitting, setSubmitting]   = useState(false)

  // สร้าง list status ที่เลือกได้: ค่าปัจจุบัน + ที่เปลี่ยนได้ตาม flow
  const allowedStatuses: ApplicantStatus[] = initialData
    ? [initialData.status, ...getAllowedNextStatuses(initialData.status)]
    : ['Applied']

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    // ล้าง error ของ field นั้นทันทีที่ user แก้ไข
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name as keyof FormErrors]
        return next
      })
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setServerError(null)

    // Client-side validation ก่อนส่ง API
    const validationErrors =
      mode === 'create'
        ? validateCreateForm(form)
        : validateUpdateForm({ id: initialData!.id, ...form, status })

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)

    const payload =
      mode === 'create'
        ? form
        : { id: initialData!.id, ...form, status }

    const err = await onSubmit(payload)

    // ถ้า submit สำเร็จ parent จะปิด modal เอง
    // ถ้าไม่สำเร็จ reset submitting เพื่อให้กดได้อีก
    if (err) {
      setSubmitting(false)
      setServerError(err)
    }
    // ไม่ reset submitting เมื่อสำเร็จ เพราะ modal กำลังจะปิด
    // ป้องกัน double-submit ระหว่างที่ modal กำลัง unmount
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {/* Server / API error */}
      {serverError && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400"
        >
          {serverError}
        </div>
      )}

      {/* Name */}
      <div>
        <label
          htmlFor="name"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Name <span className="text-red-500" aria-hidden>*</span>
        </label>
        <input
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          autoComplete="name"
          className={inputClass(!!errors.name)}
          placeholder="Full name"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-500">{errors.name}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Email <span className="text-red-500" aria-hidden>*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          className={inputClass(!!errors.email)}
          placeholder="email@example.com"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-500">{errors.email}</p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label
          htmlFor="phone"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Phone <span className="text-red-500" aria-hidden>*</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          autoComplete="tel"
          className={inputClass(!!errors.phone)}
          placeholder="0812345678"
        />
        {errors.phone && (
          <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
        )}
      </div>

      {/* Position */}
      <div>
        <label
          htmlFor="position"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Position <span className="text-red-500" aria-hidden>*</span>
        </label>
        <input
          id="position"
          name="position"
          value={form.position}
          onChange={handleChange}
          className={inputClass(!!errors.position)}
          placeholder="e.g. Frontend Developer"
        />
        {errors.position && (
          <p className="mt-1 text-xs text-red-500">{errors.position}</p>
        )}
      </div>

      {/* Status — แสดงเฉพาะ edit mode */}
      {mode === 'edit' && (
        <div>
          <label
            htmlFor="status"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ApplicantStatus)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50"
          >
            {allowedStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {allowedStatuses.length === 1 && (
            <p className="mt-1 text-xs text-zinc-400">
              No further status transitions available
            </p>
          )}
        </div>
      )}

      {/* Note */}
      <div>
        <label
          htmlFor="note"
          className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
        >
          Note
        </label>
        <textarea
          id="note"
          name="note"
          value={form.note}
          onChange={handleChange}
          rows={3}
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50"
          placeholder="Optional notes..."
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting
            ? 'Saving...'
            : mode === 'create'
            ? 'Add Applicant'
            : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

// ── Style helper ──────────────────────────────────────────────
function inputClass(hasError: boolean) {
  return [
    'w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1',
    hasError
      ? 'border-red-400 focus:ring-red-400'
      : 'border-zinc-300 focus:border-blue-500 focus:ring-blue-500',
    'dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50',
  ].join(' ')
}

// src/types/applicant.ts
export type ApplicantStatus = 'Applied' | 'Interview' | 'Passed' | 'Rejected'

export interface Applicant {
  id: string
  name: string
  phone: string
  email: string
  position: string
  status: ApplicantStatus
  note?: string
  created_at: string
}

export interface CreateApplicantDTO {
  name: string
  phone: string
  email: string
  position: string
  note?: string
}

export interface UpdateApplicantDTO {
  id: string
  name?: string
  phone?: string
  email?: string
  position?: string
  status?: ApplicantStatus
  note?: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface ApplicantFilters {
  search: string
  status: ApplicantStatus | 'All'
  sortOrder: 'asc' | 'desc'
}
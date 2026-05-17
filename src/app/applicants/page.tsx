// src/app/applicants/page.tsx
'use client'

import { useState } from 'react'
import { Applicant, CreateApplicantDTO, UpdateApplicantDTO } from '@/types/applicant'
import { useApplicants } from '@/hook/useApplicants'
import ApplicantTable from '@/components/applicants/ApplicantTable'
import ApplicantForm from '@/components/applicants/ApplicantForm'
import Modal from '@/components/ui/Modal'
import SearchBar from '@/components/ui/SearchBar'
import FilterSort from '@/components/ui/FilterSort'
import Pagination from '@/components/ui/Pagination'

type ModalMode = 'create' | 'edit' | 'delete' | null

export default function ApplicantsPage() {
  const {
    applicants,
    totalApplicants,
    loading,
    error,
    currentPage,
    totalPages,
    setCurrentPage,
    filters,
    setFilters,
    addApplicant,
    editApplicant,
    removeApplicant,
  } = useApplicants()

  const [modalMode, setModalMode] = useState<ModalMode>(null)
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // ── Modal helpers ────────────────────────────────────────────
  function openCreate() {
    setSelectedApplicant(null)
    setModalMode('create')
  }

  function openEdit(applicant: Applicant) {
    setSelectedApplicant(applicant)
    setModalMode('edit')
  }

  function openDelete(applicant: Applicant) {
    setSelectedApplicant(applicant)
    setDeleteError(null)
    setModalMode('delete')
  }

  function closeModal() {
    setModalMode(null)
    setSelectedApplicant(null)
    setDeleteError(null)
  }

  // ── Submit handlers ──────────────────────────────────────────
  async function handleCreate(data: CreateApplicantDTO | UpdateApplicantDTO) {
    const err = await addApplicant(data as CreateApplicantDTO)
    if (!err) closeModal()
    return err
  }

  async function handleEdit(data: CreateApplicantDTO | UpdateApplicantDTO) {
    const err = await editApplicant(data as UpdateApplicantDTO)
    if (!err) closeModal()
    return err
  }

  async function handleDelete() {
    if (!selectedApplicant) return
    setDeleting(true)
    setDeleteError(null)
    const err = await removeApplicant(selectedApplicant.id)
    setDeleting(false)
    if (err) {
      setDeleteError(err)
    } else {
      closeModal()
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Job Applicants
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Manage and track all job applications
            </p>
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Applicant
          </button>
        </div>

        {/* Global error */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Search + Filter */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={filters.search}
            onChange={(v) => setFilters({ ...filters, search: v })}
          />
          <FilterSort filters={filters} onChange={setFilters} />
        </div>

        {/* Table */}
        <ApplicantTable
          applicants={applicants}
          loading={loading}
          onEdit={openEdit}
          onDelete={openDelete}
        />

        {/* Pagination */}
        <div className="mt-4">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={totalApplicants}
          />
        </div>
      </div>

      {/* Create Modal */}
      <Modal isOpen={modalMode === 'create'} onClose={closeModal} title="Add New Applicant">
        <ApplicantForm
          mode="create"
          onSubmit={handleCreate}
          onCancel={closeModal}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={modalMode === 'edit'} onClose={closeModal} title="Edit Applicant">
        {selectedApplicant && (
          <ApplicantForm
            mode="edit"
            initialData={selectedApplicant}
            onSubmit={handleEdit}
            onCancel={closeModal}
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={modalMode === 'delete'} onClose={closeModal} title="Delete Applicant">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-50">
              {selectedApplicant?.name}
            </span>
            ? This action cannot be undone.
          </p>

          {deleteError && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">
              {deleteError}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              onClick={closeModal}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

import { PageHeader } from '../../shared/components'
import { BarChart3, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button, Modal } from '../../shared/components'
import { RentalFormPanel, RentalsReportModal, RentalsTable } from './components'
import { useRentals } from './hooks'

export function RentalsPage() {
  const {
    clients,
    closeEditRental,
    deletingId,
    editError,
    editFormData,
    editingRental,
    error,
    formData,
    isSubmitting,
    refreshRentals,
    removeRental,
    rentals,
    openEditRental,
    openReturnRental,
    submitEditedRental,
    submitRental,
    successMessage,
    updateEditFormField,
    updateFormField,
    vehicles,
  } = useRentals()
  const [isReportOpen, setIsReportOpen] = useState(false)

  return (
    <div className="page-stack">
      <PageHeader
        actions={(
          <div className="page-actions">
            <Button icon={<RefreshCw size={16} />} onClick={refreshRentals} variant="secondary">Atualizar</Button>
            <Button icon={<BarChart3 size={16} />} onClick={() => setIsReportOpen(true)}>Relatorio</Button>
          </div>
        )}
        eyebrow="Operacao"
        subtitle="Registre retiradas, acompanhe alugueis ativos e finalize devolucoes."
        title="Alugueis"
      />
      <section className="split-view split-view--wide-table">
        <div className="content-card">
          <RentalsTable
            deletingId={deletingId}
            onDelete={removeRental}
            onEdit={openEditRental}
            onReturn={openReturnRental}
            rentals={rentals}
          />
        </div>
        <RentalFormPanel
          clients={clients}
          error={error}
          formData={formData}
          isSubmitting={isSubmitting}
          onChange={updateFormField}
          onSubmit={submitRental}
          successMessage={successMessage}
          vehicles={vehicles}
        />
      </section>
      <Modal className="modal-panel--compact" isOpen={editingRental !== null} onClose={closeEditRental} title="Editar aluguel">
        <RentalFormPanel
          className="form-panel--modal"
          clients={clients}
          error={editError}
          formData={editFormData}
          isSubmitting={isSubmitting}
          onChange={updateEditFormField}
          onSubmit={submitEditedRental}
          selectedVehicleLabel={editingRental ? `${editingRental.vehicle} - ${editingRental.plate}` : undefined}
          successMessage=""
          title="Editar aluguel"
          vehicles={vehicles}
        />
      </Modal>
      <RentalsReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} rentals={rentals} />
    </div>
  )
}

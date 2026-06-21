import { BarChart3, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button, Modal, PageHeader } from '../../shared/components'
import { SaleFormPanel, SalesReportModal, SalesTable } from './components'
import { useSales } from './hooks'

export function SalesPage() {
  const {
    clients,
    closeEditSale,
    deletingId,
    editError,
    editFormData,
    editingSale,
    error,
    formData,
    isSubmitting,
    refreshSales,
    removeSale,
    sales,
    openEditSale,
    submitEditedSale,
    submitSale,
    successMessage,
    updateEditFormField,
    updateFormField,
    vehicles,
  } = useSales()
  const [isReportOpen, setIsReportOpen] = useState(false)

  return (
    <div className="page-stack">
      <PageHeader
        actions={(
          <div className="page-actions">
            <Button icon={<RefreshCw size={16} />} onClick={refreshSales} variant="secondary">Atualizar</Button>
            <Button icon={<BarChart3 size={16} />} onClick={() => setIsReportOpen(true)}>Relatorio</Button>
          </div>
        )}
        eyebrow="Comercial"
        subtitle="Registre vendas e acompanhe forma de pagamento, cliente e veiculo vendido."
        title="Vendas"
      />
      <section className="split-view split-view--wide-table">
        <div className="content-card">
          <SalesTable deletingId={deletingId} onDelete={removeSale} onEdit={openEditSale} sales={sales} />
        </div>
        <SaleFormPanel
          clients={clients}
          error={error}
          formData={formData}
          isSubmitting={isSubmitting}
          onChange={updateFormField}
          onSubmit={submitSale}
          successMessage={successMessage}
          vehicles={vehicles}
        />
      </section>
      <Modal className="modal-panel--compact" isOpen={editingSale !== null} onClose={closeEditSale} title="Editar venda">
        <SaleFormPanel
          className="form-panel--modal"
          clients={clients}
          error={editError}
          formData={editFormData}
          isSubmitting={isSubmitting}
          onChange={updateEditFormField}
          onSubmit={submitEditedSale}
          selectedVehicleLabel={editingSale ? `${editingSale.vehicle} - ${editingSale.plate}` : undefined}
          successMessage=""
          title="Editar venda"
          vehicles={vehicles}
        />
      </Modal>
      <SalesReportModal isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} sales={sales} />
    </div>
  )
}

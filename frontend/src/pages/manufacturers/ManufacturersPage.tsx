import { RefreshCw } from 'lucide-react'
import { Button, Modal, PageHeader } from '../../shared/components'
import { ManufacturerFormPanel, ManufacturersTable } from './components'
import { useManufacturers } from './hooks'

export function ManufacturersPage() {
  const {
    closeEditManufacturer,
    country,
    deletingId,
    editCountry,
    editError,
    editingManufacturer,
    editName,
    error,
    isSubmitting,
    manufacturers,
    name,
    refreshManufacturers,
    removeManufacturer,
    setCountry,
    setEditCountry,
    setEditName,
    setName,
    openEditManufacturer,
    submitEditedManufacturer,
    submitManufacturer,
    successMessage,
  } = useManufacturers()

  return (
    <div className="page-stack">
      <PageHeader
        actions={<Button icon={<RefreshCw size={16} />} onClick={refreshManufacturers} variant="secondary">Atualizar</Button>}
        eyebrow="Cadastro base"
        subtitle="Organize os fabricantes usados no cadastro da frota."
        title="Fabricantes"
      />
      <section className="split-view">
        <div className="content-card">
          <ManufacturersTable
            deletingId={deletingId}
            manufacturers={manufacturers}
            onDelete={removeManufacturer}
            onEdit={openEditManufacturer}
          />
        </div>
        <ManufacturerFormPanel
          country={country}
          error={error}
          isSubmitting={isSubmitting}
          name={name}
          onCountryChange={setCountry}
          onNameChange={setName}
          onSubmit={submitManufacturer}
          successMessage={successMessage}
        />
      </section>
      <Modal className="modal-panel--compact" isOpen={editingManufacturer !== null} onClose={closeEditManufacturer} title="Editar fabricante">
        <ManufacturerFormPanel
          className="form-panel--modal"
          country={editCountry}
          error={editError}
          isSubmitting={isSubmitting}
          name={editName}
          onCountryChange={setEditCountry}
          onNameChange={setEditName}
          onSubmit={submitEditedManufacturer}
          successMessage=""
          title="Editar fabricante"
        />
      </Modal>
    </div>
  )
}

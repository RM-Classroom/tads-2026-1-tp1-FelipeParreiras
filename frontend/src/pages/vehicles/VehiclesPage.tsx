import { Plus, RefreshCw } from 'lucide-react'
import { Button, PageHeader } from '../../shared/components'
import { VehicleCreateModal, VehicleEditModal, VehicleFilters, VehiclesGrid } from './components'
import { useVehicles } from './hooks'

export function VehiclesPage() {
  const {
    clearFilters,
    closeCreateModal,
    closeEditModal,
    createImageFile,
    editError,
    editFormData,
    editImageFile,
    editingVehicle,
    error,
    filters,
    formData,
    isCreateOpen,
    isLoading,
    isSubmitting,
    manufacturers,
    openCreateModal,
    openEditModal,
    refreshVehicles,
    removeEditingVehicleImage,
    setCreateImageFile,
    setEditImageFile,
    submitVehicle,
    submitEditedVehicle,
    updateEditFormField,
    updateFilter,
    updateFormField,
    uploadEditingVehicleImage,
    vehicles,
  } = useVehicles()

  return (
    <div className="page-stack">
      <PageHeader
        actions={(
          <div className="page-actions">
            <Button icon={<RefreshCw size={16} />} onClick={refreshVehicles} variant="secondary">Atualizar</Button>
            <Button icon={<Plus size={16} />} onClick={openCreateModal}>Novo veiculo</Button>
          </div>
        )}
        eyebrow="Frota"
        subtitle="Controle os carros disponiveis para aluguel, venda ou ja vinculados a uma operacao."
        title="Veiculos"
      />
      <VehicleFilters
        filters={filters}
        manufacturers={manufacturers}
        onChange={updateFilter}
        onClear={clearFilters}
      />
      {isLoading && <p className="helper-text">Carregando veiculos...</p>}
      {error && <p className="form-error">{error}</p>}
      {!isLoading && !error && vehicles.length === 0 && (
        <p className="helper-text">Nenhum veiculo encontrado para os filtros atuais.</p>
      )}
      <VehiclesGrid onEdit={openEditModal} vehicles={vehicles} />
      <VehicleCreateModal
        error={error}
        formData={formData}
        imageFile={createImageFile}
        isOpen={isCreateOpen}
        isSubmitting={isSubmitting}
        manufacturers={manufacturers}
        onChange={updateFormField}
        onClose={closeCreateModal}
        onImageChange={setCreateImageFile}
        onSubmit={submitVehicle}
      />
      <VehicleEditModal
        error={editError}
        formData={editFormData}
        imageFile={editImageFile}
        isOpen={editingVehicle !== null}
        isSubmitting={isSubmitting}
        manufacturers={manufacturers}
        onChange={updateEditFormField}
        onClose={closeEditModal}
        onImageChange={setEditImageFile}
        onImageDelete={removeEditingVehicleImage}
        onImageUpload={uploadEditingVehicleImage}
        onSubmit={submitEditedVehicle}
        vehicle={editingVehicle}
      />
    </div>
  )
}

import { ImagePlus, Save, Trash2, Upload } from 'lucide-react'
import { Button, Modal } from '../../../shared/components'
import type { Manufacturer } from '../../manufacturers/models'
import type { Vehicle, VehicleFormData } from '../models'

type VehicleEditModalProps = {
  error: string
  formData: VehicleFormData
  imageFile: File | null
  isOpen: boolean
  isSubmitting: boolean
  manufacturers: Manufacturer[]
  onChange: <Field extends keyof VehicleFormData>(field: Field, value: VehicleFormData[Field]) => void
  onClose: () => void
  onImageChange: (file: File | null) => void
  onImageDelete: (imageId: number) => void
  onImageUpload: (main?: boolean) => void
  onSubmit: () => void
  vehicle: Vehicle | null
}

export function VehicleEditModal({
  error,
  formData,
  imageFile,
  isOpen,
  isSubmitting,
  manufacturers,
  onChange,
  onClose,
  onImageChange,
  onImageDelete,
  onImageUpload,
  onSubmit,
  vehicle,
}: VehicleEditModalProps) {
  return (
    <Modal className="modal-panel--compact" isOpen={isOpen} onClose={onClose} title="Editar veiculo">
      <aside className="form-panel form-panel--modal">
        <label>Modelo<input onChange={(event) => onChange('model', event.target.value)} placeholder="Ex.: Onix LT 1.0" value={formData.model} /></label>
        <label>Placa<input onChange={(event) => onChange('plate', event.target.value)} placeholder="ABC1D23" value={formData.plate} /></label>
        <label>
          Fabricante
          <select onChange={(event) => onChange('manufacturerId', event.target.value)} value={formData.manufacturerId}>
            <option value="">Selecione</option>
            {manufacturers.map((manufacturer) => <option key={manufacturer.id} value={manufacturer.id}>{manufacturer.name}</option>)}
          </select>
        </label>
        <div className="form-row">
          <label>Ano<input onChange={(event) => onChange('year', event.target.value)} placeholder="2024" type="number" value={formData.year} /></label>
          <label>Quilometragem<input onChange={(event) => onChange('mileage', event.target.value)} placeholder="0" type="number" value={formData.mileage} /></label>
        </div>
        <label>Preco de venda<input onChange={(event) => onChange('salePrice', event.target.value)} placeholder="0" type="number" value={formData.salePrice} /></label>
        <div className="form-check-row">
          <label className="filter-check">
            <input checked={formData.availableForRental} onChange={(event) => onChange('availableForRental', event.target.checked)} type="checkbox" />
            Locacao
          </label>
          <label className="filter-check">
            <input checked={formData.availableForSale} onChange={(event) => onChange('availableForSale', event.target.checked)} type="checkbox" />
            Venda
          </label>
        </div>
        <div className="image-manager">
          <label className="file-field">
            <span><ImagePlus aria-hidden="true" size={16} /> Nova imagem</span>
            <input accept="image/jpeg,image/png,image/webp" onChange={(event) => onImageChange(event.target.files?.[0] ?? null)} type="file" />
            {imageFile && <small>{imageFile.name}</small>}
          </label>
          <div className="form-actions">
            <Button disabled={!imageFile || isSubmitting} icon={<Upload size={16} />} onClick={() => onImageUpload(false)} variant="secondary">
              Enviar
            </Button>
            <Button disabled={!imageFile || isSubmitting} icon={<Upload size={16} />} onClick={() => onImageUpload(true)} variant="secondary">
              Principal
            </Button>
          </div>
          {vehicle && vehicle.images.length > 0 && (
            <div className="vehicle-images-list">
              {vehicle.images.map((image) => (
                <article key={image.id} className="vehicle-image-item">
                  <img alt={image.fileName} src={image.url} />
                  <div>
                    <strong>{image.main ? 'Principal' : 'Imagem'}</strong>
                    <small>{formatBytes(image.sizeBytes)}</small>
                  </div>
                  <button aria-label="Remover imagem" className="icon-action icon-action--danger" onClick={() => onImageDelete(image.id)} type="button">
                    <Trash2 aria-hidden="true" size={15} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
        {error && <span className="field-error">{error}</span>}
        <Button disabled={isSubmitting} icon={<Save size={16} />} onClick={onSubmit}>
          {isSubmitting ? 'Salvando...' : 'Atualizar veiculo'}
        </Button>
      </aside>
    </Modal>
  )
}

function formatBytes(value: number) {
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / 1024 / 1024).toFixed(1)} MB`
}

import { ImagePlus, Save } from 'lucide-react'
import { Button, Modal } from '../../../shared/components'
import type { Manufacturer } from '../../manufacturers/models'
import type { VehicleFormData } from '../models'

type VehicleCreateModalProps = {
  error: string
  formData: VehicleFormData
  imageFile: File | null
  isOpen: boolean
  isSubmitting: boolean
  manufacturers: Manufacturer[]
  onChange: <Field extends keyof VehicleFormData>(field: Field, value: VehicleFormData[Field]) => void
  onClose: () => void
  onImageChange: (file: File | null) => void
  onSubmit: () => void
}

export function VehicleCreateModal({
  error,
  formData,
  imageFile,
  isOpen,
  isSubmitting,
  manufacturers,
  onChange,
  onClose,
  onImageChange,
  onSubmit,
}: VehicleCreateModalProps) {
  return (
    <Modal className="modal-panel--compact" isOpen={isOpen} onClose={onClose} title="Novo veiculo">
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
        <label className="file-field">
          <span><ImagePlus aria-hidden="true" size={16} /> Imagem principal</span>
          <input accept="image/jpeg,image/png,image/webp" onChange={(event) => onImageChange(event.target.files?.[0] ?? null)} type="file" />
          {imageFile && <small>{imageFile.name}</small>}
        </label>
        {error && <span className="field-error">{error}</span>}
        <Button disabled={isSubmitting} icon={<Save size={16} />} onClick={onSubmit}>
          {isSubmitting ? 'Salvando...' : 'Salvar veiculo'}
        </Button>
      </aside>
    </Modal>
  )
}

import { useCallback, useEffect, useState } from 'react'
import type { Manufacturer } from '../../manufacturers/models'
import { getManufacturers } from '../../manufacturers/services'
import type { Vehicle, VehicleFilters, VehicleFormData } from '../models'
import { createVehicle, deleteVehicleImage, getVehicles, getVehicleById, updateVehicle, uploadVehicleImage } from '../services'

const initialFormData: VehicleFormData = {
  availableForRental: true,
  availableForSale: true,
  manufacturerId: '',
  mileage: '',
  model: '',
  plate: '',
  salePrice: '',
  year: '',
}

const initialFilters: VehicleFilters = {
  manufacturerId: '',
  maxMileage: '',
  maxPrice: '',
  maxYear: '',
  minMileage: '',
  minPrice: '',
  minYear: '',
  rentalAvailability: '',
  saleAvailability: '',
  search: '',
  status: '',
  withoutSale: false,
}

export function useVehicles() {
  const [error, setError] = useState('')
  const [createImageFile, setCreateImageFile] = useState<File | null>(null)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [editError, setEditError] = useState('')
  const [editFormData, setEditFormData] = useState<VehicleFormData>(initialFormData)
  const [editImageFile, setEditImageFile] = useState<File | null>(null)
  const [filters, setFilters] = useState<VehicleFilters>(initialFilters)
  const [formData, setFormData] = useState<VehicleFormData>(initialFormData)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([])
  const [successMessage, setSuccessMessage] = useState('')
  const [vehicles, setVehicles] = useState<Vehicle[]>([])

  const loadVehicles = useCallback(async (currentFilters: VehicleFilters) => {
    try {
      setIsLoading(true)
      setError('')
      setVehicles(await getVehicles(currentFilters))
    } catch (error) {
      setVehicles([])
      setError(error instanceof Error ? error.message : 'Nao foi possivel carregar os veiculos.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    getManufacturers()
      .then(setManufacturers)
      .catch((error) => setError(error instanceof Error ? error.message : 'Nao foi possivel carregar fabricantes.'))
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => loadVehicles(filters))
  }, [filters, loadVehicles])

  const updateFilter = <Field extends keyof VehicleFilters>(field: Field, value: VehicleFilters[Field]) => {
    setFilters((current) => ({ ...current, [field]: value }))
  }

  const clearFilters = () => {
    setFilters(initialFilters)
  }

  const updateFormField = <Field extends keyof VehicleFormData>(field: Field, value: VehicleFormData[Field]) => {
    setFormData((current) => ({ ...current, [field]: field === 'plate' && typeof value === 'string' ? value.toUpperCase() : value }))
    setError('')
    setSuccessMessage('')
  }

  const updateEditFormField = <Field extends keyof VehicleFormData>(field: Field, value: VehicleFormData[Field]) => {
    setEditFormData((current) => ({ ...current, [field]: field === 'plate' && typeof value === 'string' ? value.toUpperCase() : value }))
    setEditError('')
  }

  const submitVehicle = async () => {
    if (!formData.model.trim() || !formData.plate.trim() || !formData.manufacturerId) {
      setError('Preencha modelo, placa e fabricante.')
      return
    }

    try {
      setIsSubmitting(true)
      const vehicle = await createVehicle({
        availableForRental: formData.availableForRental,
        availableForSale: formData.availableForSale,
        manufacturerId: Number(formData.manufacturerId),
        mileage: Number(formData.mileage || 0),
        model: formData.model.trim(),
        plate: formData.plate.trim(),
        salePrice: Number(formData.salePrice || 0),
        year: Number(formData.year),
      })

      if (createImageFile) {
        await uploadVehicleImage(vehicle.id, createImageFile, true)
      }

      await loadVehicles(filters)
      setFormData(initialFormData)
      setCreateImageFile(null)
      setSuccessMessage('Veiculo cadastrado com sucesso.')
      setError('')
      setIsCreateOpen(false)
    } catch (error) {
      setSuccessMessage('')
      setError(error instanceof Error ? error.message : 'Nao foi possivel cadastrar o veiculo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openCreateModal = () => {
    setFormData(initialFormData)
    setCreateImageFile(null)
    setError('')
    setIsCreateOpen(true)
  }

  const closeCreateModal = () => {
    setIsCreateOpen(false)
    setCreateImageFile(null)
    setError('')
  }

  const openEditModal = async (vehicle: Vehicle) => {
    try {
      setIsSubmitting(true)
      setEditError('')
      const vehicleDetails = await getVehicleById(vehicle.id)
      setEditingVehicle(vehicleDetails)
      setEditFormData(toFormData(vehicleDetails))
      setEditImageFile(null)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nao foi possivel carregar o veiculo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const closeEditModal = () => {
    setEditingVehicle(null)
    setEditFormData(initialFormData)
    setEditImageFile(null)
    setEditError('')
  }

  const submitEditedVehicle = async () => {
    if (!editingVehicle) return

    if (!editFormData.model.trim() || !editFormData.plate.trim() || !editFormData.manufacturerId) {
      setEditError('Preencha modelo, placa e fabricante.')
      return
    }

    try {
      setIsSubmitting(true)
      setEditError('')
      let updatedVehicle = await updateVehicle(editingVehicle.id, {
        availableForRental: editFormData.availableForRental,
        availableForSale: editFormData.availableForSale,
        manufacturerId: Number(editFormData.manufacturerId),
        mileage: Number(editFormData.mileage || 0),
        model: editFormData.model.trim(),
        plate: editFormData.plate.trim(),
        salePrice: Number(editFormData.salePrice || 0),
        year: Number(editFormData.year),
      })

      if (editImageFile) {
        await uploadVehicleImage(editingVehicle.id, editImageFile, updatedVehicle.images.length === 0)
        updatedVehicle = await getVehicleById(editingVehicle.id)
      }

      setEditingVehicle(updatedVehicle)
      setEditImageFile(null)
      await loadVehicles(filters)
      closeEditModal()
      setSuccessMessage('Veiculo atualizado com sucesso.')
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Nao foi possivel atualizar o veiculo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const uploadEditingVehicleImage = async (main = false) => {
    if (!editingVehicle || !editImageFile) return

    try {
      setIsSubmitting(true)
      setEditError('')
      await uploadVehicleImage(editingVehicle.id, editImageFile, main || editingVehicle.images.length === 0)
      const updatedVehicle = await getVehicleById(editingVehicle.id)
      setEditingVehicle(updatedVehicle)
      setEditImageFile(null)
      await loadVehicles(filters)
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Nao foi possivel enviar a imagem.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const removeEditingVehicleImage = async (imageId: number) => {
    if (!editingVehicle) return

    try {
      setIsSubmitting(true)
      setEditError('')
      await deleteVehicleImage(editingVehicle.id, imageId)
      const updatedVehicle = await getVehicleById(editingVehicle.id)
      setEditingVehicle(updatedVehicle)
      await loadVehicles(filters)
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Nao foi possivel remover a imagem.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const refreshVehicles = () => loadVehicles(filters)

  return {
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
    setIsCreateOpen,
    submitVehicle,
    submitEditedVehicle,
    successMessage,
    updateEditFormField,
    updateFilter,
    updateFormField,
    uploadEditingVehicleImage,
    vehicles,
  }
}

function toFormData(vehicle: Vehicle): VehicleFormData {
  return {
    availableForRental: vehicle.availableForRental,
    availableForSale: vehicle.availableForSale,
    manufacturerId: String(vehicle.manufacturerId),
    mileage: String(vehicle.mileage),
    model: vehicle.model,
    plate: vehicle.plate,
    salePrice: String(vehicle.salePrice),
    year: String(vehicle.year),
  }
}

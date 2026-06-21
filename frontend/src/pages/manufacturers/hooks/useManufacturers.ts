import { useCallback, useEffect, useState } from 'react'
import type { Manufacturer } from '../models'
import { createManufacturer, deleteManufacturer, getManufacturers, updateManufacturer } from '../services'

export function useManufacturers() {
  const [country, setCountry] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [editCountry, setEditCountry] = useState('')
  const [editError, setEditError] = useState('')
  const [editingManufacturer, setEditingManufacturer] = useState<Manufacturer | null>(null)
  const [editName, setEditName] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([])
  const [name, setName] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const refreshManufacturers = useCallback(async () => {
    try {
      setError('')
      setManufacturers(await getManufacturers())
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nao foi possivel carregar fabricantes.')
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(refreshManufacturers)
  }, [refreshManufacturers])

  const submitManufacturer = async () => {
    if (name.trim().length < 2) {
      setError('Informe um nome com pelo menos 2 caracteres.')
      setSuccessMessage('')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      const manufacturer = await createManufacturer({
        country: country.trim(),
        name: name.trim(),
      })

      setManufacturers((current) => [...current, manufacturer])
      setName('')
      setCountry('')
      setSuccessMessage('Fabricante cadastrado com sucesso.')
    } catch (error) {
      setSuccessMessage('')
      setError(error instanceof Error ? error.message : 'Nao foi possivel cadastrar o fabricante.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openEditManufacturer = (manufacturer: Manufacturer) => {
    setEditingManufacturer(manufacturer)
    setEditName(manufacturer.name)
    setEditCountry(manufacturer.country === '-' ? '' : manufacturer.country)
    setEditError('')
  }

  const closeEditManufacturer = () => {
    setEditingManufacturer(null)
    setEditName('')
    setEditCountry('')
    setEditError('')
  }

  const submitEditedManufacturer = async () => {
    if (!editingManufacturer) return
    if (editName.trim().length < 2) {
      setEditError('Informe um nome com pelo menos 2 caracteres.')
      return
    }

    try {
      setIsSubmitting(true)
      const updated = await updateManufacturer(editingManufacturer.id, {
        country: editCountry.trim(),
        name: editName.trim(),
      }, editingManufacturer)
      setManufacturers((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      closeEditManufacturer()
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Nao foi possivel atualizar o fabricante.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const removeManufacturer = async (manufacturer: Manufacturer) => {
    if (manufacturer.vehicleCount > 0) {
      setError('O fabricante nao pode ser removido porque possui veiculos vinculados.')
      return
    }
    if (!window.confirm(`Remover o fabricante ${manufacturer.name}?`)) return

    try {
      setDeletingId(manufacturer.id)
      await deleteManufacturer(manufacturer.id)
      setManufacturers((current) => current.filter((item) => item.id !== manufacturer.id))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nao foi possivel remover o fabricante.')
    } finally {
      setDeletingId(null)
    }
  }

  return {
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
  }
}

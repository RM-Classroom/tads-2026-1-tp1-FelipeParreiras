import { useCallback, useEffect, useState } from 'react'
import type { Client } from '../../clients/models'
import { getClients } from '../../clients/services'
import type { Vehicle } from '../../vehicles/models'
import { getVehicles } from '../../vehicles/services'
import type { Rental } from '../models'
import { createRental, deleteRental, getRentals, updateRental } from '../services'

const initialForm = {
  clientId: '',
  dailyValue: '',
  expectedReturnDate: '',
  finalMileage: '',
  initialMileage: '',
  pickupDate: '',
  returnDate: '',
  vehicleId: '',
}

export function useRentals() {
  const [clients, setClients] = useState<Client[]>([])
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [editError, setEditError] = useState('')
  const [editFormData, setEditFormData] = useState(initialForm)
  const [editingRental, setEditingRental] = useState<Rental | null>(null)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState(initialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rentals, setRentals] = useState<Rental[]>([])
  const [successMessage, setSuccessMessage] = useState('')
  const [vehicles, setVehicles] = useState<Vehicle[]>([])

  const refreshRentals = useCallback(async () => {
    try {
      setError('')
      const [rentals, clients, vehicles] = await Promise.all([
        getRentals(),
        getClients(),
        getVehicles(),
      ])
      setRentals(rentals)
      setClients(clients)
      setVehicles(vehicles.filter((vehicle) => vehicle.availableForRental))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nao foi possivel carregar alugueis.')
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(refreshRentals)
  }, [refreshRentals])

  const updateFormField = (field: keyof typeof initialForm, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }))
    setError('')
    setSuccessMessage('')
  }

  const updateEditFormField = (field: keyof typeof initialForm, value: string) => {
    setEditFormData((current) => ({ ...current, [field]: value }))
    setEditError('')
  }

  const submitRental = async () => {
    if (!formData.clientId || !formData.vehicleId || !formData.pickupDate || !formData.expectedReturnDate) {
      setError('Preencha cliente, veiculo e datas.')
      return
    }

    if (Number(formData.dailyValue) <= 0) {
      setError('Informe uma diaria maior que zero.')
      return
    }

    try {
      setIsSubmitting(true)
      const rental = await createRental({
        clientId: Number(formData.clientId),
        dailyValue: Number(formData.dailyValue),
        expectedReturnDate: formData.expectedReturnDate,
        finalMileage: undefined,
        initialMileage: Number(formData.initialMileage || 0),
        pickupDate: formData.pickupDate,
        returnDate: undefined,
        vehicleId: Number(formData.vehicleId),
      })

      setRentals((current) => [rental, ...current])
      setVehicles((current) => current.filter((vehicle) => vehicle.id !== Number(formData.vehicleId)))
      setFormData(initialForm)
      setSuccessMessage('Aluguel registrado com sucesso.')
      setError('')
    } catch (error) {
      setSuccessMessage('')
      setError(error instanceof Error ? error.message : 'Nao foi possivel registrar o aluguel.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openEditRental = (rental: Rental) => {
    setEditingRental(rental)
    setEditFormData({
      clientId: String(rental.clientId),
      dailyValue: String(rental.dailyValue),
      expectedReturnDate: rental.expectedReturnDate.slice(0, 10),
      finalMileage: rental.finalMileage ? String(rental.finalMileage) : '',
      initialMileage: String(rental.initialMileage),
      pickupDate: rental.pickupDate.slice(0, 10),
      returnDate: rental.returnDate ? rental.returnDate.slice(0, 10) : '',
      vehicleId: String(rental.vehicleId),
    })
    setEditError('')
  }

  const openReturnRental = (rental: Rental) => {
    openEditRental(rental)
    setEditFormData((current) => ({
      ...current,
      finalMileage: current.finalMileage || '',
      returnDate: current.returnDate || new Date().toISOString().slice(0, 10),
    }))
  }

  const closeEditRental = () => {
    setEditingRental(null)
    setEditFormData(initialForm)
    setEditError('')
  }

  const submitEditedRental = async () => {
    if (!editingRental) return

    try {
      setIsSubmitting(true)
      const updated = await updateRental(editingRental.id, {
        clientId: Number(editFormData.clientId),
        dailyValue: Number(editFormData.dailyValue),
        expectedReturnDate: editFormData.expectedReturnDate,
        finalMileage: editFormData.finalMileage ? Number(editFormData.finalMileage) : undefined,
        initialMileage: Number(editFormData.initialMileage || 0),
        pickupDate: editFormData.pickupDate,
        returnDate: editFormData.returnDate || undefined,
        vehicleId: Number(editFormData.vehicleId),
      })
      setRentals((current) => current.map((rental) => (rental.id === updated.id ? updated : rental)))
      await refreshRentals()
      closeEditRental()
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Nao foi possivel atualizar o aluguel.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const removeRental = async (rental: Rental) => {
    if (!window.confirm(`Remover aluguel de ${rental.vehicle}?`)) return
    try {
      setDeletingId(rental.id)
      await deleteRental(rental.id)
      await refreshRentals()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nao foi possivel remover o aluguel.')
    } finally {
      setDeletingId(null)
    }
  }

  return {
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
  }
}

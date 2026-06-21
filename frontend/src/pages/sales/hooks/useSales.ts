import { useCallback, useEffect, useState } from 'react'
import type { Client } from '../../clients/models'
import { getClients } from '../../clients/services'
import type { Vehicle } from '../../vehicles/models'
import { getVehicles } from '../../vehicles/services'
import type { Sale } from '../models'
import { createSale, deleteSale, getSales, updateSale } from '../services'

const initialForm = {
  amount: '',
  clientId: '',
  paymentMethod: '',
  saleDate: '',
  vehicleId: '',
}

export function useSales() {
  const [clients, setClients] = useState<Client[]>([])
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [editError, setEditError] = useState('')
  const [editFormData, setEditFormData] = useState(initialForm)
  const [editingSale, setEditingSale] = useState<Sale | null>(null)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState(initialForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sales, setSales] = useState<Sale[]>([])
  const [successMessage, setSuccessMessage] = useState('')
  const [vehicles, setVehicles] = useState<Vehicle[]>([])

  const refreshSales = useCallback(async () => {
    try {
      setError('')
      const [sales, clients, vehicles] = await Promise.all([
        getSales(),
        getClients(),
        getVehicles(),
      ])
      setSales(sales)
      setClients(clients)
      setVehicles(vehicles.filter((vehicle) => vehicle.availableForSale))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nao foi possivel carregar vendas.')
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(refreshSales)
  }, [refreshSales])

  const updateFormField = (field: keyof typeof initialForm, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }))
    setError('')
    setSuccessMessage('')
  }

  const updateEditFormField = (field: keyof typeof initialForm, value: string) => {
    setEditFormData((current) => ({ ...current, [field]: value }))
    setEditError('')
  }

  const submitSale = async () => {
    if (!formData.clientId || !formData.vehicleId || !formData.saleDate || !formData.paymentMethod.trim()) {
      setError('Preencha cliente, veiculo, data e forma de pagamento.')
      return
    }

    if (Number(formData.amount) <= 0) {
      setError('Informe um valor de venda maior que zero.')
      return
    }

    try {
      setIsSubmitting(true)
      const sale = await createSale({
        amount: Number(formData.amount),
        clientId: Number(formData.clientId),
        paymentMethod: formData.paymentMethod.trim(),
        saleDate: formData.saleDate,
        vehicleId: Number(formData.vehicleId),
      })

      setSales((current) => [sale, ...current])
      setVehicles((current) => current.filter((vehicle) => vehicle.id !== Number(formData.vehicleId)))
      setFormData(initialForm)
      setSuccessMessage('Venda registrada com sucesso.')
      setError('')
    } catch (error) {
      setSuccessMessage('')
      setError(error instanceof Error ? error.message : 'Nao foi possivel registrar a venda.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openEditSale = (sale: Sale) => {
    setEditingSale(sale)
    setEditFormData({
      amount: String(sale.amount),
      clientId: String(sale.clientId),
      paymentMethod: sale.paymentMethod,
      saleDate: sale.saleDate.slice(0, 10),
      vehicleId: String(sale.vehicleId),
    })
    setEditError('')
  }

  const closeEditSale = () => {
    setEditingSale(null)
    setEditFormData(initialForm)
    setEditError('')
  }

  const submitEditedSale = async () => {
    if (!editingSale) return
    if (!editFormData.clientId || !editFormData.vehicleId || !editFormData.saleDate || !editFormData.paymentMethod.trim()) {
      setEditError('Preencha cliente, veiculo, data e forma de pagamento.')
      return
    }

    try {
      setIsSubmitting(true)
      const updated = await updateSale(editingSale.id, {
        amount: Number(editFormData.amount),
        clientId: Number(editFormData.clientId),
        paymentMethod: editFormData.paymentMethod.trim(),
        saleDate: editFormData.saleDate,
        vehicleId: Number(editFormData.vehicleId),
      })
      setSales((current) => current.map((sale) => (sale.id === updated.id ? updated : sale)))
      await refreshSales()
      closeEditSale()
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Nao foi possivel atualizar a venda.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const removeSale = async (sale: Sale) => {
    if (!window.confirm(`Remover venda de ${sale.vehicle}?`)) return
    try {
      setDeletingId(sale.id)
      await deleteSale(sale.id)
      await refreshSales()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Nao foi possivel remover a venda.')
    } finally {
      setDeletingId(null)
    }
  }

  return {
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
  }
}

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Client, ClientFormData, ClientFormErrors } from '../models'
import { createClient, deleteClient, getClients, updateClient } from '../services'
import { formatCpf, formatPhone, normalizeSearch, onlyDigits, validateClientForm } from '../utils'

const initialFormData: ClientFormData = {
  cpf: '',
  email: '',
  name: '',
  phone: '',
}

export function useClients() {
  const [clients, setClients] = useState<Client[]>([])
  const [editErrorMessage, setEditErrorMessage] = useState('')
  const [editFormData, setEditFormData] = useState<ClientFormData>(initialFormData)
  const [editFormErrors, setEditFormErrors] = useState<ClientFormErrors>({})
  const [editingClientId, setEditingClientId] = useState<number | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [formData, setFormData] = useState<ClientFormData>(initialFormData)
  const [formErrors, setFormErrors] = useState<ClientFormErrors>({})
  const [isDeletingId, setIsDeletingId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [search, setSearch] = useState('')

  const refreshClients = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      setClients(await getClients())
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Nao foi possivel carregar os clientes.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(refreshClients)
  }, [refreshClients])

  const filteredClients = useMemo(() => {
    const normalized = normalizeSearch(search)
    if (!normalized) return clients

    const searchDigits = onlyDigits(search)

    return clients.filter((client) => {
      const searchableText = [client.name, client.cpf, client.email, client.phone ?? '']
        .join(' ')
        .toLowerCase()

      const searchableDigits = [client.cpf, client.phone ?? '']
        .map(onlyDigits)
        .join(' ')

      return searchableText.includes(normalized) || (searchDigits.length > 0 && searchableDigits.includes(searchDigits))
    })
  }, [clients, search])

  const updateFormField = (field: keyof ClientFormData, value: string) => {
    const nextValue = field === 'cpf' ? formatCpf(value) : field === 'phone' ? formatPhone(value) : value

    setFormData((current) => ({
      ...current,
      [field]: nextValue,
    }))
    setFormErrors((current) => ({
      ...current,
      [field]: undefined,
    }))
    setErrorMessage('')
    setSuccessMessage('')
  }

  const updateEditFormField = (field: keyof ClientFormData, value: string) => {
    const nextValue = field === 'cpf' ? formatCpf(value) : field === 'phone' ? formatPhone(value) : value

    setEditFormData((current) => ({
      ...current,
      [field]: nextValue,
    }))
    setEditFormErrors((current) => ({
      ...current,
      [field]: undefined,
    }))
    setEditErrorMessage('')
  }

  const submitClient = async () => {
    const errors = validateClientForm(formData, clients)
    setFormErrors(errors)

    if (Object.keys(errors).length > 0) {
      setSuccessMessage('')
      return
    }

    try {
      setIsSubmitting(true)
      setErrorMessage('')
      const payload = {
        cpf: onlyDigits(formData.cpf),
        email: formData.email.trim().toLowerCase(),
        nome: formData.name.trim(),
        telefone: formData.phone.trim() || null,
      }

      const newClient = await createClient(payload)

      setClients((current) => [...current, newClient].sort((a, b) => a.name.localeCompare(b.name)))
      setSuccessMessage('Cliente cadastrado com sucesso.')
      setFormData(initialFormData)
      setFormErrors({})
    } catch (error) {
      setSuccessMessage('')
      setErrorMessage(error instanceof Error ? error.message : 'Nao foi possivel salvar o cliente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitEditedClient = async () => {
    if (!editingClientId) return

    const errors = validateClientForm(editFormData, clients, editingClientId)
    setEditFormErrors(errors)

    if (Object.keys(errors).length > 0) {
      return
    }

    try {
      setIsSubmitting(true)
      setEditErrorMessage('')
      const currentClient = clients.find((client) => client.id === editingClientId)
      const updatedClient = await updateClient(
        editingClientId,
        {
          cpf: onlyDigits(editFormData.cpf),
          email: editFormData.email.trim().toLowerCase(),
          nome: editFormData.name.trim(),
          telefone: editFormData.phone.trim() || null,
        },
        currentClient,
      )

      setClients((current) =>
        current
          .map((client) => (client.id === editingClientId ? updatedClient : client))
          .sort((a, b) => a.name.localeCompare(b.name)),
      )
      cancelEdit()
      setSuccessMessage('Cliente atualizado com sucesso.')
    } catch (error) {
      setEditErrorMessage(error instanceof Error ? error.message : 'Nao foi possivel atualizar o cliente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const editClient = (client: Client) => {
    setEditingClientId(client.id)
    setEditFormData({
      cpf: client.cpf,
      email: client.email,
      name: client.name,
      phone: client.phone ?? '',
    })
    setEditErrorMessage('')
    setEditFormErrors({})
    setSuccessMessage('')
  }

  const cancelEdit = () => {
    setEditingClientId(null)
    setEditErrorMessage('')
    setEditFormData(initialFormData)
    setEditFormErrors({})
  }

  const removeClient = async (client: Client) => {
    const hasTransactions = client.rentals > 0 || client.sales > 0
    if (hasTransactions) {
      setErrorMessage('O cliente nao pode ser removido porque possui vinculos com alugueis ou vendas.')
      setSuccessMessage('')
      return
    }

    const confirmed = window.confirm(`Remover o cliente ${client.name}?`)
    if (!confirmed) return

    try {
      setIsDeletingId(client.id)
      setErrorMessage('')
      await deleteClient(client.id)
      setClients((current) => current.filter((item) => item.id !== client.id))
      if (editingClientId === client.id) {
        cancelEdit()
      }
      setSuccessMessage('Cliente removido com sucesso.')
    } catch (error) {
      setSuccessMessage('')
      setErrorMessage(error instanceof Error ? error.message : 'Nao foi possivel remover o cliente.')
    } finally {
      setIsDeletingId(null)
    }
  }

  return {
    cancelEdit,
    editErrorMessage,
    editFormData,
    editFormErrors,
    editClient,
    editingClientId,
    errorMessage,
    filteredClients,
    formData,
    formErrors,
    isDeletingId,
    isLoading,
    isSubmitting,
    refreshClients,
    removeClient,
    search,
    setSearch,
    submitEditedClient,
    submitClient,
    successMessage,
    updateEditFormField,
    updateFormField,
  }
}

import type { Client, ClientFormData, ClientFormErrors } from '../models'
import { onlyDigits } from './clientFormatters'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateClientForm(data: ClientFormData, clients: Client[], editingClientId?: number): ClientFormErrors {
  const errors: ClientFormErrors = {}
  const cpfDigits = onlyDigits(data.cpf)
  const phoneDigits = onlyDigits(data.phone)
  const email = data.email.trim().toLowerCase()
  const clientsToCompare = clients.filter((client) => client.id !== editingClientId)

  if (data.name.trim().length < 3) {
    errors.name = 'Informe um nome com pelo menos 3 caracteres.'
  } else if (data.name.trim().length > 150) {
    errors.name = 'Informe um nome com no maximo 150 caracteres.'
  }

  if (cpfDigits.length !== 11) {
    errors.cpf = 'Informe um CPF com 11 digitos.'
  } else if (!isValidCpf(cpfDigits)) {
    errors.cpf = 'Informe um CPF valido.'
  } else if (clientsToCompare.some((client) => onlyDigits(client.cpf) === cpfDigits)) {
    errors.cpf = 'Ja existe um cliente com esse CPF.'
  }

  if (!emailRegex.test(email)) {
    errors.email = 'Informe um email valido.'
  } else if (email.length > 150) {
    errors.email = 'Informe um email com no maximo 150 caracteres.'
  } else if (clientsToCompare.some((client) => client.email.toLowerCase() === email)) {
    errors.email = 'Ja existe um cliente com esse email.'
  }

  if (phoneDigits.length > 0 && phoneDigits.length < 10) {
    errors.phone = 'Informe um telefone com DDD.'
  } else if (data.phone.trim().length > 20) {
    errors.phone = 'Informe um telefone com no maximo 20 caracteres.'
  }

  return errors
}

function isValidCpf(cpf: string) {
  if (new Set(cpf).size === 1) {
    return false
  }

  const firstDigit = calculateCpfDigit(cpf.slice(0, 9), 10)
  const secondDigit = calculateCpfDigit(cpf.slice(0, 10), 11)

  return Number(cpf[9]) === firstDigit && Number(cpf[10]) === secondDigit
}

function calculateCpfDigit(partialCpf: string, initialWeight: number) {
  const sum = partialCpf
    .split('')
    .reduce((total, digit, index) => total + Number(digit) * (initialWeight - index), 0)
  const remainder = sum % 11

  return remainder < 2 ? 0 : 11 - remainder
}

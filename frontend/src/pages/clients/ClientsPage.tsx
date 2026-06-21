import { RefreshCw, Search } from 'lucide-react'
import { Button, Modal, PageHeader } from '../../shared/components'
import { ClientFormPanel, ClientsTable } from './components'
import { useClients } from './hooks'

export function ClientsPage() {
  const {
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
    removeClient,
    refreshClients,
    search,
    setSearch,
    submitEditedClient,
    submitClient,
    successMessage,
    updateEditFormField,
    updateFormField,
  } = useClients()

  return (
    <div className="page-stack">
      <PageHeader
        actions={<Button icon={<RefreshCw size={16} />} onClick={refreshClients} variant="secondary">Atualizar</Button>}
        eyebrow="Relacionamento"
        subtitle="Cadastre clientes e acompanhe contatos, CPF, email e historico de movimentacoes."
        title="Clientes"
      />
      <section className="split-view split-view--clients">
        <div className="content-card">
          <label className="input-control input-control--search">
            <Search aria-hidden="true" size={17} />
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar nome, CPF ou email"
              type="search"
              value={search}
            />
          </label>
          <ClientsTable
            clients={filteredClients}
            deletingClientId={isDeletingId}
            onDelete={removeClient}
            onEdit={editClient}
          />
          {isLoading && <p className="helper-text">Carregando clientes...</p>}
          {errorMessage && <p className="form-error">{errorMessage}</p>}
          {!isLoading && !errorMessage && filteredClients.length === 0 && (
            <p className="helper-text">Nenhum cliente encontrado para os filtros atuais.</p>
          )}
        </div>
        <ClientFormPanel
          editingClientId={null}
          errors={formErrors}
          formData={formData}
          isSubmitting={isSubmitting}
          onCancel={cancelEdit}
          onChange={updateFormField}
          onSubmit={submitClient}
          successMessage={successMessage}
        />
      </section>
      <Modal className="modal-panel--compact" isOpen={editingClientId !== null} onClose={cancelEdit} title="Editar cliente">
        <ClientFormPanel
          className="form-panel--modal"
          editingClientId={editingClientId}
          errorMessage={editErrorMessage}
          errors={editFormErrors}
          formData={editFormData}
          isSubmitting={isSubmitting}
          onCancel={cancelEdit}
          onChange={updateEditFormField}
          onSubmit={submitEditedClient}
          successMessage=""
        />
      </Modal>
    </div>
  )
}

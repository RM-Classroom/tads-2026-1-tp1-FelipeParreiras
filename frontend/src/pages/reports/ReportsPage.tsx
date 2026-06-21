import { Download, RefreshCw, Search } from 'lucide-react'
import { Button, PageHeader } from '../../shared/components'
import { ReportSelector, ReportTable } from './components'
import { useReports } from './hooks'

export function ReportsPage() {
  const { options, refreshReports, rows, selectedReport, setSelectedReport } = useReports()

  return (
    <div className="page-stack">
      <PageHeader
        actions={(
          <div className="page-actions">
            <Button icon={<RefreshCw size={16} />} onClick={refreshReports} variant="secondary">Atualizar</Button>
            <Button icon={<Download size={16} />} variant="secondary">Exportar CSV</Button>
          </div>
        )}
        eyebrow="Consultas"
        subtitle="Relatorios baseados nos endpoints de filtros e joins da API."
        title="Relatorios"
      />
      <section className="reports-layout">
        <ReportSelector onSelect={setSelectedReport} options={options} selectedReport={selectedReport} />
        <div className="content-card">
          <label className="input-control input-control--search">
            <Search aria-hidden="true" size={17} />
            <input placeholder="Filtro opcional" type="search" />
          </label>
          {selectedReport && <p className="endpoint-label">{selectedReport.endpoint}</p>}
          <ReportTable rows={rows} />
        </div>
      </section>
    </div>
  )
}

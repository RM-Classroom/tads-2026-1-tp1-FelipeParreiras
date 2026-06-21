import { Download, FileText } from 'lucide-react'
import { useMemo, useRef } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Button, Modal } from '../../../shared/components'
import { exportCsv, exportElementToPdf, formatCurrency } from '../../../shared/utils'
import type { Rental } from '../models'

type RentalsReportModalProps = {
  isOpen: boolean
  onClose: () => void
  rentals: Rental[]
}

export function RentalsReportModal({ isOpen, onClose, rentals }: RentalsReportModalProps) {
  const reportRef = useRef<HTMLDivElement>(null)
  const activeRentals = rentals.filter((rental) => !rental.returnDate)
  const finishedRentals = rentals.filter((rental) => rental.returnDate)
  const totalRevenue = rentals.reduce((sum, rental) => sum + rental.totalValue, 0)
  const averageTicket = rentals.length > 0 ? totalRevenue / rentals.length : 0

  const revenueByClient = useMemo(() => {
    const grouped = rentals.reduce<Record<string, number>>((acc, rental) => {
      acc[rental.client] = (acc[rental.client] ?? 0) + rental.totalValue
      return acc
    }, {})

    return Object.entries(grouped)
  }, [rentals])

  const exportRows = rentals.map((rental) => ({
    Cliente: rental.client,
    Veiculo: rental.vehicle,
    Placa: rental.plate,
    Retirada: rental.pickupDate,
    Prevista: rental.expectedReturnDate,
    Devolucao: rental.returnDate ?? '',
    Diaria: rental.dailyValue,
    Total: rental.totalValue,
    Status: rental.returnDate ? 'Devolvido' : 'Ativo',
  }))

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Relatorio de alugueis">
      <div className="report-modal-actions">
        <Button
          icon={<FileText size={16} />}
          onClick={() => reportRef.current && exportElementToPdf('relatorio-alugueis.pdf', reportRef.current)}
          variant="secondary"
        >
          Exportar PDF
        </Button>
        <Button icon={<Download size={16} />} onClick={() => exportCsv('relatorio-alugueis.csv', exportRows)}>
          Exportar CSV
        </Button>
      </div>

      <div className="report-modal-content" ref={reportRef}>
        <section className="report-summary-grid">
          <article><span>Alugueis</span><strong>{rentals.length}</strong></article>
          <article><span>Ativos</span><strong>{activeRentals.length}</strong></article>
          <article><span>Devolvidos</span><strong>{finishedRentals.length}</strong></article>
          <article><span>Receita</span><strong>{formatCurrency(totalRevenue)}</strong></article>
          <article><span>Ticket medio</span><strong>{formatCurrency(averageTicket)}</strong></article>
        </section>

        <section className="charts-grid">
          <article className="chart-card">
            <h3>Status dos alugueis</h3>
            <Doughnut
              data={{
                labels: ['Ativos', 'Devolvidos'],
                datasets: [{ backgroundColor: ['#ff1717', '#8c8c8c'], data: [activeRentals.length, finishedRentals.length] }],
              }}
            />
          </article>
          <article className="chart-card chart-card--wide">
            <h3>Receita por cliente</h3>
            <Bar
              data={{
                labels: revenueByClient.map(([client]) => client),
                datasets: [{ backgroundColor: '#ff1717', data: revenueByClient.map(([, amount]) => amount), label: 'Receita' }],
              }}
              options={{ plugins: { legend: { display: false } }, responsive: true }}
            />
          </article>
        </section>
      </div>
    </Modal>
  )
}

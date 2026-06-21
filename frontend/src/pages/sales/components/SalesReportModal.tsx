import { Download, FileText } from 'lucide-react'
import { useMemo, useRef } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Button, Modal } from '../../../shared/components'
import { exportCsv, exportElementToPdf, formatCurrency } from '../../../shared/utils'
import type { Sale } from '../models'

type SalesReportModalProps = {
  isOpen: boolean
  onClose: () => void
  sales: Sale[]
}

export function SalesReportModal({ isOpen, onClose, sales }: SalesReportModalProps) {
  const reportRef = useRef<HTMLDivElement>(null)
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.amount, 0)
  const averageTicket = sales.length > 0 ? totalRevenue / sales.length : 0
  const highestSale = sales.reduce((max, sale) => Math.max(max, sale.amount), 0)

  const revenueByPayment = useMemo(() => {
    const grouped = sales.reduce<Record<string, number>>((acc, sale) => {
      acc[sale.paymentMethod] = (acc[sale.paymentMethod] ?? 0) + sale.amount
      return acc
    }, {})

    return Object.entries(grouped)
  }, [sales])

  const revenueByVehicle = useMemo(() => sales.map((sale) => [`${sale.vehicle} (${sale.plate})`, sale.amount] as const), [sales])

  const exportRows = sales.map((sale) => ({
    Cliente: sale.client,
    Veiculo: sale.vehicle,
    Placa: sale.plate,
    Data: sale.saleDate,
    Valor: sale.amount,
    Pagamento: sale.paymentMethod,
  }))

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Relatorio de vendas">
      <div className="report-modal-actions">
        <Button
          icon={<FileText size={16} />}
          onClick={() => reportRef.current && exportElementToPdf('relatorio-vendas.pdf', reportRef.current)}
          variant="secondary"
        >
          Exportar PDF
        </Button>
        <Button icon={<Download size={16} />} onClick={() => exportCsv('relatorio-vendas.csv', exportRows)}>
          Exportar CSV
        </Button>
      </div>

      <div className="report-modal-content" ref={reportRef}>
        <section className="report-summary-grid">
          <article><span>Vendas</span><strong>{sales.length}</strong></article>
          <article><span>Faturamento</span><strong>{formatCurrency(totalRevenue)}</strong></article>
          <article><span>Ticket medio</span><strong>{formatCurrency(averageTicket)}</strong></article>
          <article><span>Maior venda</span><strong>{formatCurrency(highestSale)}</strong></article>
        </section>

        <section className="charts-grid">
          <article className="chart-card">
            <h3>Faturamento por pagamento</h3>
            <Doughnut
              data={{
                labels: revenueByPayment.map(([payment]) => payment),
                datasets: [{
                  backgroundColor: ['#ff1717', '#8c8c8c', '#cf1111', '#f36d70'],
                  data: revenueByPayment.map(([, amount]) => amount),
                }],
              }}
            />
          </article>
          <article className="chart-card chart-card--wide">
            <h3>Valor vendido por veiculo</h3>
            <Bar
              data={{
                labels: revenueByVehicle.map(([vehicle]) => vehicle),
                datasets: [{ backgroundColor: '#ff1717', data: revenueByVehicle.map(([, amount]) => amount), label: 'Valor' }],
              }}
              options={{ plugins: { legend: { display: false } }, responsive: true }}
            />
          </article>
        </section>
      </div>
    </Modal>
  )
}

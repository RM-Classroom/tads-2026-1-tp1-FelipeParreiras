export type CsvRow = Record<string, string | number | boolean | null | undefined>

export function exportCsv(fileName: string, rows: CsvRow[]) {
  if (rows.length === 0) {
    return
  }

  const headers = Object.keys(rows[0])
  const csvRows = [
    headers.join(';'),
    ...rows.map((row) =>
      headers
        .map((header) => {
          const value = row[header] ?? ''
          return `"${String(value).replaceAll('"', '""')}"`
        })
        .join(';'),
    ),
  ]

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

export async function exportElementToPdf(fileName: string, element: HTMLElement) {
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ])

  const canvas = await html2canvas(element, {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
  })

  const imageData = canvas.toDataURL('image/png')
  const pdf = new jsPDF({
    format: 'a4',
    orientation: 'landscape',
    unit: 'px',
  })

  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height)
  const width = canvas.width * ratio
  const height = canvas.height * ratio
  const x = (pageWidth - width) / 2
  const y = 24

  pdf.addImage(imageData, 'PNG', x, y, width, height)
  pdf.save(fileName)
}

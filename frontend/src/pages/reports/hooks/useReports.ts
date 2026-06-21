import { useCallback, useEffect, useState } from 'react'
import type { ReportOption, ReportRow } from '../models'
import { getReportRows, reportOptions } from '../services'

export function useReports() {
  const [options] = useState<ReportOption[]>(reportOptions)
  const [rows, setRows] = useState<ReportRow[]>([])
  const [selectedReport, setSelectedReport] = useState<ReportOption | null>(reportOptions[0] ?? null)

  const refreshReports = useCallback(async () => {
    if (selectedReport) {
      setRows(await getReportRows(selectedReport))
    }
  }, [selectedReport])

  useEffect(() => {
    void Promise.resolve().then(refreshReports)
  }, [refreshReports])

  return { options, refreshReports, rows, selectedReport, setSelectedReport }
}

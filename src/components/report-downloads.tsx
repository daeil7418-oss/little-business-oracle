import { ReportExportControls } from "@/components/report-export-controls";
import { RevisedReportFiles } from "@/components/revised-report-files";
import type { ClientReport } from "@/lib/client-report";
import type { ReportSource } from "@/lib/report-files";
export function ReportDownloads({ report, source }: { report: ClientReport | null; source: ReportSource }) {
  return <><ReportExportControls report={report} /><RevisedReportFiles source={source} /></>;
}

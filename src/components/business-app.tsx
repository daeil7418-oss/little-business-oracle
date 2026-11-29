import { DailyBriefing } from "./daily-briefing";
import { useServerFn } from "@tanstack/react-start";
import { listApplications } from "@/lib/applications.functions";
import { dashboardAvailability } from "@/lib/client-dashboard";
import { displayName } from "@/lib/clients";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState, useMemo, useRef, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  ArrowDownToLine,
  ArrowRight,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Coffee,
  CreditCard,
  FileSpreadsheet,
  Home,
  Menu,
  MessageSquare,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  TrendingUp,
  TriangleAlert,
  Upload,
  Wallet,
  X,
  Rocket,
  HandCoins,
  SearchCheck,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/brand-logo";
import { metrics, won, depletion, recommendedOrder, normalizeRows } from "@/lib/business";
import { spreadsheetFileError } from "@/lib/sales-storage";
import { SALES_BACKUP_HEADERS, salesBackupRows } from "@/lib/sales-backup";
import { useBusinessState } from "@/components/business-context";
import { OperationsAnalysis } from "./operations-analysis";
import { ConsultationChat, ConsultationHistory } from "./consultation-chat";
import { SupportPrograms } from "./support-programs";
import { ApplicationsList, ConsultingApply, LectureApply } from "./application-forms";
import { ApplicationStatusLookup } from "./application-status";
import { ClientDetailHeader, ClientPicker } from "./client-views";
import { ClientReportEditor } from "./client-report-editor";
import { ClientAiAnalysis } from "./client-ai";
import { ConsultingOverview } from "./consulting-overview";
import { ConsultationCalendar, ScheduleReminders } from "./consultation-schedule";
import type { AnalysisView } from "@/lib/clients";
import { normalizeInventory, latestInventory, type InventoryRow } from "@/lib/business";

type View =
  | "dashboard"
  | "sales"
  | "inventory"
  | "profit"
  | "operations"
  | "assistant"
  | "startup"
  | "support"
  | "lectures"
  | "consultingApply"
  | "applicationStatus"
  | "clientDetail"
  | "lecturesApply"
  | "applications"
  | "clientAI"
  | "calendar"
  | "consulting";
const placeholderViews: string[] = ["lectures"];
const formViews: string[] = [
  "consultingApply",
  "applicationStatus",
  "lecturesApply",
  "applications",
  "clientAI",
  "calendar",
];
const clientViews: string[] = ["dashboard", "sales", "inventory", "profit", "operations", "clientDetail", "clientAI"];
const adminNav = [
  {
    view: "applications",
    path: "/admin/applications",
    label: "컨설팅 신청 관리",
    icon: ClipboardList,
  },
] as const;
type MenuItem = { view: string; path: "/admin/analysis" | "/admin/calendar" | "/support" | "/admin/diagnostics" | "/admin/applications" | "/admin/consulting" | "/dashboard" | "/sales" | "/inventory" | "/profit" | "/operations"; label: string; icon: typeof Sparkles };
const OPERATOR_MENU: { label: string; items: MenuItem[] }[] = [
  {
    label: "신청 관리",
    items: [
      { view: "diagnostics", path: "/admin/diagnostics", label: "창업 진단 관리", icon: SearchCheck },
      { view: "applications", path: "/admin/applications", label: "컨설팅 신청 목록", icon: ClipboardList },
      { view: "consulting", path: "/admin/consulting", label: "컨설팅 운영 현황", icon: ClipboardList },
      { view: "calendar", path: "/admin/calendar", label: "상담·피드백 캘린더", icon: CalendarDays },
      { view: "support", path: "/support", label: "업체 맞춤 지원사업 찾기", icon: HandCoins },
    ],
  },
  {
    label: "업체 분석",
    items: [
      { view: "dashboard", path: "/dashboard", label: "대시보드", icon: ChartNoAxesCombined },
      { view: "clientAI", path: "/admin/analysis", label: "업체 AI 분석", icon: Sparkles },
      { view: "sales", path: "/sales", label: "매출 분석", icon: TrendingUp },
      { view: "inventory", path: "/inventory", label: "재고 관리", icon: Package },
      { view: "profit", path: "/profit", label: "수익성 분석", icon: Wallet },
      { view: "operations", path: "/operations", label: "운영 관리", icon: ClipboardList },
    ],
  },
];
const MEMBER_SIDEBAR = [
  { view: "assistant", path: "/assistant", label: "사장님 AI 비서", icon: Sparkles },
  { view: "consultingApply", path: "/consulting-apply", label: "컨설팅 신청", icon: ClipboardList },
  { view: "lecturesApply", path: "/lectures-apply", label: "강의 신청", icon: Rocket },
] as const;
const nav = [
  { view: "dashboard", path: "/dashboard", label: "경영 대시보드", icon: ChartNoAxesCombined },
  { view: "sales", path: "/sales", label: "매출·상품 분석", icon: TrendingUp },
  { view: "inventory", path: "/inventory", label: "재고·발주 관리", icon: Package },
  { view: "profit", path: "/profit", label: "수익성 분석", icon: Wallet },
  { view: "operations", path: "/operations", label: "고객·운영 관리", icon: ClipboardList },
  { view: "assistant", path: "/assistant", label: "AI 비서 대화", icon: Sparkles },
  { view: "startup", path: "/startup", label: "창업 상담", icon: Rocket },
  { view: "support", path: "/support", label: "지원사업", icon: HandCoins },
  { view: "consultingApply", path: "/consulting-apply", label: "컨설팅 신청", icon: ClipboardList },
  {
    view: "applicationStatus",
    path: "/application-status",
    label: "신청 결과 확인",
    icon: SearchCheck,
  },
  { view: "lecturesApply", path: "/lectures-apply", label: "강의 신청", icon: Rocket },
] as const;
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-heading">
          <h2>{title}</h2>
          <Button variant="ghost" size="icon" aria-label="닫기" onClick={onClose}>
            <X />
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function BusinessApp({
  view = "dashboard",
  applicationId,
}: {
  view?: View;
  applicationId?: string;
}) {
  const navigate = useNavigate();
  const {
    sales,
    demo,
    tasks,
    setTasks,
    confirmedOrders,
    setConfirmedOrders,
    user,
    loading,
    storageError,
    savedFileName,
    saveUpload,
    saveInventory,
    inventoryRows,
    retryLoad,
    showDemo,
    showSaved,
    period,
    setPeriod,
    grouping: granularity,
    setGrouping: setGranularity,
    isOperator,
    clientId,
    setClientId,
  } = useBusinessState();
  const [detailTab, setDetailTab] = useState<AnalysisView | null>(null);
  const aView: string = view === "clientDetail" ? (detailTab ?? "none") : view;
  useEffect(() => {
    if (["clientDetail", "dashboard"].includes(view) && applicationId) setClientId(applicationId);
    else if (!clientViews.includes(view) && clientId) setClientId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, applicationId]);
  const inventory = latestInventory(inventoryRows);
  const [uploadType, setUploadType] = useState<"sales" | "inventory">("sales");
  const [mobile, setMobile] = useState(false);
  const [modal, setModal] = useState<string | null>(null);
  const [importError, setImportError] = useState("");
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);
  const listDashboardClients = useServerFn(listApplications);
  const dashboardClients = useQuery({
    queryKey: ["member", "clients-all"],
    queryFn: () => listDashboardClients(),
    enabled: view === "dashboard" && isOperator,
  });
  const dashboardClient = dashboardClients.data?.find((row) => row.id === clientId && row.kind === "consulting");
  const available = dashboardAvailability(dashboardClient?.id ?? null, sales, inventoryRows);
  const openAnalysis = (target: "/sales" | "/inventory" | "/profit" | "/operations") => {
    if (clientId) void navigate({ to: target });
  };
  const dashboardLink = (target: "/sales" | "/inventory" | "/profit" | "/operations", label: string) =>
    view === "dashboard" ? {
      role: "link" as const,
      tabIndex: 0,
      "aria-label": label,
      onClick: (event: React.MouseEvent) => {
        if (event.target instanceof Element && event.target.closest("button, a, select, input")) return;
        openAnalysis(target);
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          openAnalysis(target);
        }
      },
    } : {};
  const missing = (label: string) => (
    <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      {label}: 자료 없음 ·
      {clientId && <Button variant="link" className="h-auto p-0 text-sm" asChild>
        <Link to="/admin/applications/$id" params={{ id: clientId }}>자료 요청하기</Link>
      </Button>}
    </p>
  );
  const [newTask, setNewTask] = useState("");
  const [order, setOrder] = useState<InventoryRow | null>(null);
  const dates = [...new Set(sales.map((s) => s.date))].sort();
  const lastDate = dates.at(-1) ?? "2026-11-14";
  const days = period === "all" ? 36500 : Number(period);
  const end = new Date(`${lastDate}T12:00:00`);
  const begin = new Date(end);
  begin.setDate(end.getDate() - days + 1);
  const selected = sales.filter(
    (s) => new Date(`${s.date}T12:00:00`) >= begin && new Date(`${s.date}T12:00:00`) <= end,
  );
  const m = metrics(selected);
  const previousEnd = new Date(begin);
  previousEnd.setDate(previousEnd.getDate() - 1);
  const previousBegin = new Date(previousEnd);
  previousBegin.setDate(previousEnd.getDate() - days + 1);
  const previous = metrics(
    sales.filter(
      (s) =>
        new Date(`${s.date}T12:00:00`) >= previousBegin &&
        new Date(`${s.date}T12:00:00`) <= previousEnd,
    ),
  );
  const growth = previous.revenue
    ? ((m.revenue - previous.revenue) / previous.revenue) * 100
    : null;
  const chart = useMemo(() => {
    const map = new Map<string, number>();
    selected
      .filter((s) => !s.cancelled)
      .forEach((s) => {
        let key = s.date;
        if (granularity === "월별") key = s.date.slice(0, 7);
        if (granularity === "분기별")
          key = `${s.date.slice(0, 4)}-Q${Math.ceil(Number(s.date.slice(5, 7)) / 3)}`;
        if (granularity === "주별") {
          const d = new Date(`${s.date}T12:00:00`);
          d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
          key = d.toISOString().slice(0, 10);
        }
        map.set(key, (map.get(key) ?? 0) + s.amount);
      });
    return [...map]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({
        date:
          granularity === "분기별" || granularity === "월별"
            ? date
            : date.slice(5).replace("-", "/"),
        amount,
      }));
  }, [selected, granularity]);
  const products = useMemo(() => {
    const map = new Map<
      string,
      { name: string; quantity: number; amount: number; cost: number | null }
    >();
    selected
      .filter((s) => !s.cancelled)
      .forEach((s) => {
        const p = map.get(s.product) ?? { name: s.product, quantity: 0, amount: 0, cost: 0 };
        p.quantity += s.quantity;
        p.amount += s.amount;
        p.cost = p.cost !== null && s.cost !== null ? p.cost + s.cost : null;
        map.set(s.product, p);
      });
    return [...map.values()].sort((a, b) => b.amount - a.amount);
  }, [selected]);
  const title =
    (view === "assistant" ? "사장님 AI 비서" : undefined) ??
    [...OPERATOR_MENU.flatMap((g) => g.items), ...MEMBER_SIDEBAR].find((n) => n.view === view)?.label ??
    [...nav, ...adminNav].find((n) => n.view === view)?.label ??
    (view === "startup"
      ? "창업 상담"
      : view === "consulting"
        ? "컨설팅 준비"
        : view === "clientDetail"
          ? "업체 상세"
          : "경영 대시보드");
  const isAdmin = isOperator;
  const isAnalysisWorkspace = clientViews.includes(view);
  async function importFile(file: File, kind: "sales" | "inventory" = uploadType) {
    setImportError("");
    setImporting(true);
    setFileName("");
    try {
      const fileError = spreadsheetFileError(file.name, file.size);
      if (fileError) throw new Error(fileError);
      let rows: Record<string, unknown>[];
      if (file.name.toLowerCase().endsWith(".csv")) {
        const Papa = await import("papaparse");
        const result = Papa.default.parse<Record<string, unknown>>(await file.text(), {
          header: true,
          skipEmptyLines: true,
          transformHeader: (h) => h.trim().replace(/^\uFEFF/, ""),
        });
        if (result.errors.length) throw new Error("CSV 형식을 확인해 주세요.");
        rows = result.data;
      } else {
        const XLSX = await import("xlsx");
        const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) throw new Error("시트가 없습니다.");
        const sheet = workbook.Sheets[sheetName];
        if (!sheet) throw new Error("시트를 읽지 못했습니다.");
        rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
          raw: false,
          dateNF: "yyyy-mm-dd",
        });
      }
      if (!rows.length) throw new Error("파일에 데이터가 없습니다.");
      if (!user) throw new Error("저장하려면 먼저 로그인해 주세요.");
      if (kind === "inventory") await saveInventory(file.name, normalizeInventory(rows));
      else await saveUpload(file.name, normalizeRows(rows));
      setFileName(file.name);
    } catch (e) {
      setImportError(e instanceof Error ? e.message : "파일을 읽지 못했습니다.");
    } finally {
      setImporting(false);
    }
  }
  function download(text: string, name: string) {
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }
  async function exportSalesExcel() {
    setImportError("");
    try {
      if (!sales.length) throw new Error("내려받을 저장된 매출이 없습니다.");
      const XLSX = await import("xlsx");
      const worksheet = XLSX.utils.json_to_sheet(salesBackupRows(sales), {
        header: [...SALES_BACKUP_HEADERS],
      });
      worksheet["!cols"] = [12, 12, 24, 10, 16, 12, 16, 10, 10].map((wch) => ({ wch }));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "매출");
      XLSX.writeFile(workbook, `매출_백업_${lastDate}.xlsx`, { compression: true });
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "매출 엑셀을 내려받지 못했습니다.");
    }
  }
  function exportReport() {
    download(
      `지표,값\n데이터,${demo ? "가상 시연 데이터" : "업로드 데이터"}\n총매출,${m.revenue}\n거래 건수,${m.transactions}\n평균 객단가,${Math.round(m.average)}\n매출총이익,${m.grossProfit ?? "데이터 없음"}\n매출총이익률,${m.margin ?? "데이터 없음"}\n\n상품명,판매량,매출\n${products.map((p) => `${JSON.stringify(p.name)},${p.quantity},${p.amount}`).join("\n")}`,
      "경영_리포트.csv",
    );
  }
  const salesChart = (
    <section className="panel chart-panel">
      <div className="panel-header">
        <div>
          <h2>매출 추이</h2>
          <p className="panel-subtitle">선택 기간의 매출 흐름을 확인해 보세요</p>
        </div>
        <div className="segmented">
          {["일별", "주별", "월별", "분기별"].map((g) => (
            <Button
              key={g}
              variant="ghost"
              className={granularity === g ? "selected" : ""}
              onClick={() => setGranularity(g)}
            >
              {g}
            </Button>
          ))}
        </div>
      </div>
      <div className="chart-legend">
        <span>
          <i className="legend-dot" />
          선택 기간
        </span>
        <span>단위: 원</span>
      </div>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chart} margin={{ top: 8, right: 13, left: 4, bottom: 5 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-fill)" stopOpacity={0.9} />
                <stop offset="100%" stopColor="var(--chart-fill)" stopOpacity={0.15} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              minTickGap={22}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 9, fill: "var(--muted-foreground)" }}
              tickFormatter={(v) => `${v / 10000}만`}
              width={51}
            />
            <Tooltip
              formatter={(v: number) => [`${won(v)}원`, "매출"]}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 6,
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="var(--primary)"
              strokeWidth={2.5}
              fill="url(#salesFill)"
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
  const productTable = (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>인기 상품 TOP 5</h2>
          <p className="panel-subtitle">매출 기준으로 가장 많이 판매된 상품이에요</p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/sales">
            전체 보기 <ChevronRight />
          </Link>
        </Button>
      </div>
      <div className="table-scroll">
        <table className="product-table">
          <thead>
            <tr>
              <th>상품명</th>
              <th>판매 수량</th>
              <th>매출액</th>
              <th>매출 비중</th>
            </tr>
          </thead>
          <tbody>
            {products.slice(0, 5).map((p, i) => (
              <tr key={p.name}>
                <td>
                  <span className="rank">{i + 1}</span>
                  <span className="product-name">
                    <span className="product-icon">
                      {p.name.includes("크루") ? <ShoppingBag size={15} /> : <Coffee size={15} />}
                    </span>
                    {p.name}
                  </span>
                </td>
                <td>{won(p.quantity)}개</td>
                <td>{won(p.amount)}원</td>
                <td>{m.revenue ? ((p.amount / m.revenue) * 100).toFixed(1) : 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
  const stockPanel = (
    <section className="panel">
      <div className="panel-header">
        <h2>
          재고 주의 알림{" "}
          <span className="badge warning">
            {inventory.filter((p) => p.daily > 0 && p.stock / p.daily <= 3).length}
          </span>
        </h2>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/inventory">
            전체 보기 <ChevronRight />
          </Link>
        </Button>
      </div>
      {inventory.length ? (
        inventory.map((p) => (
          <div className="stock-row" key={p.name}>
            <div>
              <p>{p.name}</p>
              <small>
                현재 {p.stock}
                {p.unit} ·{" "}
                {p.daily > 0
                  ? `약 ${depletion(p.stock, p.daily)?.toFixed(1)}일 후 소진`
                  : "판매 속도 데이터 없음"}
              </small>
            </div>
            <span className="badge warning">
              {p.daily <= 0
                ? "분석 대기"
                : p.stock / p.daily <= 2
                  ? "품절 위험"
                  : p.stock / p.daily <= 3
                    ? "재고 부족"
                    : "정상"}
            </span>
          </div>
        ))
      ) : (
        <div className="empty-state">재고 데이터 없음</div>
      )}
      <div className="stock-bottom">
        <TriangleAlert size={12} />
        {inventory.length
          ? "입고 소요 기간을 고려해 발주를 확인해 주세요."
          : "재고 파일을 연결하면 위험 품목을 확인할 수 있어요."}
      </div>
    </section>
  );
  const checklist = (
    <section className="panel checklist">
      <div className="panel-header">
        <h2>
          {view === "startup" ? "창업 준비 체크리스트" : "오늘의 운영 체크리스트"}{" "}
          <span className="badge neutral">
            {tasks.filter((t) => t.done).length}/{tasks.length}
          </span>
        </h2>
        <Button variant="ghost" size="sm" onClick={() => setModal("task")}>
          <Plus />
          업무 추가
        </Button>
      </div>
      {tasks.map((t, i) => (
        <label className={`checklist-row ${t.done ? "done" : ""}`} key={`${t.text}-${i}`}>
          <input
            type="checkbox"
            checked={t.done}
            onChange={() =>
              setTasks((v) => v.map((item, j) => (j === i ? { ...item, done: !item.done } : item)))
            }
          />
          <span>{t.text}</span>
          <small>{i % 2 ? "매일" : "영업 전"}</small>
        </label>
      ))}
    </section>
  );
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <Link to="/" className="brand">
          <BrandLogo />
          <span className="workspace-brand-name">더 위드<span>사장님나침반</span></span>
        </Link>
        {isAdmin ? (
          <>
            {OPERATOR_MENU.map((group) => (
              <div key={group.label}>
                <div className="nav-label mt-5">{group.label}</div>
                <nav>
                  {group.items.map((n) => (
                    <Link
                      key={n.path}
                      to={n.path}
                      className={`nav-item ${view === (n.view as string) ? "active" : ""}`}
                      onClick={() => setMobile(false)}
                    >
                      <n.icon />
                      {n.label}
                    </Link>
                  ))}
                </nav>
              </div>
            ))}
          </>
        ) : (
          <nav>
            {MEMBER_SIDEBAR.map((n) => (
              <Link key={n.path} to={n.path} className={`nav-item ${view === n.view ? "active" : ""}`} onClick={() => setMobile(false)}>
                <n.icon />
                {n.label}
              </Link>
            ))}
          </nav>
        )}
        <div className="sidebar-bottom">
          {isAdmin && <div className="sidebar-tip">
            <div className="flex items-center gap-2">
              <span className="text-primary">
                <Sparkles size={16} />
              </span>
              <strong>업체 분석을 함께 검토해요</strong>
            </div>
            <p>
              업체별 자료를 확인하고
              <br />
              분석 의견을 검토하세요.
            </p>
            <Button variant="outline" className="w-full text-xs" asChild>
              <Link to="/admin/analysis">
                업체 AI 분석 열기 <ArrowUpRight />
              </Link>
            </Button>
          </div>}
          <Button variant="ghost" className="nav-item" onClick={() => setModal("help")}>
            <CircleHelp />
            도움말
          </Button>
          <div className="account">
            <div className="avatar">{isAdmin ? "관" : "사"}</div>
            <div>
              <strong>{isAdmin ? "컨설팅 운영자" : "사장님"}</strong>
              <small>{isAdmin ? "고객 신청 · 업체 분석 관리" : "상담 · 강의 신청"}</small>
            </div>
            {!isAdmin && <Button
              variant="ghost"
              size="icon"
              aria-label="가게 정보"
              onClick={() => setModal("store")}
            >
              <ChevronDown size={14} />
            </Button>}
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="메뉴 열기"
              onClick={() => setMobile(!mobile)}
            >
              <Menu />
            </Button>
            <Home size={14} />
            <ChevronRight size={12} />
            <span>{title}</span>
          </div>
          <div className="top-actions">
            <span className="demo-status">
              <i className="demo-dot" />
              {view === "dashboard" ? (dashboardClient ? "업체 자료 분석 중" : "업체 선택 대기") : isAdmin ? (isAnalysisWorkspace ? "업체 분석" : "컨설팅 운영 관리") : "상담 · 신청"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="알림"
              onClick={() => setModal("notifications")}
            >
              <Bell size={18} />
            </Button>
            {isOperator && (
              <Button variant="outline" size="sm" onClick={() => navigate({ to: "/" })}>
                <Eye size={16} /> 고객 화면 보기
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate({ to: "/auth" })}>
              {user ? "내 계정" : "로그인"}
            </Button>
          </div>
        </header>
        <main className="content">
          {loading && (
            <div className="storage-banner" role="status">
              저장된 경영 데이터를 불러오고 있습니다…
            </div>
          )}
          {storageError && (
            <div className="storage-banner" role="alert">
              {storageError}
              <Button variant="link" onClick={retryLoad}>
                다시 불러오기
              </Button>
            </div>
          )}
          {clientViews.includes(view) && !["dashboard", "clientAI"].includes(view) && !loading && user && !sales.length && (
            <div className="storage-banner">
              저장된 매출이 없습니다. 매출 파일을 업로드해 주세요.
            </div>
          )}
          <div className="page-heading">
            <div>
              <h1>{title}</h1>
              <p>
                {view === "dashboard"
                  ? "선택한 업체의 자료와 경영 상태를 확인하세요."
                  : view === "assistant"
                    ? "창업과 가게 운영의 고민을 편하게 남겨 주세요."
                    : view === "clientAI"
                      ? "선택 업체의 고민과 자료를 검토하고 분석 의견을 정리하세요."
                    : view === "calendar"
                      ? "추가 자료 마감과 피드백·상담 약속을 확인하세요."
                    : view === "startup"
                      ? "실제 창업 질문을 입력하고 준비 순서를 확인해 보세요."
                      : view === "support"
                        ? "업체 조건에 맞는 공고를 확인하고 상담 피드백을 준비하세요."
                        : view === "consultingApply"
                          ? "고민되는 분야를 고르고 편하게 신청하세요."
                          : view === "applicationStatus"
                            ? "신청 진행 상태를 확인하고 요청받은 자료를 올리세요."
                            : view === "lecturesApply"
                              ? "듣고 싶은 강의를 골라 신청하세요."
                              : view === "applications"
                                ? "컨설팅·강의 신청을 확인하고 접수·승인을 처리하세요."
                                : view === "consulting"
                                  ? "업체별 진행 상태와 확정 약속을 확인하세요."
                                : "데이터를 바탕으로 더 나은 운영을 준비하세요."}
              </p>
            </div>
            <div className="heading-actions">
              {isAnalysisWorkspace && view !== "clientAI" && (view !== "dashboard" || Boolean(dashboardClient)) && (
                <Button variant="outline" onClick={() => setModal("upload")}>
                  <Upload size={14} />
                  데이터 업로드
                </Button>
              )}
              {view === "dashboard" ? (
                <>
                  <Button variant="outline" onClick={exportSalesExcel} disabled={!dashboardClient || !sales.length || loading}>
                    <FileSpreadsheet size={14} />
                    매출 엑셀 다운로드
                  </Button>
                  <Button onClick={exportReport} disabled={!dashboardClient || loading}>
                    <ArrowDownToLine size={14} />
                    리포트 다운로드
                  </Button>
                </>
              ) : isAnalysisWorkspace && view !== "clientAI" ? (
                <Button variant="outline" asChild>
                  <Link to={isOperator ? "/admin/analysis" : "/assistant"}>
                    <Sparkles />
                    AI에게 물어보기
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
          {view === "consultingApply" ? (
            <ConsultingApply />
          ) : view === "applicationStatus" ? (
            <ApplicationStatusLookup />
          ) : view === "lecturesApply" ? (
            <LectureApply />
          ) : view === "applications" ? (
            <ApplicationsList />
          ) : view === "clientAI" ? (
            <ClientAiAnalysis />
          ) : view === "calendar" ? (
            <ConsultationCalendar />
          ) : view === "consulting" ? (
            <ConsultingOverview />
          ) : placeholderViews.includes(view) ? (
            <div className="storage-banner">준비 중입니다. 곧 이 화면에서 이용하실 수 있어요.</div>
          ) : view === "support" ? (
            <SupportPrograms />
          ) : ["assistant", "startup"].includes(view) ? (
            <ConsultationChat
              topic={view === "startup" ? "startup" : "customer"}
              onLogin={() => navigate({ to: "/auth" })}
            />
          ) : (
            <>
              {["sales", "inventory", "profit", "operations"].includes(view) && <ClientPicker />}
              {view === "clientDetail" && applicationId && (
                <ClientDetailHeader
                  applicationId={applicationId}
                  tab={detailTab}
                  setTab={setDetailTab}
                  hasData={sales.length > 0 || inventoryRows.length > 0}
                  importFile={importFile}
                  importing={importing}
                  importError={importError}
                />
              )}
              {view === "dashboard" && isOperator && (
                <>
                  <ScheduleReminders />
                  <DailyBriefing onAsk={() => navigate({ to: "/admin/analysis" })} />
                </>
              )}
              {view === "dashboard" && (
                <div className="mb-6 space-y-3">
                  <label className="flex flex-wrap items-center gap-3 text-base font-bold">
                    업체 선택
                    <select aria-label="업체 선택" className="min-h-12 min-w-64 flex-1 rounded-md border border-border bg-card px-3" value={clientId ?? ""} onChange={(event) => { const id = event.target.value; setClientId(id || null); void navigate({ to: "/dashboard", search: id ? { client: id } : {} }); }}>
                      <option value="">업체를 선택해 주세요</option>
                      {(dashboardClients.data ?? []).filter((row) => row.kind === "consulting").map((row) => (
                        <option key={row.id} value={row.id}>{displayName(row)} · {row.industry || "업종 미입력"}</option>
                      ))}
                    </select>
                  </label>
                  {dashboardClients.isError && <p role="alert">업체 목록을 불러오지 못했습니다.</p>}
                  {dashboardClient ? (
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border pb-4 text-base" aria-label="업체 정보 요약">
                      <strong>{displayName(dashboardClient)}</strong>
                      <span>{dashboardClient.industry || "업종 미입력"}</span>
                      <span>{dashboardClient.areas.join(", ")}</span>
                      <span className="font-bold text-primary">{dashboardClient.status === "자료 요청" ? "승인 · 자료 요청" : dashboardClient.status}</span>
                      <Button variant="link" asChild><Link to="/admin/applications/$id" params={{ id: dashboardClient.id }}>신청·자료 관리</Link></Button>
                    </p>
                  ) : <p className="text-muted-foreground">업체를 선택하면 경영 상태를 확인할 수 있어요.</p>}
                </div>
              )}
              {(view !== "dashboard" || (dashboardClient && !loading)) && <>
              <div className="flex items-center justify-between mb-4 gap-3">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <CalendarDays size={14} />
                  {lastDate.slice(0, 4)}년 {lastDate.slice(5, 7)}월 경영 현황{" "}
                  <span className="badge neutral">{demo ? "가상 데이터" : "업로드 데이터"}</span>
                </div>
                <select
                  aria-label="분석 기간"
                  className="border border-border rounded-md bg-card text-xs px-2 py-2"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  <option value="7">최근 7일</option>
                  <option value="14">최근 14일</option>
                  <option value="30">최근 30일</option>
                  <option value="all">전체 기간</option>
                </select>
              </div>
              <div className="kpi-grid">
                {(view !== "dashboard" || available.sales) && <section className="kpi" {...dashboardLink("/sales", "총매출 분석 상세")}>
                  <div className="kpi-top">
                    총매출
                    <Wallet />
                  </div>
                  <div className="kpi-value">
                    {won(m.revenue)}
                    <small>원</small>
                  </div>
                  <div className="kpi-note">
                    {growth !== null ? (
                      <>
                        <b>
                          <ArrowUpRight size={12} />
                          {growth >= 0 ? "+" : ""}
                          {growth.toFixed(1)}%
                        </b>
                        이전 {days}일 대비
                      </>
                    ) : (
                      <>
                        <b>
                          <TrendingUp size={12} />
                          매출 합계
                        </b>
                        이전 기간 데이터 없음
                      </>
                    )}
                  </div>
                </section>}
                {(view !== "dashboard" || available.sales) && <section className="kpi" {...dashboardLink("/sales", "거래 건수 분석 상세")}>
                  <div className="kpi-top">
                    거래 건수
                    <CreditCard />
                  </div>
                  <div className="kpi-value">
                    {won(m.transactions)}
                    <small>건</small>
                  </div>
                  <div className="kpi-note">
                    <b>객단가 {won(m.average)}원</b>선택 기간 기준
                  </div>
                </section>}
                {(view !== "dashboard" || available.profit) && <section className="kpi" {...dashboardLink("/profit", "매출총이익 분석 상세")}>
                  <div className="kpi-top">
                    매출총이익
                    <ChartNoAxesCombined />
                  </div>
                  <div className="kpi-value">
                    {m.grossProfit === null ? "데이터 없음" : won(m.grossProfit)}
                    {m.grossProfit !== null && <small>원</small>}
                  </div>
                  <div className="kpi-note">
                    <b>
                      {m.margin !== null ? `이익률 ${m.margin.toFixed(1)}%` : "원가 데이터 필요"}
                    </b>
                    영업비용 제외
                  </div>
                </section>}
                {(view !== "dashboard" || available.inventory) && <section className="kpi" {...dashboardLink("/inventory", "재고 주의 상품 분석 상세")}>
                  <div className="kpi-top">
                    재고 주의 상품
                    <Package />
                  </div>
                  <div className="kpi-value">
                    {inventory.length
                      ? inventory.filter((p) => p.daily > 0 && p.stock / p.daily <= 3).length
                      : "—"}
                    <small>개</small>
                  </div>
                  <div className="kpi-note">
                    <b className="warning">
                      <TriangleAlert size={12} />
                      {inventory.length
                        ? `품절 위험 ${inventory.filter((p) => p.daily > 0 && p.stock / p.daily <= 2).length}개`
                        : "재고 데이터 없음"}
                    </b>
                    {inventory.length ? "입고 일정 확인" : ""}
                  </div>
                </section>}
              </div>
              {aView === "dashboard" && (
                <div className="space-y-5">
                  {!available.sales && missing("매출·상품 분석")}
                  {available.sales && (
                    <div className="dashboard-grid">
                      <div {...dashboardLink("/sales", "매출 추이 분석 상세")}>{salesChart}</div>
                      <div {...dashboardLink("/sales", "인기 상품 분석 상세")}>{productTable}</div>
                    </div>
                  )}
                  {!available.inventory ? missing("재고·발주 관리") : <div {...dashboardLink("/inventory", "재고 주의 품목 상세")}>{stockPanel}</div>}
                  {!available.profit && missing("수익성 분석")}
                  {missing("고객·운영 관리")}
                </div>
              )}
              {aView === "sales" && (
                <>
                  {salesChart}
                  <div className="wide-panel">{productTable}</div>
                </>
              )}
              {aView === "profit" && (
                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>상품별 수익성</h2>
                      <p className="panel-subtitle">매출과 매출원가를 기준으로 계산한 매출총이익</p>
                    </div>
                  </div>
                  <div className="table-scroll">
                    <table className="product-table">
                      <thead>
                        <tr>
                          <th>상품명</th>
                          <th>매출액</th>
                          <th>매출원가</th>
                          <th>매출총이익</th>
                          <th>이익률</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((p) => (
                          <tr key={p.name}>
                            <td>{p.name}</td>
                            <td>{won(p.amount)}원</td>
                            <td>{p.cost === null ? "데이터 없음" : `${won(p.cost)}원`}</td>
                            <td>
                              {p.cost === null ? "데이터 없음" : `${won(p.amount - p.cost)}원`}
                            </td>
                            <td>
                              {p.cost !== null && p.amount
                                ? `${(((p.amount - p.cost) / p.amount) * 100).toFixed(1)}%`
                                : "데이터 없음"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="section-info">
                    매출총이익 = 매출액 − 매출원가. 임대료·인건비·수수료 등 영업비용을 제외하기 전
                    금액이며, 순이익 또는 영업이익이 아닙니다.
                  </p>
                </section>
              )}
              {aView === "inventory" && (
                <>
                  <section className="panel">
                    <div className="panel-header">
                      <div>
                        <h2>재고 현황 및 발주 추천</h2>
                        <p className="panel-subtitle">
                          {demo
                            ? "가상 카페의 재고 데이터 · 추천 신뢰도 낮음"
                            : inventory.length
                              ? "저장된 재고 기준 · 예상치는 검토가 필요합니다"
                              : "재고 데이터 없음"}
                        </p>
                      </div>
                    </div>
                    {inventory.length ? (
                      <div className="table-scroll">
                        <table className="product-table">
                          <thead>
                            <tr>
                              <th>상품명</th>
                              <th>현재 재고</th>
                              <th>예상 소진</th>
                              <th>추천 수량</th>
                              <th>발주 상태</th>
                            </tr>
                          </thead>
                          <tbody>
                            {inventory.map((p) => (
                              <tr key={p.name}>
                                <td>{p.name}</td>
                                <td>
                                  {p.stock}
                                  {p.unit}
                                </td>
                                <td>{depletion(p.stock, p.daily)?.toFixed(1)}일</td>
                                <td>
                                  {recommendedOrder(
                                    p.daily * p.lead,
                                    p.safety,
                                    p.stock,
                                    p.incoming,
                                  )}
                                  {p.unit}
                                </td>
                                <td>
                                  <Button
                                    variant={
                                      confirmedOrders.includes(p.name) ? "secondary" : "outline"
                                    }
                                    size="sm"
                                    onClick={() => setOrder(p)}
                                    disabled={confirmedOrders.includes(p.name)}
                                  >
                                    {confirmedOrders.includes(p.name) ? "확인 완료" : "추천 검토"}
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="empty-state">
                        매출 파일에 재고 정보가 없습니다. 현재 화면에서는 발주량을 계산할 수 없어요.
                      </div>
                    )}
                    <div className="section-info">
                      추천량 = 입고 기간의 예상 수요 + 안전 재고 − 현재고 − 입고 예정량. 예측치는
                      실제 주문이 아니며, 최소 발주 단위와 유통기한은 사장님이 확인해야 합니다.
                    </div>
                  </section>
                </>
              )}
              {aView === "operations" && (
                <>
                  <OperationsAnalysis />
                  {checklist}
                  <div className="lower-grid">
                    <section className="panel">
                      <div className="panel-header">
                        <h2>고객 문의</h2>
                        <Button variant="outline" size="sm" asChild>
                          <Link to="/admin/analysis">
                            답변 초안 작성 <MessageSquare />
                          </Link>
                        </Button>
                      </div>
                      <div className="empty-state">접수된 문의 데이터가 없습니다.</div>
                    </section>
                    <section className="panel">
                      <div className="panel-header">
                        <h2>기기 오류 현황</h2>
                      </div>
                      <div className="empty-state">기기 오류 데이터 없음</div>
                    </section>
                  </div>
                </>
              )}
              {view === "clientDetail" && applicationId && (
                <ClientReportEditor
                  key={applicationId}
                  applicationId={applicationId}
                  currentArea={detailTab}
                  sales={selected}
                  inventory={inventoryRows}
                  loading={loading}
                />
              )}
              </>}
            </>
          )}
          <footer className="footer">
            <span className="flex items-center gap-1">
              <ShieldCheck size={12} />
              {isAdmin
                ? "고객 신청과 업체 자료는 운영자만 확인할 수 있습니다."
                : demo
                ? "이 화면의 매출·상품·재고는 가상 시연 데이터입니다."
                : "매출·재고와 상담 기록은 내 계정에 저장됩니다."}
            </span>
            <span>더 위드 : 사장님나침반 · 작은 사업의 든든한 파트너</span>
          </footer>
        </main>
        {isAnalysisWorkspace && view !== "clientAI" && (
          <Button className="floating-ai" asChild>
            <Link to={isOperator ? "/admin/analysis" : "/assistant"}>
              <Sparkles />
              {isOperator ? "업체 AI 분석" : "사장님 AI 비서"}
            </Link>
          </Button>
        )}
      </div>
      {modal === "upload" && (
        <Modal title="경영 데이터 업로드" onClose={() => setModal(null)}>
          {!user && (
            <div className="storage-banner">
              내 데이터를 저장하려면 로그인해 주세요.
              <Button onClick={() => navigate({ to: "/auth" })}>로그인 / 회원가입</Button>
            </div>
          )}
          <div className="segmented mb-4">
            {(["sales", "inventory"] as const).map((type) => (
              <Button
                key={type}
                variant="ghost"
                className={uploadType === type ? "selected" : ""}
                onClick={() => {
                  setUploadType(type);
                  setFileName("");
                  setImportError("");
                }}
              >
                {type === "sales" ? "매출 데이터" : "재고 데이터"}
              </Button>
            ))}
          </div>
          <label className="upload-zone">
            <Upload size={28} />
            <p>{importing ? "데이터를 읽고 있어요…" : "엑셀·CSV 파일을 선택해 주세요"}</p>
            <small>.xlsx, .xls, .csv · 첫 번째 시트 분석</small>
            <input
              aria-label="데이터 파일"
              type="file"
              className="hidden"
              accept=".csv,.xlsx,.xls"
              disabled={importing || !user}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importFile(f);
              }}
            />
          </label>
          <div className="format-note">
            {uploadType === "sales" ? (
              <>
                필수 항목: <code>날짜</code>, <code>매출</code>
              </>
            ) : (
              <>
                필수 항목: <code>기준일</code>, <code>상품명</code>, <code>현재재고</code>
              </>
            )}
            <br />
            선택 항목: 카테고리, 상품명, 수량, 거래건수, 매출원가, 상태 (재고: 단위, 일평균판매,
            입고소요일, 안전재고, 입고예정, 단위원가 또는 매입단가)
            <br />
            날짜 형식: YYYY-MM-DD · 상태가 취소·환불이면 합계에서 제외
            <br />
            개인정보가 포함된 열은 업로드 전에 삭제해 주세요.
            <br />
            로그인 계정에 저장되며 새로고침 후에도 복원됩니다.
          </div>
          {importError && (
            <p role="alert" className="form-error">
              {importError}
            </p>
          )}
          {fileName && !importError && (
            <p className="form-success">
              <Check size={14} className="inline mr-1" />
              {fileName} · 저장 완료
            </p>
          )}
          <div className="flex justify-between gap-2">
            <Button
              variant="outline"
              onClick={() =>
                download(
                  uploadType === "sales"
                    ? "날짜,카테고리,상품명,수량,매출,거래건수,매출원가,상태\n2026-11-14,음료,아메리카노,10,45000,8,15000,완료"
                    : "기준일,카테고리,상품명,현재재고,단위,일평균판매,입고소요일,안전재고,입고예정,단위원가\n2026-11-14,음료,우유,8,개,4,3,4,0,1500",
                  uploadType === "sales" ? "매출_양식.csv" : "재고_양식.csv",
                )
              }
            >
              <FileSpreadsheet />
              양식 다운로드
            </Button>
            <Button onClick={() => setModal(null)}>확인</Button>
          </div>
        </Modal>
      )}
      {modal === "task" && (
        <Modal title="운영 업무 추가" onClose={() => setModal(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newTask.trim()) {
                setTasks((v) => [...v, { text: newTask.trim(), done: false }]);
                setNewTask("");
                setModal(null);
              }
            }}
          >
            <label className="block text-xs mb-2" htmlFor="task">
              업무명
            </label>
            <input
              id="task"
              className="border rounded-md bg-background p-3 w-full mb-4"
              placeholder="예: 소모품 재고 확인"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              required
            />
            <Button type="submit" className="w-full">
              업무 추가
            </Button>
          </form>
        </Modal>
      )}
      {order && (
        <Modal title="발주 추천 검토" onClose={() => setOrder(null)}>
          <div className="order-details">
            <strong>{order.name}</strong>
            <p>
              일평균 판매: {order.daily}
              {order.unit}
              <br />
              입고 소요: {order.lead}일 · 안전 재고: {order.safety}
              {order.unit}
              <br />
              현재고: {order.stock}
              {order.unit} · 입고 예정: {order.incoming}
              {order.unit}
            </p>
            <p className="text-primary font-semibold">
              추천 수량:{" "}
              {recommendedOrder(
                order.daily * order.lead,
                order.safety,
                order.stock,
                order.incoming,
              )}
              {order.unit}
            </p>
            <p className="text-muted-foreground text-xs">
              데이터 기반 예측이며 검토가 필요합니다. 확인은 검토 상태만 변경하며 공급업체에 실제
              주문하지 않습니다.
            </p>
          </div>
          <Button
            className="w-full mt-4"
            onClick={() => {
              setConfirmedOrders((v) => [...v, order.name]);
              setOrder(null);
            }}
          >
            <Check />
            추천 확인 완료
          </Button>
        </Modal>
      )}
      {modal === "notifications" && (
        <Modal title="알림" onClose={() => setModal(null)}>
          <div className="notification-list">
            {isOperator && <p className="mb-4">접수 문자 알림은 아직 연결되지 않았습니다. 신청 접수는 신청 목록에서 확인해 주세요.</p>}
            {demo ? (
              <>
                <p>
                  <TriangleAlert size={15} className="inline text-warning mr-2" />
                  우유와 크루아상 재고를 확인해 주세요.
                </p>
                <p>
                  <FileSpreadsheet size={15} className="inline text-primary mr-2" />
                  현재 가상 데이터로 체험 중입니다.
                </p>
              </>
            ) : (
              <p>새로운 알림이 없습니다.</p>
            )}
          </div>
        </Modal>
      )}
      {modal === "help" && (
        <Modal title="사장님나침반 도움말" onClose={() => setModal(null)}>
          <div className="notification-list">
            <p>1. 매출 파일을 업로드해 경영 현황을 확인하세요.</p>
            <p>2. 매출원가가 있으면 상품 수익성을 계산합니다.</p>
            <p>3. AI 경영비서에게 운영·창업 고민을 물어보세요.</p>
            <p className="text-muted-foreground text-xs">
              매출·재고·상담은 계정별로 저장됩니다. 체크리스트·발주 확인은 현재 화면에만 유지됩니다.
              중요한 결정은 AI 답변과 원본 자료를 함께 검토해 주세요.
            </p>
          </div>
        </Modal>
      )}
      {modal === "store" && (
        <Modal title="우리 가게" onClose={() => setModal(null)}>
          <div className="notification-list">
            <Store className="text-primary" />
            <p>
              {demo
                ? "가상 카페 데이터를 사용하는 체험 공간입니다."
                : "업로드한 매출 데이터를 분석하는 공간입니다."}
            </p>
            <p className="text-muted-foreground text-xs">
              실제 사업장 이름·주소·연락처는 저장하지 않습니다.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                showDemo();
                setFileName("");
                setModal(null);
              }}
            >
              샘플 데이터로 돌아가기
            </Button>
            {savedFileName && (
              <Button
                variant="outline"
                onClick={() => {
                  showSaved();
                  setModal(null);
                }}
              >
                저장된 분석 보기
              </Button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

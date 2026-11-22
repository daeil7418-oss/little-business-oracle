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
  Leaf,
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { metrics, won, depletion, recommendedOrder, normalizeRows } from "@/lib/business";
import { spreadsheetFileError } from "@/lib/sales-storage";
import { SALES_BACKUP_HEADERS, salesBackupRows } from "@/lib/sales-backup";
import deskImage from "@/assets/business-desk.jpg";
import { useBusinessState } from "@/components/business-context";
import { OperationsAnalysis } from "./operations-analysis";
import { ConsultationChat, ConsultationHistory } from "./consultation-chat";
import { WeatherCard } from "./weather-card";
import { SupportPrograms } from "./support-programs";
import { ApplicationsList, ConsultingApply, LectureApply } from "./application-forms";
import { ApplicationStatusLookup } from "./application-status";
import { ClientDetailHeader, ClientPicker } from "./client-views";
import { ClientReportEditor } from "./client-report-editor";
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
  | "consulting";
const placeholderViews: string[] = ["lectures", "consulting"];
const formViews: string[] = [
  "consultingApply",
  "applicationStatus",
  "lecturesApply",
  "applications",
];
const clientViews: string[] = ["sales", "inventory", "profit", "operations", "clientDetail"];
const PARTNER_ORDER: string[] = [
  "assistant",
  "consultingApply",
  "applicationStatus",
  "lecturesApply",
  "support",
];
const adminNav = [
  {
    view: "applications",
    path: "/admin/applications",
    label: "컨설팅 신청 관리",
    icon: ClipboardList,
  },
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
    if (view === "clientDetail" && applicationId) setClientId(applicationId);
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
  const [draggingSales, setDraggingSales] = useState(false);
  const dashboardFileRef = useRef<HTMLInputElement>(null);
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
    [...nav, ...adminNav].find((n) => n.view === view)?.label ??
    (view === "startup"
      ? "창업 상담"
      : view === "consulting"
        ? "컨설팅 준비"
        : view === "clientDetail"
          ? "업체 상세"
          : "경영 대시보드");
  const isAdmin = isOperator;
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
          <span className="brand-icon">
            <Leaf size={23} />
          </span>
          사장님
          <span>
            <small>AI</small>
          </span>
        </Link>
        {isAdmin && (
          <>
            <div className="nav-label">내 사업 관리</div>
            <nav>
              {[...nav.slice(0, 5), ...adminNav].map((n) => (
                <Link
                  key={n.view}
                  to={n.path}
                  className={`nav-item ${view === n.view ? "active" : ""}`}
                  onClick={() => setMobile(false)}
                >
                  <n.icon />
                  {n.label}
                </Link>
              ))}
            </nav>
          </>
        )}
        <div className={`nav-label ${isAdmin ? "mt-5" : ""}`}>사장님의 든든한 파트너</div>
        <nav>
          {nav
            .slice(5)
            .filter((n) => n.view !== "startup")
            .sort((a, b) => PARTNER_ORDER.indexOf(a.view) - PARTNER_ORDER.indexOf(b.view))
            .map((n) => (
              <Link
                key={n.view}
                to={n.path}
                className={`nav-item ${view === n.view ? "active" : ""}`}
                onClick={() => setMobile(false)}
              >
                <n.icon />
                {n.label}
                {n.view === "assistant" && <span className="badge">AI</span>}
              </Link>
            ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="flex items-center gap-2">
              <span className="text-primary">
                <Sparkles size={16} />
              </span>
              <strong>혼자 고민하지 마세요</strong>
            </div>
            <p>
              작은 질문부터 중요한 결정까지
              <br />
              AI 경영비서와 함께하세요.
            </p>
            <Button variant="outline" className="w-full text-xs" asChild>
              <Link to="/assistant">
                경영비서에게 물어보기 <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <Button variant="ghost" className="nav-item" onClick={() => setModal("help")}>
            <CircleHelp />
            도움말
          </Button>
          <div className="account">
            <div className="avatar">사</div>
            <div>
              <strong>우리 가게</strong>
              <small>{demo ? "가상 카페 · 체험 공간" : "내 사업 · 분석 공간"}</small>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="가게 정보"
              onClick={() => setModal("store")}
            >
              <ChevronDown size={14} />
            </Button>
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
              {demo ? "샘플 데이터로 체험 중" : "업로드 데이터 분석 중"}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="알림"
              onClick={() => setModal("notifications")}
            >
              <Bell size={18} />
            </Button>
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
          {!loading && user && !sales.length && (
            <div className="storage-banner">
              저장된 매출이 없습니다. 매출 파일을 업로드해 주세요.
            </div>
          )}
          <div className="page-heading">
            <div>
              <h1>{title}</h1>
              <p>
                {view === "dashboard"
                  ? "우리 가게의 흐름, 한눈에 확인하고 한발 앞서 준비하세요."
                  : view === "assistant"
                    ? "매일 저장되는 오늘의 브리핑과 데이터 기반 상담"
                    : view === "startup"
                      ? "실제 창업 질문을 입력하고 준비 순서를 확인해 보세요."
                      : view === "support"
                        ? "공고에 적힌 근거로 내게 맞는 지원사업을 찾아보세요."
                        : view === "consultingApply"
                          ? "고민되는 분야를 고르고 편하게 신청하세요."
                          : view === "applicationStatus"
                            ? "신청 진행 상태를 확인하고 요청받은 자료를 올리세요."
                            : view === "lecturesApply"
                              ? "듣고 싶은 강의를 골라 신청하세요."
                              : view === "applications"
                                ? "들어온 컨설팅·강의 신청을 한눈에 확인하세요."
                                : "데이터를 바탕으로 더 나은 운영을 준비하세요."}
              </p>
            </div>
            <div className="heading-actions">
              {!["assistant", "startup", "support", ...placeholderViews, ...formViews].includes(
                view,
              ) && (
                <Button variant="outline" onClick={() => setModal("upload")}>
                  <Upload size={14} />
                  데이터 업로드
                </Button>
              )}
              {view === "dashboard" ? (
                <>
                  <Button variant="outline" onClick={exportSalesExcel} disabled={!sales.length}>
                    <FileSpreadsheet size={14} />
                    매출 엑셀 다운로드
                  </Button>
                  <Button onClick={exportReport}>
                    <ArrowDownToLine size={14} />
                    리포트 다운로드
                  </Button>
                </>
              ) : (
                <Button variant="outline" asChild>
                  <Link to="/assistant">
                    <Sparkles />
                    AI에게 물어보기
                  </Link>
                </Button>
              )}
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
          ) : placeholderViews.includes(view) ? (
            <div className="storage-banner">준비 중입니다. 곧 이 화면에서 이용하실 수 있어요.</div>
          ) : view === "support" ? (
            <SupportPrograms />
          ) : ["assistant", "startup"].includes(view) ? (
            <ConsultationChat
              topic={view === "startup" ? "startup" : "business"}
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
              {aView === "dashboard" && <WeatherCard />}
              {aView === "dashboard" && (
                <section
                  className={`panel dashboard-sales-upload${draggingSales ? " is-dragging" : ""}`}
                  aria-labelledby="dashboard-sales-upload-title"
                  onDragEnter={(e) => {
                    e.preventDefault();
                    if (!importing) setDraggingSales(true);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "copy";
                  }}
                  onDragLeave={(e) => {
                    const next = e.relatedTarget;
                    if (!(next instanceof Node && e.currentTarget.contains(next))) {
                      setDraggingSales(false);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDraggingSales(false);
                    if (importing) return;
                    if (!user) {
                      setImportError("매출을 저장하려면 먼저 로그인해 주세요.");
                      return;
                    }
                    const file = e.dataTransfer.files[0];
                    if (file) importFile(file, "sales");
                  }}
                >
                  <input
                    ref={dashboardFileRef}
                    aria-label="대시보드 매출 엑셀 파일"
                    type="file"
                    className="hidden"
                    accept=".xlsx,.xls,.csv"
                    disabled={importing || !user}
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      if (file) importFile(file, "sales");
                      e.currentTarget.value = "";
                    }}
                  />
                  <div className="dashboard-upload-icon">
                    <FileSpreadsheet />
                  </div>
                  <div className="dashboard-upload-copy">
                    <h2 id="dashboard-sales-upload-title">매출 엑셀 바로 업로드</h2>
                    <p>
                      {draggingSales
                        ? "여기에 놓으면 바로 업로드됩니다."
                        : "원가·수익률을 직접 입력하지 말고 매출 파일을 끌어다 놓으세요."}
                    </p>
                    <small>.xlsx, .xls, .csv · 10MB 이하 · 매출원가와 수익률 자동 계산</small>
                  </div>
                  <Button
                    disabled={importing}
                    onClick={() => {
                      if (!user) navigate({ to: "/auth" });
                      else dashboardFileRef.current?.click();
                    }}
                  >
                    <Upload />
                    {importing ? "읽는 중…" : user ? "매출 엑셀 업로드" : "로그인 후 업로드"}
                  </Button>
                  {(fileName || importError) && (
                    <p className={importError ? "form-error" : "form-success"} role="status">
                      {importError || (
                        <>
                          <Check size={14} className="inline mr-1" />
                          {fileName} · 저장 및 원가·수익률 계산 완료
                        </>
                      )}
                    </p>
                  )}
                </section>
              )}
              {aView === "dashboard" && (
                <section className="welcome">
                  <img
                    className="welcome-photo"
                    src={deskImage}
                    alt="초록색 커피잔과 업무 수첩"
                    width={768}
                    height={512}
                  />
                  <div className="welcome-copy">
                    <div className="eyebrow">
                      <Sparkles size={13} />
                      사장님을 위한 오늘의 브리핑
                    </div>
                    <h2>가게의 하루를 살피는, 든든한 AI 경영비서</h2>
                    <p>
                      {inventory.length
                        ? "가상 카페의 매출 흐름과 재고를 살펴보고, 오늘의 운영을 준비해 보세요."
                        : "새로 연결한 매출 데이터를 살펴보고, 다음 운영을 준비해 보세요."}
                    </p>
                    <Button variant="link" asChild>
                      <Link to="/assistant">
                        오늘의 경영 리포트 확인하기 <ArrowRight size={13} />
                      </Link>
                    </Button>
                  </div>
                </section>
              )}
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
                <section className="kpi">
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
                </section>
                <section className="kpi">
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
                </section>
                <section className="kpi">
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
                </section>
                <section className="kpi">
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
                      {demo
                        ? `품절 위험 ${inventory.filter((p) => p.daily > 0 && p.stock / p.daily <= 2).length}개`
                        : "재고 데이터 없음"}
                    </b>
                    {inventory.length ? "입고 일정 확인" : ""}
                  </div>
                </section>
              </div>
              {aView === "dashboard" && (
                <>
                  <div className="dashboard-grid">
                    {salesChart}
                    <section className="panel insight-panel">
                      <div className="panel-header">
                        <h2 className="ai-heading">
                          <Sparkles size={17} />
                          경영 인사이트
                        </h2>
                        <span className="badge">{demo ? "샘플 분석" : "데이터 분석"}</span>
                      </div>
                      <div className="insight-item">
                        <span className="insight-symbol">
                          <TrendingUp />
                        </span>
                        <div>
                          <h3>매출 흐름을 확인하세요</h3>
                          <p>
                            선택 기간 총매출은{" "}
                            <strong className="text-primary">{won(m.revenue)}원</strong>이에요.
                            <br />
                            요일별 변화와 인기 상품을 함께 살펴보세요.
                          </p>
                        </div>
                      </div>
                      <div className="insight-item">
                        <span className="insight-symbol warn">
                          <Package />
                        </span>
                        <div>
                          <h3>
                            {inventory.length
                              ? "저장된 재고를 확인하세요"
                              : "재고 데이터를 연결해 주세요"}
                          </h3>
                          <p>
                            {inventory.length
                              ? `등록된 ${inventory.length}개 품목의 판매 속도와 입고 일정을 함께 확인해 주세요.`
                              : "현재 재고 정보가 없어 발주량을 추천할 수 없어요."}
                          </p>
                        </div>
                      </div>
                      <div className="insight-item">
                        <span className="insight-symbol">
                          <Coffee />
                        </span>
                        <div>
                          <h3>
                            {products[0]?.name ?? "상품 데이터 없음"}
                            {products.length ? "의 매출 비중이 가장 높아요" : ""}
                          </h3>
                          <p>
                            {products[0] && m.revenue
                              ? `전체 매출의 ${((products[0].amount / m.revenue) * 100).toFixed(1)}%를 차지해요. 상품 원가도 함께 점검해 보세요.`
                              : "상품별 판매 내역을 확인해 주세요."}
                          </p>
                        </div>
                      </div>
                      <div className="insight-foot">
                        <span>현재 데이터 기준 · 수치 기반 요약</span>
                        <Button variant="link" asChild>
                          <Link to="/assistant">
                            AI 상세 분석 <ArrowRight size={12} />
                          </Link>
                        </Button>
                      </div>
                    </section>
                  </div>
                  <div className="lower-grid">
                    {productTable}
                    {stockPanel}
                  </div>
                  <OperationsAnalysis />
                  {checklist}
                  <ConsultationHistory />
                </>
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
                          <Link to="/assistant">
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
              {view === "clientDetail" && applicationId && detailTab && (
                <ClientReportEditor
                  key={applicationId}
                  applicationId={applicationId}
                  currentArea={detailTab}
                  sales={selected}
                  inventory={inventoryRows}
                  loading={loading}
                />
              )}
            </>
          )}
          <footer className="footer">
            <span className="flex items-center gap-1">
              <ShieldCheck size={12} />
              {demo
                ? "이 화면의 매출·상품·재고는 가상 시연 데이터입니다."
                : "매출·재고와 상담 기록은 내 계정에 저장됩니다."}
            </span>
            <span>사장님 AI · 작은 사업의 든든한 파트너</span>
          </footer>
        </main>
        {!["assistant", "startup", "support"].includes(view) && (
          <Button className="floating-ai" asChild>
            <Link to="/assistant">
              <Sparkles />
              AI 경영비서에게 질문하기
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
        <Modal title="사장님 AI 도움말" onClose={() => setModal(null)}>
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

import { EXAMPLE_REPORT, exampleBreakEven, exampleCost } from "@/lib/example-report";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import { PageContextImage } from "@/components/page-context-image";
import analysisImage from "@/assets/store-profit-review.png.asset.json";

// 예시 데이터: 실제 고객 자료가 아닙니다.
const invest = [{ name: "보증금", v: 3000 }, { name: "권리금", v: 1500 }, { name: "인테리어", v: 2500 }, { name: "설비·집기", v: 1200 }, { name: "운영 예비비", v: 800 }];
const monthly = [1, 2, 3, 4, 5, 6].map((m, i) => ({ m: `${m}개월`, 매출: 1800 + i * 250, 비용: exampleCost(1800 + i * 250) }));
const bep = [0, 1000, 2000, 3000, 4000].map((s) => ({ 매출: `${s}만`, 총비용: exampleCost(s), 매출액: s }));
const competitors = [{ n: "예시 A 식당", d: "도보 3분", p: "9,000원", h: "11~21시", s: "점심 손님 많음" }, { n: "예시 B 분식", d: "도보 5분", p: "6,500원", h: "10~20시", s: "배달 중심" }, { n: "예시 C 국수", d: "도보 8분", p: "8,000원", h: "11~15시", s: "단골 위주" }];
const colors = ["var(--primary)", "var(--warm)", "var(--success)", "var(--muted-foreground)", "var(--chart-previous)"];
const sections = [
  ["창업 아이템 분석", "손칼국수 전문점: 점심 수요가 꾸준한 업종이지만 조리 인력 확보가 관건입니다."],
  ["상권 분석", "역 앞 유동 인구는 평일 점심에 몰리고, 주말은 절반 수준으로 가정했습니다."],
  ["창업 초기 투자비", "총 9,000만 원(예시) 중 보증금·인테리어 비중이 가장 큽니다."],
  ["예상 매출", "첫 달 1,800만 원에서 매달 250만 원씩 늘어 6개월째 3,050만 원이 되는 가상 시나리오입니다."],
  ["월 고정비·변동비", "고정비 1,100만 원(임대료·인건비·관리비), 변동비는 매출의 약 38%로 가정했습니다."],
  ["손익분기점", "위 가정이면 월 매출 약 1,780만 원에서 손익이 같아집니다."],
  ["위험 요소 및 대응", "인건비 상승, 주말 매출 저조 → 주말 메뉴 축소, 1인 운영 시간대 검토."],
  ["종합 의견", "조건부 추천: 권리금 협상과 인력 계획이 확정되면 진행을 권합니다."],
  ["실행 계획", "1) 권리금 재협상 2) 메뉴 원가표 작성 3) 인력 채용 계획 4) 개업 일정 확정"],
];

export const Route = createFileRoute("/analysis-example")({
  head: () => ({ meta: [
    { title: "분석 결과 예시 | 더 위드 사장님나침반" },
    { name: "description", content: "더 위드가 드리는 창업 분석 보고서가 어떤 모습인지 예시로 확인하세요." },
    { property: "og:title", content: "분석 결과 예시 | 더 위드 사장님나침반" },
    { property: "og:description", content: "예시 데이터로 만든 창업 분석 보고서 화면입니다." },
    { property: "og:image", content: analysisImage.url }, { name: "twitter:image", content: analysisImage.url },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Example,
});

function Example() {
  return <SiteShell><section className="home-section"><div className="home-container">
    <p className="home-eyebrow">분석 결과 예시</p>
    <h1 className="site-page-title">이런 보고서를 받아보실 수 있어요.</h1>
    <PageContextImage src={analysisImage.url} alt="매장 매출과 비용 자료를 검토하는 분석 안내 이미지" />
    <p className="site-sample-badge" role="note"><TriangleAlert /> 아래 숫자는 모두 설명을 위한 <strong>예시 데이터</strong>입니다. 실제 고객 자료가 아니며, 예상 매출과 수익은 가정에 기반한 추정치입니다.</p>
    <div className="site-lead"><p><strong>분석 기준일: {EXAMPLE_REPORT.asOf}</strong> · 출처: 더 위드가 설명을 위해 구성한 가상 시나리오. 투자금·매출·비용·경쟁업체 정보 모두 실제 조사 자료가 아닙니다.</p><p>금액 단위: 만 원. 고정비 {EXAMPLE_REPORT.fixedCosts.toLocaleString("ko-KR")}만 원, 변동비율 {EXAMPLE_REPORT.variableCostRate * 100}%. 월 총비용 = 고정비 + 매출 × 변동비율. 예시 손익 = 매출 − 총비용이며, 세금·금융비용·감가상각은 별도로 반영하지 않았습니다.</p><p>손익분기점 = 고정비 ÷ (1 − 변동비율) = 1,100 ÷ 0.62 = 약 {Math.round(exampleBreakEven()).toLocaleString("ko-KR")}만 원/월. 보증금은 회수 가능한 자금이므로 초기 필요 자금에는 포함하되 월 비용에는 넣지 않았습니다.</p><p>현장 상황과 실제 결과는 가정과 달라질 수 있습니다. 매출·수익·창업 성공을 보장하지 않습니다.</p></div>
    <div className="site-chart-grid">
      <article className="home-service-card"><h3>초기 투자금 구성 (만 원, 예시)</h3><div className="site-chart"><ResponsiveContainer><PieChart><Pie data={invest} dataKey="v" nameKey="name" outerRadius={95} label={(e) => e.name}>{invest.map((_, i) => <Cell key={i} fill={colors[i]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></article>
      <article className="home-service-card"><h3>월 예상 매출·비용 (만 원, 예시)</h3><div className="site-chart"><ResponsiveContainer><BarChart data={monthly}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="m" /><YAxis /><Tooltip /><Legend /><Bar dataKey="매출" fill="var(--primary)" /><Bar dataKey="비용" fill="var(--chart-previous)" /></BarChart></ResponsiveContainer></div></article>
      <article className="home-service-card"><h3>손익분기점 (만 원, 예시)</h3><div className="site-chart"><ResponsiveContainer><LineChart data={bep}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="매출" /><YAxis /><Tooltip /><Legend /><Line dataKey="매출액" stroke="var(--primary)" strokeWidth={3} /><Line dataKey="총비용" stroke="var(--warm)" strokeWidth={3} /></LineChart></ResponsiveContainer></div></article>
      <article className="home-service-card"><h3>경쟁업체 비교 (예시)</h3><div className="site-table-wrap"><table className="site-table"><thead><tr><th>업체</th><th>거리</th><th>대표 가격</th><th>영업시간</th><th>특징</th></tr></thead><tbody>{competitors.map((c) => <tr key={c.n}><td>{c.n}</td><td>{c.d}</td><td>{c.p}</td><td>{c.h}</td><td>{c.s}</td></tr>)}</tbody></table></div></article>
    </div>
    <div className="site-report-list">{sections.map(([t, d], i) => <article key={t}><span>{i + 1}</span><div><h3>{t}</h3><p>{d}</p></div></article>)}</div>
    <div className="site-button-row">
      <Button size="lg" variant="outline" onClick={() => window.print()}>예시 보고서 인쇄·PDF 저장</Button>
      <Button size="lg" variant="consultation" asChild><Link to="/diagnosis">내 상황으로 진단 시작하기 <ArrowRight /></Link></Button>
    </div>
  </div></section></SiteShell>;
}

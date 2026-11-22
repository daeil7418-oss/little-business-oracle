import { useState } from "react";
import { categoryComparison, trendData, won } from "@/lib/business";
import { useBusinessState } from "./business-context";
import { Button } from "@/components/ui/button";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
export function OperationsAnalysis() {
  const { sales, inventoryRows } = useBusinessState();
  const [mode, setMode] = useState<"month" | "quarter">("month");
  const [category, setCategory] = useState("전체");
  const comparisons = categoryComparison(sales, inventoryRows);
  const filteredSales =
    category === "전체" ? sales : sales.filter((s) => (s.category ?? "미분류") === category);
  const filteredStock =
    category === "전체" ? inventoryRows : inventoryRows.filter((r) => r.category === category);
  const trend = trendData(filteredSales, filteredStock, mode);
  const [chosenUnit, setChosenUnit] = useState("");
  const unit = trend.units.includes(chosenUnit) ? chosenUnit : trend.units[0];
  return (
    <section className="operations-analysis">
      <div className="analysis-toolbar">
        <h2 className="text-lg font-semibold">카테고리별 운영 비교</h2>
        <select
          aria-label="비교 카테고리"
          className="analysis-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>전체</option>
          {comparisons.map((c) => (
            <option key={c.category}>{c.category}</option>
          ))}
        </select>
      </div>
      <section className="panel">
        <div className="table-scroll">
          <table className="product-table">
            <thead>
              <tr>
                <th>카테고리</th>
                <th>매출</th>
                <th>재고</th>
                <th>매출원가</th>
                <th>매출총이익</th>
                <th>수익률</th>
              </tr>
            </thead>
            <tbody>
              {comparisons
                .filter((c) => category === "전체" || c.category === category)
                .map((c) => (
                  <tr key={c.category}>
                    <td>{c.category}</td>
                    <td>{won(c.revenue)}원</td>
                    <td>
                      {c.inventory.length
                        ? c.inventory.map((r) => `${r.stock}${r.unit}`).join(" / ")
                        : "데이터 없음"}
                    </td>
                    <td>{c.cost === null ? "데이터 없음" : `${won(c.cost)}원`}</td>
                    <td>{c.grossProfit === null ? "데이터 없음" : `${won(c.grossProfit)}원`}</td>
                    <td>{c.margin === null ? "데이터 없음" : `${c.margin.toFixed(1)}%`}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {!comparisons.length && (
          <p className="empty-state">매출·재고 파일을 업로드하면 비교 결과가 표시됩니다.</p>
        )}
        <p className="section-info">
          수익률은 매출총이익률입니다. 재고는 상품별 최신 기준일을 사용하며, 서로 다른 단위는
          합산하지 않습니다.
        </p>
      </section>
      <div className="analysis-toolbar mt-6">
        <h2 className="text-lg font-semibold">매출·재고 기간별 추이</h2>
        <div className="segmented">
          {(["month", "quarter"] as const).map((v) => (
            <Button
              key={v}
              variant="ghost"
              className={mode === v ? "selected" : ""}
              onClick={() => setMode(v)}
            >
              {v === "month" ? "월별" : "분기별"}
            </Button>
          ))}
        </div>
      </div>
      <div className="lower-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>{mode === "month" ? "월별" : "분기별"} 매출</h2>
            <span className="badge neutral">전체 보유 기간</span>
          </div>
          {trend.rows.length ? (
            <div className="comparison-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trend.rows}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                  <YAxis
                    width={60}
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v) => `${v / 10000}만`}
                  />
                  <Tooltip formatter={(value: number) => [`${won(value)}원`, "매출"]} />
                  <Bar dataKey="revenue" name="매출" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">매출 데이터 없음</div>
          )}
        </section>
        <section className="panel">
          <div className="panel-header">
            <h2>{mode === "month" ? "월별" : "분기별"} 재고</h2>
            {trend.units.length > 0 && (
              <select
                aria-label="재고 단위"
                className="analysis-select"
                value={unit}
                onChange={(e) => setChosenUnit(e.target.value)}
              >
                {trend.units.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            )}
          </div>
          {unit ? (
            <div className="comparison-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend.rows}>
                  <CartesianGrid stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={40} />
                  <Tooltip formatter={(value: number) => [`${value}${unit}`, "재고"]} />
                  <Legend />
                  <Line
                    dataKey={unit}
                    name={`재고 (${unit})`}
                    stroke="var(--warning)"
                    strokeWidth={2.5}
                    connectNulls={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="empty-state">재고 데이터 없음</div>
          )}
        </section>
      </div>
      <section className="panel mt-6">
        <div className="panel-header">
          <h2>{mode === "month" ? "월별" : "분기별"} 수익률</h2>
          <span className="badge neutral">매출총이익률 · 영업비용 제외</span>
        </div>
        {trend.rows.some((r) => r.margin !== null) ? (
          <div className="comparison-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend.rows}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                <YAxis tickFormatter={(v) => `${v}%`} width={60} />
                <Tooltip formatter={(value: number) => [`${value.toFixed(1)}%`, "수익률"]} />
                <Line
                  dataKey="margin"
                  name="수익률"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="empty-state">연결 가능한 원가 데이터 없음</div>
        )}
        <div className="table-scroll">
          <table className="product-table">
            <thead>
              <tr>
                <th>기간</th>
                <th>매출</th>
                <th>매출총이익</th>
                <th>수익률</th>
              </tr>
            </thead>
            <tbody>
              {trend.rows.map((r) => (
                <tr key={r.period}>
                  <td>{r.period}</td>
                  <td>{won(r.revenue)}원</td>
                  <td>{r.grossProfit === null ? "데이터 없음" : `${won(r.grossProfit)}원`}</td>
                  <td>{r.margin === null ? "데이터 없음" : `${r.margin.toFixed(1)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="section-info">
          매출원가가 없는 거래는 상품명·카테고리·단위가 같은 재고의 거래일 이전 최신 단위원가 ×
          판매수량으로 계산합니다. 원가가 연결되지 않은 기간은 수익률을 추정하지 않습니다.
        </p>
      </section>
      <p className="format-note">
        재고 그래프는 각 월·분기 안의 상품별 마지막 재고를 사용합니다. 기록이 없는 기간은 추정하지
        않습니다.
      </p>
    </section>
  );
}

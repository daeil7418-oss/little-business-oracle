import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MessageCircleQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listPublicReviews } from "@/lib/customer-reviews.functions";
import startupImage from "@/assets/startup-planning.png.asset.json";
import profitImage from "@/assets/store-profit-review.png.asset.json";
import customImage from "@/assets/tailored-business-consultation.png.asset.json";

// Independent asset pointers: replace only the pointer for the corresponding benefit.
const benefits = [
  { image: startupImage, topic: "창업 전 점검", title: "내 상황에 맞는 사업 방향 분석", subtitle: "상권부터 투자 비용과 예상 수익까지 꼼꼼하게 살펴봅니다.", text: "창업 아이디어와 업종, 상권, 경쟁업체, 초기 투자 비용, 예상 매출과 손익분기점 등을 검토해 합리적인 창업 판단을 돕습니다.", button: "창업 분석 상담 문의하기" },
  { image: profitImage, topic: "매장 수익 개선", title: "숫자로 확인하는 상권·수익 분석", subtitle: "매출·원가·고정비를 분석해 수익 개선 방향을 찾습니다.", text: "매출과 비용 구조를 살펴보고 상품 원가, 판매가격, 운영비, 재고와 폐기량 등 개선이 필요한 부분을 찾습니다.", button: "우리 가게 수익 분석 문의하기" },
  { image: customImage, topic: "맞춤형 사업 분석", title: "실행할 수 있는 계획과 체크리스트", subtitle: "사업 단계와 운영 상황에 맞춰 필요한 분석과 상담을 제공합니다.", text: "고객의 현재 상황과 목표를 파악하고 필요한 분석 항목, 결과 보고서, 실행 체크리스트와 일정을 맞춤형으로 구성합니다.", button: "내 상황에 맞는 상담 문의하기" },
];

export function BenefitSections() {
  return <div>{benefits.map((b, i) => <section className={`home-section home-benefit${i % 2 === 0 ? " site-alt" : ""}`} aria-labelledby={`benefit-title-${i}`} key={b.topic}>
    <div className="home-container home-benefit-inner">
      <figure className="home-benefit-image"><img src={b.image.url} alt={`${b.topic}을 위해 사업 자료를 살펴보는 장면`} loading="lazy" width={1029} height={768} /></figure>
      <div><p className="home-eyebrow">{b.topic}</p><h2 id={`benefit-title-${i}`}>{b.title}</h2><p className="home-benefit-subtitle">{b.subtitle}</p><p className="text-muted-foreground">{b.text}</p>
        <Button variant="outline" size="lg" asChild><Link to="/consulting-apply">{b.button}<ArrowRight /></Link></Button></div>
    </div>
  </section>)}</div>;
}

const comparisons = [
  ["상담 비용이 부담스러워요.", "상담 범위와 비용은 제공자별로 다르므로 사전 확인이 필요합니다.", "첫 상담은 무료이며, 상세 분석·보고서·현장 동행 등 추가 서비스의 범위와 유료 견적은 사전에 안내합니다."],
  ["상담을 받아도 실제 도움이 될까요?", "상담 결과물과 후속 지원 여부는 제공 서비스에 따라 다르므로 확인이 필요합니다.", "맞춤 분석 보고서, 표와 그래프, 실행 체크리스트 및 일정표를 제공합니다."],
  ["전문가의 분석을 믿을 수 있을까요?", "분석 기준, 활용 데이터, 전문가 경력은 제공자별로 다르므로 확인이 필요합니다.", "객관적인 자료와 분석 근거를 바탕으로 현실적인 가능성과 위험을 함께 검토합니다."],
];

export function ComparisonSection() {
  return <section className="home-section" aria-labelledby="comparison-title"><div className="home-container">
    <div className="home-section-heading"><h2 id="comparison-title">고객이 망설이는 이유, 더 위드는 이렇게 접근합니다.</h2></div>
    <div className="site-table-wrap home-comparison-scroll" role="region" aria-labelledby="comparison-title" tabIndex={0}>
      <table className="home-comparison"><thead><tr><th scope="col">고객의 고민</th><th scope="col">일반적인 정보 탐색</th><th scope="col">더 위드의 방식</th></tr></thead>
        <tbody>{comparisons.map(([worry, usual, withUs]) => <tr key={worry}><th scope="row">{worry}</th><td>{usual}</td><td>{withUs}</td></tr>)}</tbody></table>
    </div>
  </div></section>;
}

export function RealReviewsSection() {
  const q = useQuery({ queryKey: ["public-reviews"], queryFn: () => listPublicReviews(), staleTime: 60_000 });
  return <section className="home-section site-alt" aria-labelledby="reviews-title"><div className="home-container">
    <div className="home-section-heading"><div><h2 id="reviews-title">더 위드를 이용한 고객의 이야기</h2><p className="text-muted-foreground">실제 고객의 경험과 의견을 투명하게 전달합니다.</p></div></div>
    {q.isPending ? <p role="status">후기를 확인하고 있습니다.</p> : q.isError ? <p role="alert">후기를 불러오지 못했습니다. <Button variant="link" onClick={() => void q.refetch()}>다시 확인하기</Button></p> : !q.data.length ?
      <div className="home-reviews-empty"><MessageCircleQuestion aria-hidden="true" /><p>실제 고객의 동의를 받은 후기를 준비하고 있습니다.</p></div> :
      <div className="site-product-grid">{q.data.map((r) => <article className="home-service-card home-real-review" key={r.id}><blockquote>{r.content}</blockquote><p>{r.display_name}</p></article>)}</div>}
  </div></section>;
}

export function ClosingConsultationSection() {
  return <section className="home-section home-closing" aria-labelledby="closing-title"><div className="home-container site-narrow">
    <h2 id="closing-title">상담만 받고 끝나는 서비스가 아닙니다.</h2>
    <p className="home-closing-emphasis">분석하고, 이해하고, 실행할 수 있도록.</p>
    <p className="text-muted-foreground">가능성과 위험을 함께 살펴보고, 내 사업에 필요한 현실적인 방향을 찾아보세요.</p>
    <Button variant="consultation" size="lg" asChild><Link to="/consulting-apply">내 사업의 방향 상담받기<ArrowRight /></Link></Button>
  </div></section>;
}
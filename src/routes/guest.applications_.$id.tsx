import { createFileRoute } from '@tanstack/react-router';
import { GuestClientDetail } from '@/components/guest/guest-workspace';
export const Route = createFileRoute('/guest/applications_/$id')({
  head: () => ({ meta: [
    { title: '기관 체험 신청·보고서 상세 | 더 위드 사장님나침반' },
    { name: 'description', content: '가상 업체의 신청 검토와 분석 보고서 내려받기를 체험합니다.' },
    { property: 'og:title', content: '기관 체험 신청·보고서 상세 | 더 위드 사장님나침반' },
    { property: 'og:description', content: '실제 자료와 분리된 가상 업체 신청·보고서입니다.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: Detail,
});
function Detail() { const { id } = Route.useParams(); return <GuestClientDetail key={id} id={id} />; }

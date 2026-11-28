import { createFileRoute } from '@tanstack/react-router';
import { GuestWorkspace } from '@/components/guest/guest-workspace';
export const Route = createFileRoute('/guest/operations')({
  head: () => ({ meta: [
    { title: '기관 체험 고객·운영 관리 | 더 위드 사장님나침반' },
    { name: 'description', content: '기관 제출용 가상 자료로 확인하는 고객·운영 관리. 실제 고객 자료는 공개하지 않습니다.' },
    { property: 'og:title', content: '기관 체험 고객·운영 관리 | 더 위드 사장님나침반' },
    { property: 'og:description', content: '가상 자료 전용 기관 게스트 고객·운영 관리 화면입니다.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: () => <GuestWorkspace view="operations" />,
});

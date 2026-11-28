export function PageContextImage({ src, alt }: { src: string; alt: string }) {
  return <figure className="site-context-image"><img src={src} alt={alt} loading="lazy" width={1536} height={1024} /><figcaption>서비스 이해를 돕는 이미지이며 실제 고객·운영자 사진이 아닙니다.</figcaption></figure>;
}
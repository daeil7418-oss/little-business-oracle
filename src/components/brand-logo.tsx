import { Compass } from "lucide-react";

export function BrandLogo({ className = "" }: { className?: string }) {
  return <Compass className={`compass-logo ${className}`} aria-label="더 위드 사장님나침반 로고" strokeWidth={1.5} />;
}
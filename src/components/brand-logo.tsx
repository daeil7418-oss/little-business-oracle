import logo from "@/assets/alley-lantern-logo.png.asset.json";

export function BrandLogo({ className = "" }: { className?: string }) {
  return <img src={logo.url} alt="더 위드 사장님나침반 — 등불과 나침반 로고" className={className} width={72} height={112} />;
}
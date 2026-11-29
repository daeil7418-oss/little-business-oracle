import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { CONSULTING_AREAS, toggleArea } from "@/lib/applications";
import { setInitialAnalysisAreas } from "@/lib/clients.functions";

export function InitialAnalysisAreas({ applicationId }: { applicationId: string }) {
  const [areas, setAreas] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = useServerFn(setInitialAnalysisAreas);
  const qc = useQueryClient();
  async function send() {
    setBusy(true); setError("");
    try {
      await save({ data: { applicationId, areas } });
      await qc.invalidateQueries({ queryKey: ["member"] });
    } catch (cause) { setError(cause instanceof Error ? cause.message : "저장하지 못했습니다."); }
    finally { setBusy(false); }
  }
  return <section className="border-y border-border py-5 space-y-4"><h3 className="font-bold">상담 후 전문 분석 분야 설정</h3><div className="flex flex-wrap gap-3">{CONSULTING_AREAS.map(area => <Button key={area.id} variant={areas.includes(area.label) ? "secondary" : "outline"} aria-pressed={areas.includes(area.label)} onClick={() => setAreas(toggleArea(areas, area.label))}>{area.label}</Button>)}</div><Button disabled={!areas.length || busy} onClick={() => void send()}>분석 분야 저장</Button>{error && <p role="alert">{error}</p>}</section>;
}
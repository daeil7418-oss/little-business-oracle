import { useState } from "react";
import { FileUp, X } from "lucide-react";
import { fileProblem, NO_FILE_NOTE } from "@/lib/applications";

const big = "text-[17px] leading-relaxed";
const btn = "min-h-14 rounded-xl px-6 text-[18px] font-bold disabled:opacity-40";
const primaryBtn = `${btn} bg-primary text-primary-foreground`;
const ghostBtn = `${btn} border-2 border-border bg-card text-foreground`;

export function FilePicker({
  files,
  setFiles,
  note = NO_FILE_NOTE,
}: {
  files: File[];
  setFiles: (f: File[]) => void;
  note?: string;
}) {
  const [msg, setMsg] = useState("");
  const [over, setOver] = useState(false);
  function add(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    const problems: string[] = [];
    for (const f of Array.from(list)) {
      const p = fileProblem(f.name, f.size, next.length);
      if (p) problems.push(p);
      else next.push(f);
    }
    setFiles(next);
    setMsg(problems.join(" "));
  }
  return (
    <div className="space-y-3">
      <p className={`${big} font-bold`}>
        자료 올리기 <span className="font-normal">(선택)</span>
      </p>
      <p className={`${big} rounded-xl bg-secondary p-4`}>{note}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-[3px] border-dashed p-8 text-center ${over ? "border-warm bg-secondary" : "border-border bg-card"}`}
      >
        <FileUp className="mx-auto mb-3 size-10 text-primary" />
        <p className={big}>매출 엑셀(.xlsx, .xls, .csv), PDF, 사진을 여기에 끌어다 놓으세요</p>
        <p className={`${big} mb-4`}>여러 개 올릴 수 있어요 (한 파일 20MB, 최대 10개)</p>
        <label className={`${primaryBtn} inline-flex cursor-pointer items-center`}>
          파일 선택
          <input
            aria-label="파일 선택"
            type="file"
            multiple
            className="sr-only"
            accept=".xlsx,.xls,.csv,.pdf,image/*"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {msg && <p className={`${big} text-destructive`}>{msg}</p>}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center gap-3 rounded-xl border-2 border-border bg-card p-3"
            >
              <span className={`${big} flex-1 break-all`}>
                {f.name}{" "}
                <span className="text-muted-foreground">
                  ({(f.size / 1024 / 1024).toFixed(1)}MB)
                </span>
              </span>
              <button
                type="button"
                className={`${ghostBtn} flex items-center gap-1`}
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
              >
                <X />
                빼기
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

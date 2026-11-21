export function redactPersonalInfo(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[이메일 비공개]")
    .replace(/(?:\+?82[-\s]?)?0?1[016789][-\s]?\d{3,4}[-\s]?\d{4}/g, "[연락처 비공개]")
    .replace(/\b0\d{1,2}[-\s]\d{3,4}[-\s]\d{4}\b/g, "[연락처 비공개]")
    .replace(
      /(창업자\s*이름|창업자명|대표자명|대표자|성함|이름|대표)(\s*[:：]\s*|\s+)([가-힣]{2,4})(?=\s*[,，.\n]|$)/g,
      "$1$2[이름 비공개]",
    );
}

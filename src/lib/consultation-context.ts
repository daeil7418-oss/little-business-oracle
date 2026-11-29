/** Customer-facing chat must never inherit operator business context. */
export function canUseBusinessContext(topic: string, operator: boolean): boolean {
  return topic === "business" && operator;
}

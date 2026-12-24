// invoice-number.utils.ts
export function formatInvoiceNumber(
  prefix: string,
  sequenceNumber: number,
  padLength = 4
): string {
  const cleanPrefix = prefix.trim().replace(/-+$/, '');
  const padded = String(Math.max(1, sequenceNumber)).padStart(padLength, '0');
  return `${cleanPrefix}-${padded}`;
}

export function getNextSequenceForCompany(
  existingInvoiceNumbers: string[],
  prefix: string,
  configuredStartSequence = 1
): number {
  const cleanPrefix = prefix.trim().replace(/-+$/, '');
  const escaped = cleanPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`^${escaped}-(\\d+)$`);

  let maxSeen = configuredStartSequence - 1;
  for (const num of existingInvoiceNumbers) {
    const match = pattern.exec(num.trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeen) {
        maxSeen = parsed;
      }
    }
  }
  return maxSeen + 1;
}
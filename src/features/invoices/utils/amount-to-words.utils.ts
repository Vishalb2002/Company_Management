const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function belowThousand(n: number): string {
  const parts: string[] = [];
  const h = Math.floor(n / 100);
  const r = n % 100;
  if (h) parts.push(`${ONES[h]} Hundred`);
  if (r) parts.push(r < 20 ? ONES[r] : `${TENS[Math.floor(r / 10)]}${r % 10 ? ` ${ONES[r % 10]}` : ''}`);
  return parts.join(' ');
}

function toIndianWords(n: number): string {
  if (n === 0) return 'Zero';
  const units: Array<[number, string]> = [[10_000_000, 'Crore'], [100_000, 'Lakh'], [1_000, 'Thousand']];
  const parts: string[] = [];
  let rest = n;
  for (const [value, label] of units) {
    const count = Math.floor(rest / value);
    if (count) {
      parts.push(`${value === 10_000_000 && count >= 1000 ? toIndianWords(count) : belowThousand(count)} ${label}`);
      rest %= value;
    }
  }
  if (rest) parts.push(belowThousand(rest));
  return parts.join(' ');
}

export function currencyUnits(code: string) {
  switch (code) {
    case 'USD': return { major: 'US Dollars', minor: 'Cents' };
    case 'EUR': return { major: 'Euros', minor: 'Cents' };
    default: return { major: 'Rupees', minor: 'Paise' };
  }
}

export function amountToWords(amount: number, currency = 'INR'): string {
  if (!Number.isFinite(amount)) return '';
  const { major, minor } = currencyUnits(currency);
  const totalMinor = Math.round(Math.abs(amount) * 100);
  const maj = Math.floor(totalMinor / 100);
  const min = totalMinor % 100;
  let words = `${major} ${toIndianWords(maj)}`;
  if (min) words += ` and ${toIndianWords(min)} ${minor}`;
  return `${amount < 0 ? 'Minus ' : ''}${words} Only`;
}
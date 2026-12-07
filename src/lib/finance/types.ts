// Shared, client-safe finance definitions. No server imports here.

export type AccountType = "asset" | "liability" | "equity" | "income" | "expense";
export type FinGroup = "sales" | "cogs" | "operating" | "financial" | "government" | "other" | "tax";

export interface FinAccount {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  subtype: string;
  fin_group: FinGroup | null;
  description: string | null;
  is_system: boolean;
  is_active: boolean;
  sort_order: number;
}

/** Accounts that hold spendable money. COD clearing is held by couriers, so it isn't "available". */
export const MONEY_SUBTYPES = ["bank", "cash", "mfs", "gateway"] as const;
export const isMoneyAccount = (a: Pick<FinAccount, "type" | "subtype">) =>
  a.type === "asset" && (MONEY_SUBTYPES as readonly string[]).includes(a.subtype);

export const ACCOUNT_SUBTYPE_LABEL: Record<string, string> = {
  bank: "Bank account",
  cash: "Cash",
  mfs: "Mobile banking",
  gateway: "Payment gateway",
  cod_clearing: "COD clearing",
  receivable: "Receivables",
  inventory: "Inventory",
  supplier_advance: "Supplier advances",
  other_asset: "Other asset",
  payable: "Payables",
  other_liability: "Other liability",
  capital: "Capital",
  drawings: "Withdrawals",
  opening: "Opening balances",
  retained: "Retained profit",
};

export const EXPENSE_GROUP_LABEL: Record<Exclude<FinGroup, "sales">, string> = {
  cogs: "Cost of goods sold",
  operating: "Operating expenses",
  financial: "Financial charges",
  government: "Government and compliance",
  other: "Other expenses",
  tax: "Income tax",
};

/** Manual entry types the owner can record. Automatic ones come from Orders and Inventory. */
export const MANUAL_KINDS = [
  "expense",
  "supplier_payment",
  "cod_settlement",
  "transfer",
  "owner_capital",
  "owner_withdrawal",
  "other_income",
  "tax_payment",
] as const;
export type ManualKind = (typeof MANUAL_KINDS)[number];

export type EntryKind =
  | ManualKind
  | "order_sync"
  | "stock_sync"
  | "opening_balance"
  | "tax_assessment"
  | "vat_return"
  | "adjustment"
  | "reversal";

export const KIND_LABEL: Record<EntryKind, string> = {
  expense: "Operating expense",
  supplier_payment: "Supplier payment",
  cod_settlement: "COD settlement",
  transfer: "Internal transfer",
  owner_capital: "Owner capital",
  owner_withdrawal: "Owner withdrawal",
  other_income: "Other income",
  tax_payment: "Tax payment",
  order_sync: "Sales (from orders)",
  stock_sync: "Stock purchase",
  opening_balance: "Opening balance",
  tax_assessment: "Confirmed income tax",
  vat_return: "VAT return",
  adjustment: "Adjustment",
  reversal: "Reversal",
};

export const KIND_HINT: Record<ManualKind, string> = {
  expense: "Money spent running the business: ads, packaging, rent, software.",
  supplier_payment: "Paying a supplier for stock you've received.",
  cod_settlement: "Courier pays out the cash it collected, minus its charge.",
  transfer: "Moving money between your own accounts. Not income or expense.",
  owner_capital: "Money you put into the business.",
  owner_withdrawal: "Money you take out for yourself. Not an expense.",
  other_income: "Income that isn't an order, such as a refund from a supplier.",
  tax_payment: "Advance income tax, tax due after assessment, VAT or government fees.",
};

/** Special "paid from" choices that aren't money accounts. */
export const UNPAID = "__unpaid"; // owed: goes to Other payables
export const OWNER_PAID = "__owner"; // paid personally by the owner: adds to Owner capital

export type EntryStatus = "draft" | "posted";

export interface LedgerLineInput {
  account_id: string;
  debit: number;
  credit: number;
  memo?: string;
}

/** Amounts are handled in paisa (integers) to avoid floating point drift. */
export const toPaisa = (taka: number | string | null | undefined) => Math.round(Number(taka ?? 0) * 100);
export const fromPaisa = (paisa: number) => paisa / 100;

export function entryNumber(no: number) {
  return `TXN-${no}`;
}

export function formatTaka(amount: number, opts: { sign?: boolean } = {}) {
  const abs = Math.abs(amount);
  const s = `৳${abs.toLocaleString("en-IN", { minimumFractionDigits: abs % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  if (amount < 0) return `−${s}`;
  return opts.sign && amount > 0 ? `+${s}` : s;
}

export function pct(n: number | null) {
  if (n === null || !Number.isFinite(n)) return "—";
  return `${n.toFixed(1)}%`;
}

export function changePct(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export interface FinanceSettings {
  minCashReserve: number;
  fiscalYearStartMonth: number; // 1-12
  marketingCapPct: number | null; // % of net sales
}

export const DEFAULT_FINANCE_SETTINGS: FinanceSettings = {
  minCashReserve: 0,
  fiscalYearStartMonth: 7,
  marketingCapPct: null,
};

export const PNL_BASIS =
  "Accrual basis: sales and their product cost count when an order is delivered; returns and refunds when recorded; expenses on their transaction date. Drafts are excluded.";

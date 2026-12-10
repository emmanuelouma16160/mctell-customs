
const moneyFormatter = new Intl.NumberFormat(
  "en-KE",
  {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }
);

const numberFormatter = new Intl.NumberFormat(
  "en-KE",
  {
    maximumFractionDigits: 0,
  }
);

export function formatMoney(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Not recorded";
  }

  const normalized = String(value).trim();

  const match =
    /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(
      normalized
    );

  if (!match) {
    return "Unavailable";
  }

  const [, sign, whole, fraction = ""] = match;

  const formattedWhole = BigInt(
    whole
  ).toLocaleString("en-KE");

  const formattedFraction = fraction.padEnd(
    2,
    "0"
  );

  return `${sign}KSh ${formattedWhole}.${formattedFraction}`;
}

export function formatQuantity(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  const normalized = String(value).trim();

  if (!/^-?\d+$/.test(normalized)) {
    return "Unavailable";
  }

  return numberFormatter.format(
    BigInt(normalized)
  );
}

export function formatPercentage(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Unavailable";
  }

  return `${moneyFormatter.format(amount)}%`;
}

export function formatDateTime(value) {
  if (!value) {
    return "Not recorded";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Nairobi",
  }).format(date);
}

export function getProfitTone(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "text-slate-500";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "text-slate-500";
  }

  if (amount < 0) {
    return "text-red-700";
  }

  if (amount > 0) {
    return "text-emerald-700";
  }

  return "text-slate-700";
}

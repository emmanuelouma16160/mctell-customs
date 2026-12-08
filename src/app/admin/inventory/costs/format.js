export function money(value) {

  if (value === null || value === undefined) {
    return "Not set";
  }

  const match = String(value).match(
    /^(-?)(\d+)(?:\.(\d{1,2}))?$/
  );

  if (!match) {
    return "Unavailable";
  }

  const [, sign, whole, fraction = ""] = match;

  const grouped = whole.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );

  return `${sign}KSh ${grouped}.${fraction.padEnd(2, "0")}`;
}


export function percent(value) {

  if (value === null || value === undefined) {
    return "Not available";
  }

  return `${value}%`;
}


export function units(value) {

  return String(value ?? 0).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ","
  );
}


export function kenyaDate(value) {

  return new Intl.DateTimeFormat("en-KE", {

    dateStyle: "medium",

    timeStyle: "short",

    timeZone: "Africa/Nairobi",

  }).format(new Date(value));
}
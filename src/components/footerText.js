// Copyright line for the footer. The year comes from the given date (the browser clock by default).
export function footerText(date = new Date()) {
  return `\u00a9 ${date.getFullYear()} Shop`
}

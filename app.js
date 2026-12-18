const translations = {
  en: {
    language: "Language",
    currency: "Currency",
    campaignStart: "Campaign Start",
    campaignEnd: "Campaign End",
    totalRevenue: "Total Revenue",
    averageOrder: "Avg. Order Value",
    prospects: "Prospects",
    leads: "Leads",
    customers: "Customers",
    leadResponseRate: "Lead Response Rate",
    prospectResponseRate: "Prospect Response Rate",
    month: "Month",
    people: "people",
    chartTitle: "Monthly forecast",
    usd: "$ US Dollar",
    euro: "€ Euro",
    cny: "¥ Chinese Yuan",
    chartDescription: "{months} months: {prospects} prospects, {leads} leads, {customers} customers.",
    invalidNumbers: "Enter a total revenue greater than zero and an average order value greater than zero.",
    invalidDates: "Campaign end date must be on or after the start date."
  },
  bg: {
    language: "Език",
    currency: "Валута",
    campaignStart: "Начало на кампанията",
    campaignEnd: "Край на кампанията",
    totalRevenue: "Общ оборот",
    averageOrder: "Средна стойност на поръчка",
    prospects: "Контакти",
    leads: "Потенциални клиенти",
    customers: "Клиенти",
    leadResponseRate: "Процент отговор от потенциални клиенти",
    prospectResponseRate: "Процент отговор от контакти",
    month: "Месец",
    people: "души",
    chartTitle: "Месечна прогноза",
    usd: "$ Американски долар",
    euro: "€ Евро",
    cny: "¥ Китайски юан",
    chartDescription: "{months} месецa: {prospects} контакта, {leads} потенциални клиента, {customers} клиента.",
    invalidNumbers: "Въведете оборот и средна стойност на поръчка, по-големи от нула.",
    invalidDates: "Крайната дата трябва да е след началната дата или да съвпада с нея."
  }
};

const currencySymbols = { USD: "$", EUR: "€", CNY: "¥" };
const elements = {
  language: document.querySelector("#language"),
  currency: document.querySelector("#currency"),
  start: document.querySelector("#campaign-start"),
  end: document.querySelector("#campaign-end"),
  revenue: document.querySelector("#total-revenue"),
  average: document.querySelector("#average-order"),
  leadRate: document.querySelector("#lead-rate"),
  prospectRate: document.querySelector("#prospect-rate"),
  chart: document.querySelector("#forecast-chart"),
  tooltip: document.querySelector("#chart-tooltip"),
  validation: document.querySelector("#validation-message")
};

function currentText() {
  return translations[elements.language.value];
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function setDefaultCampaignDates() {
  const today = new Date();
  const campaignStart = new Date(today.getFullYear(), today.getMonth() - 6, 1);
  const campaignEnd = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  elements.start.value = toDateInputValue(campaignStart);
  elements.end.value = toDateInputValue(campaignEnd);
}

function setLanguage() {
  const language = elements.language.value;
  document.documentElement.lang = language;
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = currentText()[node.dataset.i18n];
  });
  render();
}

function monthCount(startValue, endValue) {
  const start = new Date(`${startValue}T12:00:00`);
  const end = new Date(`${endValue}T12:00:00`);
  return Math.max(1, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth());
}

function formatNumber(number) {
  const locales = { en: "en-US", bg: "bg-BG" };
  return new Intl.NumberFormat(locales[elements.language.value] || "en-US", {
    maximumFractionDigits: 0
  }).format(number);
}

function updateRateTrack(input) {
  const value = Number(input.value);
  input.style.background = `linear-gradient(to right, #c1c8d2 0%, #c1c8d2 ${value}%, #4a5667 ${value}%, #4a5667 100%)`;
  document.querySelector(`#${input.id}-output`).textContent = `${value.toFixed(2)}%`;
}

function svgElement(name, attributes = {}, text = "") {
  const node = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  if (text) node.textContent = text;
  return node;
}

function showTooltip(event, target, point) {
  const t = currentText();
  elements.tooltip.innerHTML =
    `${t.month} #${point.month}<br>${t.prospects}: ${formatNumber(point.prospects)}` +
    `<br>${t.leads}: ${formatNumber(point.leads)}<br>${t.customers}: ${formatNumber(point.customers)}`;
  elements.tooltip.hidden = false;
  const box = elements.chart.getBoundingClientRect();
  const targetBox = target.getBoundingClientRect();
  const x = event && Number.isFinite(event.clientX) ? event.clientX - box.left + 12 : targetBox.left - box.left + targetBox.width * .55;
  const y = event && Number.isFinite(event.clientY) ? event.clientY - box.top - 22 : targetBox.top - box.top;
  elements.tooltip.style.left = `${Math.max(0, Math.min(x, box.width - 145))}px`;
  elements.tooltip.style.top = `${Math.max(0, y)}px`;
}

function hideTooltip() {
  elements.tooltip.hidden = true;
}

function drawChart(totals, months) {
  const chart = elements.chart;
  chart.replaceChildren();
  chart.setAttribute("viewBox", "0 0 600 400");
  chart.setAttribute("preserveAspectRatio", "xMidYMid meet");

  const defs = svgElement("defs");
  const gradients = [
    ["prospects-gradient", "#315f91", "#5b91c4"],
    ["leads-gradient", "#4d82b8", "#86b1d7"],
    ["customers-gradient", "#89b4db", "#c2dafa"],
    ["prospects-hover-gradient", "#3f73a5", "#6e9ec9"]
  ];
  gradients.forEach(([id, startColor, endColor]) => {
    const gradient = svgElement("linearGradient", { id, x1: "0%", y1: "0%", x2: "100%", y2: "0%" });
    gradient.append(
      svgElement("stop", { offset: "0%", "stop-color": startColor }),
      svgElement("stop", { offset: "100%", "stop-color": endColor })
    );
    defs.append(gradient);
  });
  chart.append(defs);

  const title = svgElement("title", { id: "chart-title" }, currentText().chartTitle);
  const description = svgElement("desc", { id: "chart-description" },
    currentText().chartDescription
      .replace("{months}", formatNumber(months))
      .replace("{prospects}", formatNumber(totals.prospects))
      .replace("{leads}", formatNumber(totals.leads))
      .replace("{customers}", formatNumber(totals.customers)));
  chart.append(title, description);

  const left = 44;
  const right = 588;
  const top = 18;
  const bottom = 360;
  const rows = [];
  for (let month = 1; month <= months; month += 1) {
    rows.push({
      month,
      prospects: Math.ceil(totals.prospects * month / months),
      leads: Math.ceil(totals.leads * month / months),
      customers: Math.ceil(totals.customers * month / months)
    });
  }
  const maxValue = Math.max(20, Math.ceil(totals.prospects / 20) * 20);
  const scale = (right - left) / maxValue;
  const rowGap = (bottom - top) / months;
  const barHeight = Math.min(42, rowGap - 5);
  const text = currentText();

  for (let tick = 0; tick <= maxValue; tick += 20) {
    const x = left + tick * scale;
    chart.append(svgElement("line", { x1: x, y1: top, x2: x, y2: bottom, class: "grid-line" }));
    chart.append(svgElement("text", {
      x,
      y: bottom + 16,
      "text-anchor": "middle",
      class: "axis-label"
    }, `${tick} ${text.people}`));
  }

  const axisTitle = svgElement("text", {
    x: 16,
    y: (top + bottom) / 2,
    transform: `rotate(-90 16 ${(top + bottom) / 2})`,
    "text-anchor": "middle",
    class: "axis-title"
  }, text.month);
  chart.append(axisTitle);

  rows.forEach((point, index) => {
    const y = top + rowGap * index + (rowGap - barHeight) / 2;
    const group = svgElement("g", {
      class: "chart-row",
      tabindex: "0",
      role: "img",
      "aria-label": `${text.month} ${point.month}: ${point.prospects} ${text.prospects}, ${point.leads} ${text.leads}, ${point.customers} ${text.customers}`
    });
    group.append(svgElement("text", {
      x: left - 8,
      y: y + barHeight / 2 + 4,
      "text-anchor": "end",
      class: "axis-label"
    }, String(point.month)));
    group.append(svgElement("rect", {
      x: left,
      y,
      width: Math.max(1, point.prospects * scale),
      height: barHeight,
      class: "bar-prospects"
    }));
    group.append(svgElement("rect", {
      x: left,
      y: y + barHeight * .11,
      width: Math.max(1, point.leads * scale),
      height: barHeight * .78,
      class: "bar-leads"
    }));
    group.append(svgElement("rect", {
      x: left,
      y: y + barHeight * .22,
      width: Math.max(1, point.customers * scale),
      height: barHeight * .56,
      class: "bar-customers"
    }));
    group.addEventListener("pointermove", (event) => showTooltip(event, group, point));
    group.addEventListener("pointerleave", hideTooltip);
    group.addEventListener("focus", () => showTooltip(null, group, point));
    group.addEventListener("blur", hideTooltip);
    chart.append(group);
  });
}

function drawChartMessage(message) {
  elements.chart.replaceChildren();
  elements.chart.setAttribute("viewBox", "0 0 600 400");
  elements.chart.append(svgElement("text", {
    x: 300, y: 200, "text-anchor": "middle", class: "axis-label"
  }, message));
}

function render() {
  const t = currentText();
  const revenue = Number(elements.revenue.value);
  const average = Number(elements.average.value);
  const start = elements.start.value;
  const end = elements.end.value;
  const numericInputsValid = Number.isFinite(revenue) && revenue > 0 &&
    Number.isFinite(average) && average > 0;
  const datesValid = Boolean(start && end) && end >= start;

  elements.validation.hidden = numericInputsValid && datesValid;
  elements.validation.textContent = !numericInputsValid ? t.invalidNumbers : (!datesValid ? t.invalidDates : "");
  updateRateTrack(elements.leadRate);
  updateRateTrack(elements.prospectRate);
  document.querySelectorAll(".currency-prefix").forEach((node) => {
    node.textContent = currencySymbols[elements.currency.value];
  });
  if (!numericInputsValid) {
    ["customers", "leads", "prospects"].forEach((name) => {
      document.querySelector(`#${name}-total`).textContent = "—";
      document.querySelector(`#${name}-percent`).textContent = "—";
      document.querySelector(`#${name}-progress`).style.width = "0%";
    });
    drawChartMessage(t.invalidNumbers);
    return;
  }

  const customers = Math.ceil(revenue / average);
  const leads = Math.ceil(customers * 100 / Number(elements.leadRate.value));
  const prospects = Math.ceil(leads * 100 / Number(elements.prospectRate.value));
  const totals = { customers, leads, prospects };
  const percent = (part) => `${Math.round(part / prospects * 100)}%`;

  document.querySelector("#customers-total").textContent = formatNumber(customers);
  document.querySelector("#leads-total").textContent = formatNumber(leads);
  document.querySelector("#prospects-total").textContent = formatNumber(prospects);
  document.querySelector("#customers-percent").textContent = percent(customers);
  document.querySelector("#leads-percent").textContent = percent(leads);
  document.querySelector("#prospects-percent").textContent = "100%";
  document.querySelector("#customers-progress").style.width = `${customers / prospects * 100}%`;
  document.querySelector("#leads-progress").style.width = `${leads / prospects * 100}%`;
  document.querySelector("#prospects-progress").style.width = "100%";
  if (datesValid) drawChart(totals, monthCount(start, end));
  else drawChartMessage(t.invalidDates);
}

document.querySelector("#settings-form").addEventListener("submit", (event) => event.preventDefault());
document.querySelectorAll("#campaign-start, #campaign-end, #total-revenue, #average-order, #lead-rate, #prospect-rate, #currency")
  .forEach((input) => input.addEventListener("input", render));
elements.currency.addEventListener("change", render);
elements.language.addEventListener("change", setLanguage);
setDefaultCampaignDates();
setLanguage();

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const chartColors = {
  fraud: "#ff3434",
  review: "#ffc857",
  normal: "#2fe384",
  cyan: "#02d7bb",
  text: "rgba(255,255,255,0.86)",
  grid: "rgba(255,255,255,0.12)",
};

function bootIntro() {
  let showIntro = true;
  try {
    showIntro = sessionStorage.getItem("akatsukiIntroSeen") !== "1";
    sessionStorage.setItem("akatsukiIntroSeen", "1");
  } catch {
    showIntro = true;
  }

  if (!showIntro) {
    document.body.classList.remove("intro-lock");
    return;
  }

  document.body.classList.add("intro-lock");
  const intro = document.createElement("div");
  intro.className = "ak-intro";
  intro.innerHTML = `
    <div class="ak-intro__matrix" aria-hidden="true"></div>
    <div class="ak-intro__content">
      <div class="ak-intro__logo-slot">
        <img src="https://startuparticle.com/wp-content/uploads/2024/06/ai-kavach-shark-tank-india-e1706465674455.jpg" alt="Akatsuki logo" class="ak-intro__logo" />  
      </div>
      <div class="ak-intro__brand">
        <span class="ak-intro__mark">A</span>
        <span class="ak-intro__status">Initializing fraud intelligence</span>
      </div>
      <h1>CREDIT CARD<br />FRAUD DETECTION</h1>
     <p>Developed by <strong>NAVIN SINHA</strong></p>
      <div class="ak-intro__gallery" aria-hidden="true">
        <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80" alt="" />
        <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80" alt="" />
        <img src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=600&q=80" alt="" />
      </div>
      <div class="ak-intro__bar"><span></span></div>
    </div>
  `;
  document.body.prepend(intro);

  window.setTimeout(() => {
    intro.classList.add("ak-intro--hide");
    document.body.classList.remove("intro-lock");
  }, 2900);
  window.setTimeout(() => {
    intro.remove();
  }, 3800);
}

function injectMotionConsole() {
  const consolePanel = document.createElement("aside");
  consolePanel.className = "motion-console";
  consolePanel.setAttribute("aria-label", "Animated fraud monitor");
  consolePanel.innerHTML = `
    <div class="motion-console__screen">
      <span class="motion-console__dot"></span>
      <strong>LIVE SCAN</strong>
      <div class="motion-console__grid" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i>
      </div>
      <div class="motion-console__wave" aria-hidden="true"></div>
      <small>Card stream protected</small>
    </div>
  `;
  document.body.append(consolePanel);
}

function injectFraudAlert() {
  if (document.querySelector(".fraud-alert")) return;
  const alert = document.createElement("div");
  alert.className = "fraud-alert";
  alert.setAttribute("role", "alert");
  alert.setAttribute("aria-live", "assertive");
  alert.innerHTML = `
    <div class="fraud-alert__pulse" aria-hidden="true"></div>
    <div>
      <strong>⚠ FRAUD DETECTED!</strong>
      <p id="fraudAlertText">High-risk transaction blocked for review.</p>
    </div>
    <button type="button" aria-label="Close fraud alert">Close</button>
  `;
  alert.querySelector("button").addEventListener("click", () => {
    alert.classList.remove("fraud-alert--open");
  });
  document.body.append(alert);
}

function showFraudAlert(record) {
  const alert = document.querySelector(".fraud-alert");
  if (!alert) return;
  const text = alert.querySelector("#fraudAlertText");
  text.textContent = `Transaction #${record.id} scored ${record.risk_score}%. Verify card **** ${record.card_last4} immediately.`;
  alert.classList.add("fraud-alert--open");
  playFraudSound();
  window.clearTimeout(alert.timer);
  alert.timer = window.setTimeout(() => alert.classList.remove("fraud-alert--open"), 6500);
}

function playFraudSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const context = new AudioCtx();
    const gain = context.createGain();
    gain.connect(context.destination);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.5);

    [0, 0.18, 0.36].forEach((offset) => {
      const oscillator = context.createOscillator();
      oscillator.type = "sawtooth";
      oscillator.frequency.setValueAtTime(740, context.currentTime + offset);
      oscillator.connect(gain);
      oscillator.start(context.currentTime + offset);
      oscillator.stop(context.currentTime + offset + 0.12);
    });
  } catch {
    // Browser audio can be blocked; the visual alert still works.
  }
}

function initThemeToggle() {
  const navActions = document.querySelector(".nav-actions");
  if (!navActions || document.querySelector(".theme-toggle")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button theme-toggle";
  navActions.prepend(button);

  let theme = "dark";
  try {
    theme = localStorage.getItem("akatsukiTheme") || "dark";
  } catch {
    theme = "dark";
  }

  applyTheme(theme, button);
  button.addEventListener("click", () => {
    const next = document.body.classList.contains("light-mode") ? "dark" : "light";
    applyTheme(next, button);
    try {
      localStorage.setItem("akatsukiTheme", next);
    } catch {
      // Theme still changes for the current page even if storage is unavailable.
    }
    loadAnalytics();
  });
}

function applyTheme(theme, button = document.querySelector(".theme-toggle")) {
  const light = theme === "light";
  document.body.classList.toggle("light-mode", light);
  if (button) button.textContent = light ? "🌙 Dark Mode" : "☀ Light Mode";
}

function injectMegaMenu() {
  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".nav");
  if (!header || !nav) return;

  const menus = {
    Solutions: [
      ["AML", "Transaction Monitoring", "Customer Risk Rating", "Investigative Agent"],
      ["Screening", "Payment Screening", "Customer Screening", "Device Intelligence"],
      ["Fraud", "Transaction Fraud", "Check Fraud", "Scams and Mules"],
      ["Platform", "Unified Case Manager", "Analytics Studio", "CSV Evidence Export"],
    ],
    Database: [
      ["Records", "Saved Transactions", "Risk Status Filters", "Search Ledger"],
      ["Evidence", "Score Reasons", "Masked Card Data", "Location Signals"],
      ["Reports", "CSV Download", "Alert Volume", "Average Risk"],
      ["Operations", "Review Queue", "Fraud Alerts", "Safe Approvals"],
    ],
    Resources: [
      ["Guides", "Risk Signal Basics", "Fraud Score Logic", "Backend Flow"],
      ["Knowledge", "Velocity Checks", "Device Trust", "Chargeback Pattern"],
      ["Build Path", "Model Upgrade", "Security Controls", "Payment Integration"],
      ["Best Practice", "Approve with evidence", "Verify before blocking", "Keep audit trails"],
    ],
    Support: [
      ["Customer Help", "WhatsApp Support", "Support Request DB", "Fraud Review"],
      ["Response Tips", "Share Transaction ID", "Share Card Last 4", "Share Risk Status"],
      ["Service", "Technical Support", "CSV Help", "Integration Help"],
      ["Trust", "Fast response", "Clear evidence", "Human review"],
    ],
  };

  const mega = document.createElement("div");
  mega.className = "nav-mega";
  header.append(mega);

  function renderMenu(label) {
    const groups = menus[label];
    if (!groups) return;
    mega.innerHTML = `
      <div class="nav-mega__inner">
        ${groups
          .map(
            ([title, ...items]) => `
              <div class="nav-mega__group">
                <strong>${title}</strong>
                ${items.map((item) => `<a href="${menuLink(item)}">${item}</a>`).join("")}
              </div>
            `,
          )
          .join("")}
      </div>
    `;
    mega.classList.add("nav-mega--open");
  }

  function hideMenu() {
    mega.classList.remove("nav-mega--open");
  }

  document.querySelectorAll(".nav-links a").forEach((link) => {
    const label = link.textContent.trim();
    if (!menus[label]) return;
    link.classList.add("has-mega");
    link.addEventListener("mouseenter", () => renderMenu(label));
    link.addEventListener("focus", () => renderMenu(label));
  });

  header.addEventListener("mouseleave", hideMenu);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hideMenu();
  });
}

function menuLink(item) {
  if (item.includes("CSV") || item.includes("Records") || item.includes("Ledger")) return "/records.html";
  if (item.includes("WhatsApp") || item.includes("Support") || item.includes("response")) return "/support.html";
  if (item.includes("Transaction") || item.includes("Fraud") || item.includes("Score")) return "/detect.html";
  return "/about.html";
}

function initScrollReveal() {
  const items = document.querySelectorAll(
    ".section, .metric-card, .feature-card, .explain-card, .support-card, .faq-item, .workflow__item, .resource-item, .panel, .table-wrap, .cta-band, .chart-card",
  );
  items.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 70}ms`);
  });

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -60px 0px" },
  );

  items.forEach((item) => observer.observe(item));
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error || "Request failed");
  return payload;
}

async function loadConfig() {
  try {
    const config = await fetchJson("/api/config");
    document.querySelectorAll(".whatsapp-link").forEach((link) => {
      link.href = config.whatsapp_url;
    });
    document.querySelectorAll("[data-support-phone]").forEach((node) => {
      node.textContent = `+${config.support_whatsapp}`;
    });
  } catch {
    document.querySelectorAll(".whatsapp-link").forEach((link) => {
      link.href = "https://wa.me/";
    });
  }
}

async function loadStats() {
  const statsTargets = document.querySelectorAll("[data-stat]");
  if (!statsTargets.length) return;
  const stats = await fetchJson("/api/stats");
  const values = {
    total: stats.total,
    fraud_alerts: stats.fraud_alerts,
    reviews: stats.reviews,
    safe: stats.safe,
    avg_risk: `${stats.avg_risk}%`,
    volume: money.format(stats.volume),
  };
  statsTargets.forEach((node) => {
    node.textContent = values[node.dataset.stat] ?? "0";
  });
}

async function loadAnalytics() {
  const canvases = [
    document.querySelector("#statusChart"),
    document.querySelector("#trendChart"),
    document.querySelector("#accuracyChart"),
  ].filter(Boolean);
  if (!canvases.length) return;

  const data = await fetchJson("/api/analytics");
  drawStatusChart(document.querySelector("#statusChart"), data.status_breakdown);
  drawTrendChart(document.querySelector("#trendChart"), data.monthly_trend);
  drawAccuracyChart(document.querySelector("#accuracyChart"), data.accuracy);

  const totalFraud = data.status_breakdown.find((item) => item.label === "Fraud")?.value || 0;
  const normal = data.status_breakdown.find((item) => item.label === "Normal")?.value || 0;
  const avgAccuracy = average(data.accuracy.map((item) => item.value));
  setText("#statusChartValue", `${totalFraud} / ${normal}`);
  setText("#trendChartValue", `${data.monthly_trend.length || 0} months`);
  setText("#accuracyChartValue", `${Math.round(avgAccuracy)}%`);
}

function drawStatusChart(canvas, rows) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  animateChart(ctx, (progress) => {
    const { width, height } = clearCanvas(canvas, ctx);
    const total = Math.max(rows.reduce((sum, item) => sum + item.value, 0), 1);
    const cx = width * 0.34;
    const cy = height * 0.5;
    const radius = Math.min(width, height) * 0.28;
    let start = -Math.PI / 2;

    rows.forEach((item) => {
      const slice = (Math.PI * 2 * item.value * progress) / total;
      ctx.beginPath();
      ctx.lineWidth = 24;
      ctx.strokeStyle = item.color;
      ctx.arc(cx, cy, radius, start, start + slice);
      ctx.stroke();
      start += (Math.PI * 2 * item.value) / total;
    });

    ctx.fillStyle = getChartTextColor();
    ctx.font = "900 30px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(Math.round(total * progress)), cx, cy + 9);
    drawLegend(ctx, rows, width * 0.64, 62);
  });
}

function drawTrendChart(canvas, rows) {
  if (!canvas) return;
  const safeRows = rows.length ? rows : [{ label: "No data", fraud: 0, safe: 0, review: 0 }];
  const ctx = canvas.getContext("2d");
  animateChart(ctx, (progress) => {
    const { width, height } = clearCanvas(canvas, ctx);
    const pad = 38;
    const chartHeight = height - 78;
    const max = Math.max(...safeRows.map((row) => row.fraud + row.safe + row.review), 1);
    const barWidth = Math.max(20, (width - pad * 2) / safeRows.length - 18);

    drawGrid(ctx, width, height, pad);
    safeRows.forEach((row, index) => {
      const x = pad + index * ((width - pad * 2) / safeRows.length) + 8;
      let y = height - 44;
      [
        [row.safe, chartColors.normal],
        [row.review, chartColors.review],
        [row.fraud, chartColors.fraud],
      ].forEach(([value, color]) => {
        const h = (value / max) * chartHeight * progress;
        y -= h;
        ctx.fillStyle = color;
        roundedRect(ctx, x, y, barWidth, h, 6);
        ctx.fill();
      });
      ctx.fillStyle = getChartMutedColor();
      ctx.font = "800 12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(row.label.slice(2), x + barWidth / 2, height - 16);
    });
  });
}

function drawAccuracyChart(canvas, rows) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  animateChart(ctx, (progress) => {
    const { width } = clearCanvas(canvas, ctx);
    rows.forEach((item, index) => {
      const y = 48 + index * 64;
      const barWidth = width - 170;
      const value = Math.max(0, Math.min(100, item.value)) * progress;
      ctx.fillStyle = getChartMutedTrack();
      roundedRect(ctx, 132, y, barWidth, 18, 8);
      ctx.fill();
      ctx.fillStyle = index === 0 ? chartColors.fraud : index === 1 ? chartColors.normal : chartColors.review;
      roundedRect(ctx, 132, y, (barWidth * value) / 100, 18, 8);
      ctx.fill();
      ctx.fillStyle = getChartTextColor();
      ctx.font = "850 13px Inter, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(item.label, 120, y + 14);
      ctx.textAlign = "left";
      ctx.fillText(`${Math.round(value)}%`, 142 + barWidth, y + 14);
    });
  });
}

function animateChart(ctx, draw) {
  const start = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - start) / 900);
    draw(easeOutCubic(progress));
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function clearCanvas(canvas, ctx) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  return { width, height };
}

function drawLegend(ctx, rows, x, y) {
  rows.forEach((item, index) => {
    const lineY = y + index * 44;
    ctx.fillStyle = item.color;
    roundedRect(ctx, x, lineY, 16, 16, 5);
    ctx.fill();
    ctx.fillStyle = getChartTextColor();
    ctx.font = "850 14px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${item.label}: ${item.value}`, x + 26, lineY + 13);
  });
}

function drawGrid(ctx, width, height, pad) {
  ctx.strokeStyle = getChartGridColor();
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    const y = 32 + i * ((height - 82) / 3);
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(width - pad, y);
    ctx.stroke();
  }
}

function roundedRect(ctx, x, y, width, height, radius) {
  const safeHeight = Math.max(height, 0);
  ctx.beginPath();
  if (safeHeight <= 0 || width <= 0) {
    ctx.rect(x, y, Math.max(width, 0), Math.max(safeHeight, 0));
    return;
  }
  if (ctx.roundRect) {
    ctx.roundRect(x, y, width, safeHeight, Math.min(radius, safeHeight / 2, width / 2));
    return;
  }
  const r = Math.min(radius, safeHeight / 2, width / 2);
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + safeHeight - r);
  ctx.quadraticCurveTo(x + width, y + safeHeight, x + width - r, y + safeHeight);
  ctx.lineTo(x + r, y + safeHeight);
  ctx.quadraticCurveTo(x, y + safeHeight, x, y + safeHeight - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
}

function getChartTextColor() {
  return document.body.classList.contains("light-mode") ? "#11131a" : chartColors.text;
}

function getChartMutedColor() {
  return document.body.classList.contains("light-mode") ? "#667085" : "rgba(255,255,255,0.58)";
}

function getChartGridColor() {
  return document.body.classList.contains("light-mode") ? "rgba(17,19,26,0.12)" : chartColors.grid;
}

function getChartMutedTrack() {
  return document.body.classList.contains("light-mode") ? "rgba(17,19,26,0.1)" : "rgba(255,255,255,0.12)";
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node) node.textContent = value;
}

async function loadRecords() {
  const recordsBody = document.querySelector("#recordsBody");
  if (!recordsBody) return;
  const searchInput = document.querySelector("#searchInput");
  const statusFilter = document.querySelector("#statusFilter");
  const params = new URLSearchParams();
  if (statusFilter?.value) params.set("status", statusFilter.value);
  if (searchInput?.value.trim()) params.set("search", searchInput.value.trim());
  const { records } = await fetchJson(`/api/transactions?${params.toString()}`);
  recordsBody.innerHTML = records.map(recordTemplate).join("");
  const recordCount = document.querySelector("#recordCount");
  if (recordCount) recordCount.textContent = records.length;
}

function recordTemplate(record) {
  return `
    <tr>
      <td>#${record.id}</td>
      <td>${escapeHtml(record.cardholder)}</td>
      <td>**** ${escapeHtml(record.card_last4)}</td>
      <td>${escapeHtml(record.merchant)}</td>
      <td>${money.format(record.amount)}</td>
      <td>${escapeHtml(record.city)}, ${escapeHtml(record.country)}</td>
      <td>${record.risk_score}%</td>
      <td><span class="pill ${getStatusClass(record.status)}">${escapeHtml(record.status)}</span></td>
    </tr>
  `;
}

function bindTransactionForm() {
  const form = document.querySelector("#transactionForm");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector("button[type='submit']");
    submit.disabled = true;
    submit.textContent = "Analyzing...";
    try {
      const { record } = await fetchJson("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formToPayload(form)),
      });
      showResult(record);
      if (record.status === "Fraud Alert") showFraudAlert(record);
      form.reset();
      form.avg_amount.value = 250;
      form.txn_count_24h.value = 1;
      form.distance_km.value = 10;
      await refreshAll();
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      submit.disabled = false;
      submit.textContent = "Analyze and Save";
    }
  });
}

function showResult(record) {
  const resultCard = document.querySelector("#resultCard");
  const riskScore = document.querySelector("#riskScore");
  const riskStatus = document.querySelector("#riskStatus");
  const riskReasons = document.querySelector("#riskReasons");
  if (!resultCard || !riskScore || !riskStatus || !riskReasons) return;
  const badge = resultCard.querySelector(".risk-badge");
  badge.className = `risk-badge ${getBadgeClass(record.status)}`;
  badge.textContent = record.status;
  riskScore.textContent = `${record.risk_score}%`;
  riskStatus.textContent = getResultText(record.status);
  riskReasons.innerHTML = record.reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("");
}

function bindSupportForm() {
  const form = document.querySelector("#supportForm");
  if (!form) return;
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector("button[type='submit']");
    submit.disabled = true;
    submit.textContent = "Saving request...";
    try {
      const { request, whatsapp_url: whatsappUrl } = await fetchJson("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(supportFormPayload(form)),
      });
      showNotice(`Support request #${request.id} saved. Opening WhatsApp now.`, "success");
      window.open(whatsappUrl, "_blank", "noopener");
      form.reset();
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      submit.disabled = false;
      submit.textContent = "Send and Open WhatsApp";
    }
  });
}

function bindControls() {
  const searchInput = document.querySelector("#searchInput");
  const statusFilter = document.querySelector("#statusFilter");
  const refreshBtn = document.querySelector("#refreshBtn");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  searchInput?.addEventListener("input", () => {
    window.clearTimeout(searchInput.timer);
    searchInput.timer = window.setTimeout(loadRecords, 220);
  });
  statusFilter?.addEventListener("change", loadRecords);
  refreshBtn?.addEventListener("click", refreshAll);
  navToggle?.addEventListener("click", () => {
    navLinks?.classList.toggle("nav-links--open");
  });
}

function formToPayload(formElement) {
  const data = new FormData(formElement);
  return {
    cardholder: data.get("cardholder"),
    card_last4: data.get("card_last4"),
    amount: Number(data.get("amount")),
    merchant: data.get("merchant"),
    category: data.get("category"),
    country: data.get("country"),
    city: data.get("city"),
    channel: data.get("channel"),
    device_trust: data.get("device_trust"),
    txn_count_24h: Number(data.get("txn_count_24h")),
    avg_amount: Number(data.get("avg_amount")),
    distance_km: Number(data.get("distance_km")),
    has_chargeback: data.has("has_chargeback") ? 1 : 0,
  };
}

function supportFormPayload(formElement) {
  const data = new FormData(formElement);
  return {
    name: data.get("name"),
    email: data.get("email"),
    phone: data.get("phone"),
    topic: data.get("topic"),
    message: data.get("message"),
  };
}

function getResultText(status) {
  if (status === "Fraud Alert") return "Block or verify this transaction immediately.";
  if (status === "Review") return "Send this payment to manual review before approval.";
  return "The transaction pattern looks normal.";
}

function getBadgeClass(status) {
  if (status === "Fraud Alert") return "risk-badge--alert";
  if (status === "Review") return "risk-badge--review";
  return "risk-badge--safe";
}

function getStatusClass(status) {
  if (status === "Fraud Alert") return "pill--alert";
  if (status === "Review") return "pill--review";
  return "pill--safe";
}

function showNotice(message, type) {
  const notice = document.querySelector("#notice");
  if (!notice) {
    alert(message);
    return;
  }
  notice.textContent = message;
  notice.className = `notice notice--${type}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function refreshAll() {
  await Promise.all([loadStats(), loadRecords(), loadAnalytics()]);
}

bootIntro();
injectMotionConsole();
injectFraudAlert();
injectMegaMenu();
initThemeToggle();
bindControls();
bindTransactionForm();
bindSupportForm();
loadConfig();
refreshAll();
initScrollReveal();

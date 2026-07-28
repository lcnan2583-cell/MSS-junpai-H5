const eventSource = Array.isArray(window.EVENT_SOURCE) ? window.EVENT_SOURCE : [];

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function uniqueValues(key) {
  return ["全部", ...new Set(eventSource.map((item) => item[key]).filter(Boolean))];
}

function fillSelect(id, values) {
  const select = document.getElementById(id);
  if (!select) return;
  select.innerHTML = values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
}

function safeEventTitle(item) {
  if (item.title) return item.title;
  const type = item.attackType && item.attackType !== "未标注" ? item.attackType : "安全事件";
  return `${item.region || "江苏"}${item.industry || ""}企业${type}事件`;
}

function renderEvents() {
  const industry = document.getElementById("industryFilter")?.value || "全部";
  const region = document.getElementById("regionFilter")?.value || "全部";
  const cause = document.getElementById("causeFilter")?.value || "全部";
  const matched = eventSource.filter((item) =>
    (industry === "全部" || item.industry === industry) &&
    (region === "全部" || item.region === region) &&
    (cause === "全部" || item.cause === cause)
  );
  const shown = matched.slice(0, 6);
  const summary = document.getElementById("eventSummary");
  const list = document.getElementById("eventList");
  if (summary) summary.textContent = `已匹配 ${matched.length} 条事件，展示前 ${shown.length} 条。`;
  if (!list) return;
  list.innerHTML = shown.length ? shown.map((item) => {
    const tags = Array.isArray(item.lossTags) ? item.lossTags : [];
    return `
      <article class="event-card">
        <div class="event-meta">
          <span>${escapeHtml(item.region || "江苏")}</span>
          <span>${escapeHtml(item.district || "未标注区域")}</span>
          <span>${escapeHtml(item.cause || "未标注原因")}</span>
        </div>
        <h3>${escapeHtml(safeEventTitle(item))}</h3>
        <p>${escapeHtml(item.detail || "该事件摘要已脱敏，可用于判断相似风险场景。")}</p>
        <div class="loss-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
      </article>`;
  }).join("") : `<article class="event-card"><h3>暂无匹配事件</h3><p>请放宽筛选条件，或直接打开事件库查看全部脱敏样本。</p></article>`;
}

function formatWan(value) {
  const n = Number.isFinite(value) ? value : 0;
  return `${n.toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 万元`;
}

function updateRoi() {
  const revenue = Number(document.getElementById("revenue")?.value) || 0;
  const days = Number(document.getElementById("days")?.value) || 0;
  const cycle = Number(document.getElementById("cycle")?.value) || 1;
  const investment = Number(document.getElementById("investment")?.value) || 0;
  const daily = revenue / 365;
  const loss = daily * days;
  const cycleInvest = investment * cycle;
  const ratio = cycleInvest > 0 ? loss / cycleInvest : 0;
  document.getElementById("dailyRevenue").textContent = formatWan(daily);
  document.getElementById("loss").textContent = formatWan(loss);
  document.getElementById("cycleInvestLabel").textContent = `${cycle} 年托管投入`;
  document.getElementById("cycleInvest").textContent = formatWan(cycleInvest);
  document.getElementById("ratio").textContent = `${ratio.toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 倍`;
  document.getElementById("roiFormula").textContent = `本次测算：年营收 ${formatWan(revenue)} ÷ 365 = 日均营收 ${formatWan(daily)}；中断 ${days} 天约损失 ${formatWan(loss)}；${cycle} 年安全托管投入 ${formatWan(cycleInvest)}，单次中断损失约为周期投入的 ${ratio.toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 倍。`;
  document.getElementById("roiNote").textContent = `按 ${cycle} 年中发生一次勒索测算，单次业务中断损失约 ${formatWan(loss)}，${cycle} 年安全投入约 ${formatWan(cycleInvest)}。该结果还未计入订单违约、客户流失、数据泄露、恢复人力和品牌影响。`;
}

function updateRisk() {
  const checked = [...document.querySelectorAll("#checklist input:checked")];
  const score = checked.length;
  const impact = checked.reduce((sum, input) => sum + Number(input.dataset.weight || 0), 0);
  document.getElementById("riskScore").textContent = String(score);
  document.getElementById("impactScore").textContent = String(impact);
  const result = document.getElementById("riskResult");
  if (!result) return;
  if (impact >= 70) result.textContent = "高风险：建议尽快做安全体检，并评估 7×24 安全托管。";
  else if (impact >= 40) result.textContent = "中风险：建议先排查公网暴露、备份恢复和告警运营短板。";
  else if (impact > 0) result.textContent = "轻风险：可以从基础体检开始，确认关键入口和备份可用性。";
  else result.textContent = "先勾选企业当前情况，系统会自动给出建议。";
}

function initNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

function initReveal() {
  const nodes = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  nodes.forEach((node) => observer.observe(node));
}

function initHeader() {
  const header = document.querySelector(".site-header");
  const update = () => header?.setAttribute("data-elevated", String(window.scrollY > 8));
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function init() {
  document.getElementById("metricEvents").textContent = String(eventSource.length);
  fillSelect("industryFilter", uniqueValues("industry"));
  fillSelect("regionFilter", uniqueValues("region"));
  fillSelect("causeFilter", uniqueValues("cause"));
  ["industryFilter", "regionFilter", "causeFilter"].forEach((id) => document.getElementById(id)?.addEventListener("change", renderEvents));
  ["revenue", "days", "cycle", "investment"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", updateRoi);
    document.getElementById(id)?.addEventListener("change", updateRoi);
  });
  document.querySelectorAll("#checklist input").forEach((input) => input.addEventListener("change", updateRisk));
  initNav();
  initReveal();
  initHeader();
  renderEvents();
  updateRoi();
  updateRisk();
}

document.addEventListener("DOMContentLoaded", init);

function initDashboardNavigation() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  const backdrop = document.getElementById("nav-backdrop");
  const links = Array.from(nav.querySelectorAll(".nav-link[href^='#']"))
    .filter((link) => !link.classList.contains("hidden"));

  const closeMenu = () => {
    nav.classList.remove("open");
    backdrop.classList.remove("visible");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    backdrop.classList.toggle("visible", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  backdrop.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      links.forEach((item) => item.classList.toggle("active", item === link));
      closeMenu();
    });
  });

  if ("IntersectionObserver" in window) {
    const targets = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      links.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + visible.target.id);
      });
    }, { rootMargin: "-18% 0px -68% 0px", threshold: [0, .25, .6] });
    targets.forEach((target) => observer.observe(target));
  }
}

function renderDemoCharts(donutId, monthlyId, slices, monthlyValues) {
  const donut = document.getElementById(donutId);
  const monthly = document.getElementById(monthlyId);
  if (!donut || !monthly) return;

  const colors = ["#4169e1", "#8b68d5", "#e7ae4b", "#df6377", "#35a17c", "#aab3c4"];
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let offset = 0;
  const segments = slices.map((slice, index) => {
    const start = offset;
    offset += total ? (slice.value / total) * 100 : 0;
    return `${colors[index % colors.length]} ${start}% ${offset}%`;
  });
  const ring = document.createElement("div");
  ring.className = "demo-donut-ring";
  ring.style.background = total ? `conic-gradient(${segments.join(", ")})` : "#e9edf4";
  const center = document.createElement("span");
  const centerValue = document.createElement("strong");
  centerValue.textContent = total;
  const centerLabel = document.createElement("small");
  centerLabel.textContent = getUser() && getUser().role === "STUDENT" ? "days" : "students";
  center.append(centerValue, centerLabel);
  ring.append(center);

  const legend = document.createElement("ul");
  legend.className = "demo-chart-legend";
  slices.forEach((slice, index) => {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "chart-swatch";
    swatch.style.backgroundColor = colors[index % colors.length];
    const label = document.createElement("span");
    label.textContent = slice.label;
    const value = document.createElement("strong");
    value.textContent = slice.value;
    item.append(swatch, label, value);
    legend.append(item);
  });
  donut.replaceChildren(ring, legend);

  const months = [];
  const now = new Date();
  (monthlyValues || []).forEach((value, index, values) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (values.length - index - 1), 1);
    months.push({ label: date.toLocaleString(undefined, { month: "short" }), value: Number(value) || 0 });
  });
  const bars = document.createElement("div");
  bars.className = "demo-bars";
  months.forEach((month) => {
    const column = document.createElement("div");
    column.className = "demo-bar-column";
    const value = document.createElement("strong");
    value.textContent = month.value + "%";
    const track = document.createElement("div");
    track.className = "demo-bar-track";
    const bar = document.createElement("span");
    bar.style.height = Math.max(4, Math.min(100, month.value)) + "%";
    track.append(bar);
    const label = document.createElement("small");
    label.textContent = month.label;
    column.append(value, track, label);
    bars.append(column);
  });
  monthly.replaceChildren(bars);
}

if (window.lucide) window.lucide.createIcons();

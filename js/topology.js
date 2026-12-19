/**
 * 資料驅動軟體生態系統互動拓撲圖模組 (Zero-dependency SVG + 鍵盤與文字等效無障礙支援)
 */
(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach((k) => el.setAttribute(k, String(attrs[k])));
    return el;
  }

  function computeLayout(nodes) {
    const width = 720;
    const height = 340;
    const cx = width / 2;
    const cy = height / 2;
    const positions = {};

    if (!Array.isArray(nodes) || nodes.length === 0) return { width, height, positions };

    const hub = nodes.find((n) => n.type === "hub") || nodes[0];
    positions[hub.id] = { x: cx, y: cy };

    const others = nodes.filter((n) => n.id !== hub.id);
    const rx = 225;
    const ry = 110;
    others.forEach((node, idx) => {
      const angle = (Math.PI * 2 * idx) / Math.max(1, others.length) - Math.PI / 2;
      positions[node.id] = {
        x: Math.round(cx + rx * Math.cos(angle)),
        y: Math.round(cy + ry * Math.sin(angle))
      };
    });

    return { width, height, positions };
  }

  function render(svgEl, detailEl, textListEl, ecosystem, lang) {
    if (!svgEl || !detailEl || !textListEl) return;
    const nodes = (ecosystem && Array.isArray(ecosystem.nodes)) ? ecosystem.nodes : [];
    const edges = (ecosystem && Array.isArray(ecosystem.edges)) ? ecosystem.edges : [];

    svgEl.innerHTML = "";
    textListEl.innerHTML = "";

    if (nodes.length === 0) {
      detailEl.textContent = lang === "en" ? "No public ecosystem nodes configured." : "目前無公開拓撲節點資料。";
      return;
    }

    const { width, height, positions } = computeLayout(nodes);
    svgEl.setAttribute("viewBox", `0 0 ${width} ${height}`);

    // 1. 繪製連線（實線 = 已實作，虛線 = 規劃中）
    edges.forEach((edge) => {
      const from = positions[edge.source];
      const to = positions[edge.target];
      if (!from || !to) return;

      const isPlanned = edge.status === "planned";
      const line = createSvgEl("line", {
        x1: from.x,
        y1: from.y,
        x2: to.x,
        y2: to.y,
        class: `topo-edge ${isPlanned ? "topo-edge-planned" : "topo-edge-impl"}`
      });
      svgEl.appendChild(line);

      const mx = Math.round((from.x + to.x) / 2);
      const my = Math.round((from.y + to.y) / 2) - 6;
      const lbl = createSvgEl("text", { x: mx, y: my, class: "topo-edge-label", "text-anchor": "middle" });
      lbl.textContent = edge.label || "";
      svgEl.appendChild(lbl);
    });

    let selectedId = nodes[0].id;

    function selectNode(node) {
      selectedId = node.id;
      svgEl.querySelectorAll(".topo-node").forEach((g) => {
        const active = g.getAttribute("data-node-id") === selectedId;
        g.classList.toggle("active", active);
        g.setAttribute("aria-pressed", String(active));
      });

      const relatedEdges = edges.filter((e) => e.source === node.id || e.target === node.id);
      const relText = relatedEdges.length
        ? relatedEdges.map((e) => `${e.source} → ${e.target} (${e.label})`).join(" | ")
        : (lang === "en" ? "None" : "無");

      detailEl.innerHTML = "";
      const title = document.createElement("strong");
      title.textContent = `${node.label} — ${node.role} [${node.status}]`;
      const desc = document.createElement("p");
      desc.textContent = node.summary || "";
      const rel = document.createElement("p");
      rel.className = "topo-detail-rel";
      rel.textContent = (lang === "en" ? "Connections: " : "整合關係：") + relText;
      detailEl.appendChild(title);
      detailEl.appendChild(desc);
      detailEl.appendChild(rel);
    }

    // 2. 繪製可鍵盤操作之節點
    nodes.forEach((node) => {
      const pos = positions[node.id];
      if (!pos) return;

      const g = createSvgEl("g", {
        class: `topo-node topo-node-${node.type || "service"}`,
        transform: `translate(${pos.x}, ${pos.y})`,
        tabindex: "0",
        role: "button",
        "aria-label": `${node.label} (${node.role}, ${node.status})`,
        "aria-pressed": "false",
        "data-node-id": node.id
      });

      const rect = createSvgEl("rect", {
        x: -74,
        y: -26,
        width: 148,
        height: 52,
        rx: 10
      });
      const textMain = createSvgEl("text", { x: 0, y: -3, class: "topo-node-title", "text-anchor": "middle" });
      textMain.textContent = node.label;

      const textSub = createSvgEl("text", { x: 0, y: 15, class: "topo-node-sub", "text-anchor": "middle" });
      textSub.textContent = `${node.role} · ${node.status}`;

      g.appendChild(rect);
      g.appendChild(textMain);
      g.appendChild(textSub);

      g.addEventListener("click", () => selectNode(node));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectNode(node);
        }
      });

      svgEl.appendChild(g);
    });

    // 3. 同步產生等效無障礙文字列表
    nodes.forEach((node) => {
      const li = document.createElement("li");
      li.textContent = `${node.label}（${node.role}｜狀態：${node.status}）：${node.summary}`;
      textListEl.appendChild(li);
    });
    edges.forEach((edge) => {
      const li = document.createElement("li");
      const kind = edge.status === "planned"
        ? (lang === "en" ? "Planned" : "規劃中")
        : (lang === "en" ? "Implemented" : "已實作");
      li.textContent = `[${kind}] ${edge.source} → ${edge.target}：${edge.label}`;
      textListEl.appendChild(li);
    });

    selectNode(nodes[0]);
  }

  window.TopologyRenderer = { render };
})();

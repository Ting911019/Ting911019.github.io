(function (globalScope) {
  "use strict";

  let svgInstanceCounter = 0;

  function nextUid(prefix) {
    svgInstanceCounter = (svgInstanceCounter + 1) % 1000000;
    return `${prefix || "sa"}_${svgInstanceCounter}`;
  }

  function svgEl(tag, attrs, text) {
    const doc = globalScope.document;
    const node = doc && doc.createElementNS
      ? doc.createElementNS("http://www.w3.org/2000/svg", tag)
      : (doc ? doc.createElement(tag) : { tagName: tag, setAttribute() {}, appendChild() {}, textContent: "" });
    if (attrs && node.setAttribute) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function actorSvgRoot(viewBox, cls) {
    return svgEl("svg", {
      viewBox: viewBox || "0 0 180 150",
      class: cls || "scene-primary-svg",
      "aria-hidden": "true"
    });
  }

  function addLinearGrad(defs, id, x1, y1, x2, y2, stops) {
    const g = svgEl("linearGradient", { id, x1, y1, x2, y2 });
    stops.forEach(([offset, color, opacity]) => {
      const attrs = { offset, "stop-color": color };
      if (opacity !== undefined) attrs["stop-opacity"] = opacity;
      g.appendChild(svgEl("stop", attrs));
    });
    defs.appendChild(g);
    return `url(#${id})`;
  }

  function addRadialGrad(defs, id, cx, cy, r, stops) {
    const g = svgEl("radialGradient", { id, cx, cy, r });
    stops.forEach(([offset, color, opacity]) => {
      const attrs = { offset, "stop-color": color };
      if (opacity !== undefined) attrs["stop-opacity"] = opacity;
      g.appendChild(svgEl("stop", attrs));
    });
    defs.appendChild(g);
    return `url(#${id})`;
  }

  function appendGroundShadow(svg, cx, cy, rx, ry) {
    svg.appendChild(svgEl("ellipse", {
      cx,
      cy,
      rx,
      ry,
      fill: "rgba(15, 23, 42, 0.16)",
      class: "part-ground-shadow"
    }));
  }

  /* ========================
   * Shared Cultural Zodiac & Editorial Character Primitives
   * ======================== */
  const ZODIAC_LIST_12 = [
    { id: "rat", zhChar: "鼠", zhTitle: "鼠年", enTitle: "Year of the Rat", zhActor: "靈鼠納財", enActor: "Auspicious Rat", zhWish: "靈鼠開泰・機敏迎春", enWish: "Year of the Rat · Wit & Renewal", zhAria: "點擊靈鼠查看抱元寶拜年與動鬍鬚互動", enAria: "Tap the auspicious Rat to wiggle whiskers and cheer", animClass: "anim-zodiac-hop", fxType: "gold-coin-pop" },
    { id: "ox", zhChar: "牛", zhTitle: "牛年", enTitle: "Year of the Ox", zhActor: "金牛耕福", enActor: "Golden Ox", zhWish: "金牛賀歲・勤耕豐收", enWish: "Year of the Ox · Steadfast Harvest", zhAria: "點擊金牛查看點頭晃鈴與甩尾互動", enAria: "Tap the Golden Ox to nod its horns and chime", animClass: "anim-zodiac-nod", fxType: "gold-coin-pop" },
    { id: "tiger", zhChar: "虎", zhTitle: "虎年", enTitle: "Year of the Tiger", zhActor: "瑞虎躍春", enActor: "Lucky Tiger", zhWish: "瑞虎生風・活力滿滿", enWish: "Year of the Tiger · Bold Momentum", zhAria: "點擊瑞虎查看精神撲躍與搖尾互動", enAria: "Tap the Lucky Tiger to leap forward with energy", animClass: "anim-zodiac-leap", fxType: "confetti-pop" },
    { id: "rabbit", zhChar: "兔", zhTitle: "兔年", enTitle: "Year of the Rabbit", zhActor: "福兔獻花", enActor: "Spring Rabbit", zhWish: "玉兔迎祥・溫潤順遂", enWish: "Year of the Rabbit · Gentle Fortune", zhAria: "點擊福兔查看輕跳擺耳互動", enAria: "Tap the Spring Rabbit to wiggle ears and hop", animClass: "anim-zodiac-hop", fxType: "plum_gold" },
    { id: "dragon", zhChar: "龍", zhTitle: "龍年", enTitle: "Year of the Dragon", zhActor: "祥龍獻珠", enActor: "Auspicious Dragon", zhWish: "祥龍獻瑞・萬象更新", enWish: "Year of the Dragon · Soaring Spirit", zhAria: "點擊祥龍查看盤旋護珠與騰雲互動", enAria: "Tap the Dragon to coil and illuminate its pearl", animClass: "anim-zodiac-soar", fxType: "spark-gold" },
    { id: "snake", zhChar: "蛇", zhTitle: "蛇年", enTitle: "Year of the Snake", zhActor: "靈蛇納福", enActor: "Jade Snake", zhWish: "靈蛇納福・智啟新局", enWish: "Year of the Snake · Wisdom & Renewal", zhAria: "點擊靈蛇查看S型蜿蜒舒展與吐信互動", enAria: "Tap the Jade Snake to sway smoothly among blossoms", animClass: "anim-zodiac-sway", fxType: "spark-gold" },
    { id: "horse", zhChar: "馬", zhTitle: "馬年", enTitle: "Year of the Horse", zhActor: "駿馬奔騰", enActor: "Galloping Horse", zhWish: "駿馬奔騰・馬到成功", enWish: "Year of the Horse · Swift Success", zhAria: "點擊駿馬查看前蹄騰躍與鬃毛飄揚", enAria: "Tap the Galloping Horse to rear up and surge ahead", animClass: "anim-zodiac-gallop", fxType: "gold-coin-pop" },
    { id: "goat", zhChar: "羊", zhTitle: "羊年", enTitle: "Year of the Goat", zhActor: "瑞羊開泰", enActor: "Joyful Goat", zhWish: "瑞羊開泰・三陽啟運", enWish: "Year of the Goat · Harmony & Peace", zhAria: "點擊瑞羊查看輕快跳躍與鈴鐺閃耀", enAria: "Tap the Joyful Goat to leap cheerfully", animClass: "anim-zodiac-hop", fxType: "spark-star" },
    { id: "monkey", zhChar: "猴", zhTitle: "猴年", enTitle: "Year of the Monkey", zhActor: "金猴獻壽", enActor: "Golden Monkey", zhWish: "金猴獻壽・靈巧致勝", enWish: "Year of the Monkey · Ingenuity & Joy", zhAria: "點擊金猴查看雙手舉壽桃獻福互動", enAria: "Tap the Golden Monkey offering a longevity peach", animClass: "anim-zodiac-monkey", fxType: "confetti-pop" },
    { id: "rooster", zhChar: "雞", zhTitle: "雞年", enTitle: "Year of the Rooster", zhActor: "金雞報曉", enActor: "Dawn Rooster", zhWish: "金雞報喜・晨光啟運", enWish: "Year of the Rooster · Bright Dawn", zhAria: "點擊金雞查看展翅昂首啼鳴互動", enAria: "Tap the Rooster to puff its chest and flap wings", animClass: "anim-zodiac-wing", fxType: "spark-gold" },
    { id: "dog", zhChar: "狗", zhTitle: "狗年", enTitle: "Year of the Dog", zhActor: "旺犬守福", enActor: "Loyal Shiba", zhWish: "旺犬富貴・忠誠守護", enWish: "Year of the Dog · Steadfast Warmth", zhAria: "點擊旺犬查看搖尾巴與伸爪問候", enAria: "Tap the Loyal Shiba to wag its tail and wave a paw", animClass: "anim-zodiac-wag", fxType: "confetti-pop" },
    { id: "pig", zhChar: "豬", zhTitle: "豬年", enTitle: "Year of the Pig", zhActor: "金豬賜福", enActor: "Fortune Pig", zhWish: "金豬賜福・圓滿富足", enWish: "Year of the Pig · Abundance & Cheer", zhAria: "點擊金豬查看動耳踏步送福互動", enAria: "Tap the Fortune Pig to wiggle ears and bounce", animClass: "anim-zodiac-hop", fxType: "gold-coin-pop" }
  ];

  function getZodiacForYear(year) {
    const yr = Number(year);
    if (!Number.isFinite(yr)) return ZODIAC_LIST_12[6];
    const idx = (((Math.round(yr) - 4) % 12) + 12) % 12;
    return ZODIAC_LIST_12[idx];
  }

  function drawZodiacEmblem(parent, cx, cy, r, year, opts) {
    const z = getZodiacForYear(year);
    const o = opts || {};
    const bgFill = o.bgFill || "#991b1b";
    const rimStroke = o.rimStroke || "#fde047";
    const g = svgEl("g", { class: o.cls || "part-zodiac-seal", "data-zodiac": z.id });
    g.appendChild(svgEl("circle", { cx, cy, r, fill: bgFill, stroke: rimStroke, "stroke-width": String(Math.max(1.4, r * 0.14)) }));
    g.appendChild(svgEl("circle", { cx, cy, r: r * 0.8, fill: "none", stroke: rimStroke, "stroke-width": "0.9", opacity: "0.75", "stroke-dasharray": "3,2" }));
    g.appendChild(svgEl("text", {
      x: cx,
      y: cy + r * 0.36,
      "text-anchor": "middle",
      fill: rimStroke,
      "font-size": String(Math.round(r * 1.05)),
      "font-weight": "bold",
      "font-family": "\"Noto Serif TC\", \"Noto Sans TC\", serif"
    }, z.zhChar));
    parent.appendChild(g);
    return g;
  }

  function drawStylizedHead(parent, opts) {
    const o = opts || {};
    const cx = o.cx || 0;
    const cy = o.cy || 0;
    const rx = o.rx || 11;
    const ry = o.ry || 12;
    const skin = o.skin || "#fed7aa";
    const stroke = o.stroke || "#7c2d12";
    const eyeFill = o.eyeFill || "#1e293b";
    const cheek = o.cheek !== false;
    const g = svgEl("g", { class: o.cls || "part-stylized-head" });

    // Neck + soft ears
    if (o.withNeck) {
      g.appendChild(svgEl("rect", {
        x: cx - rx * 0.34,
        y: cy + ry * 0.68,
        width: rx * 0.68,
        height: ry * 0.55,
        rx: 2.5,
        fill: skin,
        stroke,
        "stroke-width": "1.1"
      }));
    }
    if (o.withEars !== false) {
      g.appendChild(svgEl("ellipse", { cx: cx - rx * 0.96, cy: cy + ry * 0.08, rx: rx * 0.2, ry: ry * 0.28, fill: skin, stroke, "stroke-width": "1" }));
      g.appendChild(svgEl("ellipse", { cx: cx + rx * 0.96, cy: cy + ry * 0.08, rx: rx * 0.2, ry: ry * 0.28, fill: skin, stroke, "stroke-width": "1" }));
    }

    // Face contour + warm cheeks
    g.appendChild(svgEl("ellipse", { cx, cy, rx, ry, fill: skin, stroke, "stroke-width": "1.3" }));
    if (cheek) {
      g.appendChild(svgEl("ellipse", { cx: cx - rx * 0.52, cy: cy + ry * 0.24, rx: rx * 0.22, ry: ry * 0.12, fill: "#fb7185", opacity: "0.35" }));
      g.appendChild(svgEl("ellipse", { cx: cx + rx * 0.52, cy: cy + ry * 0.24, rx: rx * 0.22, ry: ry * 0.12, fill: "#fb7185", opacity: "0.35" }));
    }

    // Expressive eyes & highlights
    const eyeY = cy - ry * 0.04;
    const eyeDx = rx * 0.38;
    const eyeR = Math.max(1.3, rx * 0.12);
    if (o.happyEyes) {
      g.appendChild(svgEl("path", { d: `M${cx - eyeDx - eyeR},${eyeY} Q${cx - eyeDx},${eyeY - eyeR * 1.5} ${cx - eyeDx + eyeR},${eyeY}`, fill: "none", stroke: eyeFill, "stroke-width": "1.6", "stroke-linecap": "round" }));
      g.appendChild(svgEl("path", { d: `M${cx + eyeDx - eyeR},${eyeY} Q${cx + eyeDx},${eyeY - eyeR * 1.5} ${cx + eyeDx + eyeR},${eyeY}`, fill: "none", stroke: eyeFill, "stroke-width": "1.6", "stroke-linecap": "round" }));
    } else {
      g.appendChild(svgEl("circle", { cx: cx - eyeDx, cy: eyeY, r: eyeR, fill: eyeFill }));
      g.appendChild(svgEl("circle", { cx: cx + eyeDx, cy: eyeY, r: eyeR, fill: eyeFill }));
      g.appendChild(svgEl("circle", { cx: cx - eyeDx - eyeR * 0.25, cy: eyeY - eyeR * 0.25, r: eyeR * 0.34, fill: "#ffffff" }));
      g.appendChild(svgEl("circle", { cx: cx + eyeDx - eyeR * 0.25, cy: eyeY - eyeR * 0.25, r: eyeR * 0.34, fill: "#ffffff" }));
    }
    // Brows + smile
    g.appendChild(svgEl("path", { d: `M${cx - eyeDx - eyeR * 1.1},${eyeY - eyeR * 1.7} Q${cx - eyeDx},${eyeY - eyeR * 2.2} ${cx - eyeDx + eyeR * 1.1},${eyeY - eyeR * 1.7}`, fill: "none", stroke: stroke, "stroke-width": "1.1", "stroke-linecap": "round" }));
    g.appendChild(svgEl("path", { d: `M${cx + eyeDx - eyeR * 1.1},${eyeY - eyeR * 1.7} Q${cx + eyeDx},${eyeY - eyeR * 2.2} ${cx + eyeDx + eyeR * 1.1},${eyeY - eyeR * 1.7}`, fill: "none", stroke: stroke, "stroke-width": "1.1", "stroke-linecap": "round" }));
    if (o.withSmile !== false) {
      g.appendChild(svgEl("path", { d: `M${cx - rx * 0.24},${cy + ry * 0.42} Q${cx},${cy + ry * 0.58} ${cx + rx * 0.24},${cy + ry * 0.42}`, fill: "none", stroke: "#b91c1c", "stroke-width": "1.3", "stroke-linecap": "round" }));
    }
    parent.appendChild(g);
    return g;
  }

  /* ========================
   * Shared Holiday Backdrop Builders (7 Holidays)
   * ======================== */
  function buildBackdrop(themeId, ctx) {
    const uid = nextUid(`bd_${themeId}`);
    const svg = svgEl("svg", {
      viewBox: "0 0 420 200",
      class: "scene-backdrop-svg",
      preserveAspectRatio: "none",
      "aria-hidden": "true"
    });
    const defs = svgEl("defs");
    svg.appendChild(defs);

    if (themeId === "christmas") {
      [[38, 28], [94, 18], [160, 32], [270, 22], [335, 36], [390, 20]].forEach(([x, y]) => {
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 1.8, fill: "var(--scene-star, #fbbf24)", opacity: "0.72" }));
      });
      // Distant evergreen silhouettes
      [[24, 152], [44, 146], [376, 148], [398, 154]].forEach(([px, py]) => {
        svg.appendChild(svgEl("polygon", {
          points: `${px},${py - 28} ${px - 11},${py + 6} ${px + 11},${py + 6}`,
          fill: "var(--scene-hill, rgba(22,101,52,0.16))"
        }));
      });
      svg.appendChild(svgEl("path", { d: "M0,158 Q110,132 220,154 T420,146 L420,200 L0,200 Z", fill: "var(--scene-hill, rgba(22,101,52,0.13))" }));
      svg.appendChild(svgEl("path", { d: "M0,174 Q140,156 290,174 T420,168 L420,200 L0,200 Z", fill: "var(--scene-hill-front, rgba(255,255,255,0.45))" }));
    } else if (themeId === "new_year") {
      [[32, 24], [88, 36], [156, 18], [218, 28], [308, 20], [374, 24], [404, 42]].forEach(([x, y]) => {
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 1.8, fill: "#fde047", opacity: "0.75" }));
      });
      const skyGlow = addRadialGrad(defs, `${uid}_ny`, "50%", "85%", "65%", [
        ["0%", "#6366f1", "0.22"],
        ["100%", "#312e81", "0"]
      ]);
      svg.appendChild(svgEl("rect", { x: 0, y: 0, width: 420, height: 200, fill: skyGlow }));
      svg.appendChild(svgEl("path", { d: "M0,175 L34,175 L34,152 L72,152 L72,175 L108,175 L108,142 L152,142 L152,175 L190,175 L190,156 L228,156 L228,175 L264,175 L264,146 L312,146 L312,175 L350,175 L350,158 L392,158 L392,175 L420,175 L420,200 L0,200 Z", fill: "var(--scene-hill, rgba(55,48,163,0.18))" }));
    } else if (themeId === "halloween") {
      const moonGrad = addRadialGrad(defs, `${uid}_hw`, "50%", "50%", "50%", [
        ["0%", "#fef08a", "0.85"],
        ["75%", "#fde68a", "0.6"],
        ["100%", "#fde68a", "0"]
      ]);
      svg.appendChild(svgEl("circle", { cx: 344, cy: 42, r: 34, fill: moonGrad }));
      svg.appendChild(svgEl("circle", { cx: 344, cy: 42, r: 20, fill: "#fef3c7", opacity: "0.8" }));
      svg.appendChild(svgEl("path", { d: "M0,164 Q120,140 240,162 T420,154 L420,200 L0,200 Z", fill: "var(--scene-hill, rgba(154,52,18,0.18))" }));
      svg.appendChild(svgEl("path", { d: "M36,162 L36,142 L54,142 L54,162 M340,156 L340,136 L360,136 L360,156", fill: "none", stroke: "var(--scene-hill, rgba(154,52,18,0.28))", "stroke-width": "3" }));
    } else if (themeId === "lunar_new_year") {
      // Courtyard traditional eave arch & plum blossoms silhouette
      svg.appendChild(svgEl("path", { d: "M18,176 L24,52 Q210,16 396,52 L402,176", fill: "none", stroke: "var(--scene-hill, rgba(185,28,28,0.22))", "stroke-width": "6" }));
      svg.appendChild(svgEl("path", { d: "M10,56 Q210,10 410,56", fill: "none", stroke: "#d97706", "stroke-width": "2.4", opacity: "0.42" }));
      [[66, 48], [98, 36], [122, 54], [302, 50], [326, 38], [356, 54]].forEach(([x, y]) => {
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 4.5, fill: "#f43f5e", opacity: "0.55" }));
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 1.5, fill: "#fde047", opacity: "0.7" }));
      });
      svg.appendChild(svgEl("rect", { x: 0, y: 170, width: 420, height: 30, fill: "var(--scene-hill, rgba(185,28,28,0.14))" }));
      if (ctx && ctx.lunarYear) {
        drawZodiacEmblem(svg, 210, 26, 13, ctx.lunarYear, { bgFill: "#991b1b", rimStroke: "#fde047" });
      }
    } else if (themeId === "lantern_festival") {
      [[54, 42], [128, 28], [292, 34], [368, 48]].forEach(([x, y]) => {
        svg.appendChild(svgEl("line", { x1: x, y1: 0, x2: x, y2: y - 8, stroke: "#d97706", "stroke-width": "1.2", opacity: "0.45" }));
        svg.appendChild(svgEl("rect", { x: x - 7, y: y - 8, width: 14, height: 17, rx: 4, fill: "#f59e0b", opacity: "0.38" }));
      });
      svg.appendChild(svgEl("path", { d: "M0,172 Q210,150 420,172 L420,200 L0,200 Z", fill: "var(--scene-hill, rgba(146,64,14,0.16))" }));
    } else if (themeId === "dragon_boat") {
      svg.appendChild(svgEl("path", { d: "M0,148 Q70,136 140,148 T280,148 T420,148 L420,200 L0,200 Z", fill: "var(--scene-hill, rgba(15,118,110,0.14))" }));
      svg.appendChild(svgEl("path", { d: "M0,160 Q52,150 105,160 T210,160 T315,160 T420,160 L420,200 L0,200 Z", fill: "var(--scene-hill, rgba(15,118,110,0.18))" }));
      svg.appendChild(svgEl("path", { d: "M0,174 Q52,166 105,174 T210,174 T315,174 T420,174 L420,200 L0,200 Z", fill: "var(--scene-hill-front, rgba(45,212,191,0.22))" }));
    } else if (themeId === "mid_autumn") {
      [[42, 34], [116, 20], [186, 40], [250, 22], [320, 32], [386, 24]].forEach(([x, y]) => {
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r: 1.8, fill: "#fde047", opacity: "0.75" }));
      });
      // Soft distant golden moon & clouds
      svg.appendChild(svgEl("circle", { cx: 356, cy: 38, r: 18, fill: "#fde68a", opacity: "0.32" }));
      svg.appendChild(svgEl("path", { d: "M12,148 Q64,140 112,150 T214,148", fill: "none", stroke: "#fde68a", "stroke-width": "2.2", opacity: "0.28" }));
      svg.appendChild(svgEl("path", { d: "M0,166 Q160,144 310,164 T420,158 L420,200 L0,200 Z", fill: "var(--scene-hill, rgba(30,58,138,0.18))" }));
    }
    return svg;
  }

  /* ========================
   * Shared Curated Cultural Data
   * ======================== */
  const RED_ENVELOPE_BLESSINGS = [
    { "zh-Hant": "恭喜發財・新春大吉！", en: "Wishing you prosperity & good fortune!" },
    { "zh-Hant": "歲歲平安・萬事如意！", en: "Peace, joy & smooth success all year!" },
    { "zh-Hant": "龍馬精神・技術精進！", en: "Boundless energy & great milestones ahead!" },
    { "zh-Hant": "迎春納福・鴻圖大展！", en: "May spring bring blessings and success!" }
  ];

  const CAISHEN_BLESSINGS = [
    { "zh-Hant": "恭喜發財・萬事勝意！", en: "Prosperity & joyous blessings ahead!" },
    { "zh-Hant": "財源廣進・平安順心！", en: "Abundant good fortune & peaceful days!" },
    { "zh-Hant": "招財進寶・好運相隨！", en: "Auspicious blessings & joyful momentum!" },
    { "zh-Hant": "吉祥如意・福氣滿滿！", en: "Good luck & cheerful tidings for the year!" }
  ];

  const LANTERN_RIDDLES = [
    {
      q: { "zh-Hant": "白白胖胖圓滾滾，元宵鍋裡滾一滾（猜一食品）", en: "Round, white, and cheerful in a warm sweet bowl (Guess the Lantern food)" },
      a: { "zh-Hant": "湯圓", en: "Tangyuan (Sweet Rice Dumplings)" }
    },
    {
      q: { "zh-Hant": "遠看像座塔，近看紅通通，裡面藏燭火（猜一節慶物品）", en: "Glowing warm in red and gold lighting up the night (Guess the item)" },
      a: { "zh-Hant": "花燈 / 燈籠", en: "Festival Lantern" }
    },
    {
      q: { "zh-Hant": "小時穿綠袍，老來換紅衣，寫滿吉祥話貼門邊（猜一物）", en: "Pairs of auspicious wishes hung beside doorways for Lunar New Year" },
      a: { "zh-Hant": "春聯", en: "Spring Couplets" }
    }
  ];

  function collectSubmodules() {
    const out = {
      actorsByTheme: {},
      ambientPasses: {},
      zodiacBuilders: {},
      constants: {}
    };
    const list = [];
    if (Array.isArray(globalScope.SEASONAL_ART_SUBMODULES)) {
      globalScope.SEASONAL_ART_SUBMODULES.forEach((m) => list.push(m));
    }
    if (typeof require === "function") {
      ["./seasonal-art-winter.js", "./seasonal-art-lunar.js", "./seasonal-art-summer.js"].forEach((rel) => {
        try {
          const mod = require(rel);
          if (mod && !list.includes(mod)) list.push(mod);
        } catch (_) {}
      });
    }
    list.forEach((mod) => {
      if (mod && typeof mod.buildContent === "function") {
        const res = mod.buildContent(Helpers);
        if (res && res.actorsByTheme) {
          Object.assign(out.actorsByTheme, res.actorsByTheme);
        }
        if (res && res.ambientPasses) {
          Object.assign(out.ambientPasses, res.ambientPasses);
        }
        if (res && res.zodiacBuilders) {
          Object.assign(out.zodiacBuilders, res.zodiacBuilders);
        }
        if (res && res.constants) {
          Object.assign(out.constants, res.constants);
        }
      }
    });
    return out;
  }

  const Helpers = {
    svgEl,
    actorSvgRoot,
    nextUid,
    addLinearGrad,
    addRadialGrad,
    appendGroundShadow,
    ZODIAC_LIST_12,
    getZodiacForYear,
    drawZodiacEmblem,
    drawStylizedHead,
    RED_ENVELOPE_BLESSINGS,
    CAISHEN_BLESSINGS,
    LANTERN_RIDDLES
  };

  const collected = collectSubmodules();

  function buildAmbientPassSvg(passType, density, extra) {
    const builder = collected.ambientPasses[passType];
    if (typeof builder === "function") {
      return builder(Helpers, density, extra);
    }
    return svgEl("svg", { viewBox: "0 0 100 40", "aria-hidden": "true" });
  }

  function buildZodiacSvg(zodiacId, ctx) {
    const builder = collected.zodiacBuilders[zodiacId];
    if (typeof builder === "function") {
      return builder(ctx || {});
    }
    return actorSvgRoot("0 0 180 156");
  }

  const SeasonalArt = {
    svgEl,
    nextUid,
    ZODIAC_LIST_12,
    getZodiacForYear,
    drawZodiacEmblem,
    buildBackdrop,
    buildAmbientPassSvg,
    buildZodiacSvg,
    TAIPEI101_VIEWBOX: collected.constants.TAIPEI101_VIEWBOX,
    TAIPEI101_LAUNCH_ANCHORS: collected.constants.TAIPEI101_LAUNCH_ANCHORS || [],
    RED_ENVELOPE_BLESSINGS,
    CAISHEN_BLESSINGS,
    LANTERN_RIDDLES,
    SEASONAL_THEMES_CONTENT: collected.actorsByTheme
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = SeasonalArt;
  }
  if (globalScope) {
    globalScope.SEASONAL_ART = SeasonalArt;
    globalScope.SEASONAL_ART_HELPERS = Helpers;
  }
})(typeof window !== "undefined" ? window : globalThis);

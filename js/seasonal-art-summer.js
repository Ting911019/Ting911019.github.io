(function (globalScope) {
  "use strict";

  function buildContent(H) {
    const {
      svgEl,
      actorSvgRoot,
      nextUid,
      addLinearGrad,
      addRadialGrad,
      appendGroundShadow,
      drawStylizedHead
    } = H;

    /* ============================================================
     * Shared Crewed Dragon Boat Builder (Card Actor & Top Flyover)
     * Faces RIGHT (+X). Includes Dragon Head, Hull, Tail,
     * Front Drummer + Drum, 4 Articulated Rowers & Synchronized Oars!
     * ============================================================ */
    function appendCrewedDragonBoat(svg, defs, uid, opts) {
      const o = opts || {};
      const isPass = Boolean(o.isPass);
      const boatWrap = svgEl("g", { class: o.boatCls || "part-boat-hull" });

      const hullGrad = addLinearGrad(defs, `${uid}_hull`, "0%", "0%", "100%", "0%", [
        ["0%", "#b91c1c"],
        ["50%", "#0f766e"],
        ["100%", "#dc2626"]
      ]);
      const goldGrad = addLinearGrad(defs, `${uid}_gold`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["100%", "#d97706"]
      ]);

      // Rower stations (facing RIGHT toward bow/drummer)
      const crewXs = isPass ? [66, 98, 130, 162] : [48, 72, 96];
      const baseY = isPass ? 56 : 94;
      const sc = isPass ? 0.92 : 1.0;

      // Far-side oar tips subtly behind hull for depth
      crewXs.forEach((rx, idx) => {
        svg.appendChild(svgEl("line", {
          x1: rx + 2,
          y1: baseY - 2 * sc,
          x2: rx - 10,
          y2: baseY + 18 * sc,
          stroke: "#92400e",
          "stroke-width": String(2 * sc),
          opacity: "0.45"
        }));
      });

      // Boat Crew (seated torsos + headbands + arms gripping oars)
      const crewG = svgEl("g", { class: o.crewCls || "part-boat-crew" });
      crewXs.forEach((rx, idx) => {
        const rower = svgEl("g", { class: `part-db-rower rower-${idx}` });
        // Back & chest jersey
        rower.appendChild(svgEl("path", {
          d: `M${rx - 6 * sc},${baseY + 2 * sc} L${rx - 3 * sc},${baseY - 13 * sc} Q${rx + 2 * sc},${baseY - 15 * sc} ${rx + 7 * sc},${baseY - 11 * sc} L${rx + 6 * sc},${baseY + 2 * sc} Z`,
          fill: idx % 2 === 0 ? "#0284c7" : "#f59e0b",
          stroke: "#0f172a",
          "stroke-width": "1.1"
        }));
        // Head + white/red sporty headband facing right
        rower.appendChild(svgEl("circle", { cx: rx + 2 * sc, cy: baseY - 18 * sc, r: 5 * sc, fill: "#fed7aa", stroke: "#7c2d12", "stroke-width": "1" }));
        rower.appendChild(svgEl("rect", { x: rx - 3.2 * sc, y: baseY - 21 * sc, width: 10 * sc, height: 2.6 * sc, rx: 1, fill: "#dc2626" }));
        crewG.appendChild(rower);
      });

      // Bow Drummer (seated right behind Dragon Neck facing crew)
      const drumX = isPass ? 196 : 122;
      const drummerG = svgEl("g", { class: "part-boat-drummer" });
      drummerG.appendChild(svgEl("path", {
        d: `M${drumX - 6 * sc},${baseY + 2 * sc} L${drumX - 5 * sc},${baseY - 15 * sc} L${drumX + 6 * sc},${baseY - 15 * sc} L${drumX + 7 * sc},${baseY + 2 * sc} Z`,
        fill: "#dc2626",
        stroke: "#fde047",
        "stroke-width": "1.2"
      }));
      drummerG.appendChild(svgEl("circle", { cx: drumX, cy: baseY - 20 * sc, r: 5.5 * sc, fill: "#fed7aa", stroke: "#7c2d12", "stroke-width": "1" }));
      drummerG.appendChild(svgEl("rect", { x: drumX - 5.5 * sc, y: baseY - 23 * sc, width: 11 * sc, height: 2.8 * sc, rx: 1, fill: "#facc15" }));
      // Traditional Red War Drum in front of Drummer
      drummerG.appendChild(svgEl("ellipse", { cx: drumX - 13 * sc, cy: baseY - 7 * sc, rx: 7 * sc, ry: 8 * sc, fill: "#b91c1c", stroke: "#facc15", "stroke-width": "1.6" }));
      drummerG.appendChild(svgEl("ellipse", { cx: drumX - 13 * sc, cy: baseY - 12 * sc, rx: 6 * sc, ry: 2.5 * sc, fill: "#fef3c7" }));
      // Animated drumstick hitting top skin
      const stickG = svgEl("g", { class: o.stickCls || "part-drumstick" });
      stickG.appendChild(svgEl("line", { x1: drumX - 2 * sc, y1: baseY - 11 * sc, x2: drumX - 13 * sc, y2: baseY - 14 * sc, stroke: "#78350f", "stroke-width": "2.2", "stroke-linecap": "round" }));
      stickG.appendChild(svgEl("circle", { cx: drumX - 13 * sc, cy: baseY - 14 * sc, r: 2.2 * sc, fill: "#fef08a" }));
      drummerG.appendChild(stickG);
      crewG.appendChild(drummerG);

      boatWrap.appendChild(crewG);

      // Ornate Carved Dragon Tail (LEFT) + Slender Scaly Hull + True Ceremonial Dragon Head (RIGHT)
      const tailX = isPass ? 26 : 18;
      const headX = isPass ? 218 : 138;
      // Sweeping scaly upward dragon tail fin + ribbon pennant
      boatWrap.appendChild(svgEl("path", {
        d: `M${tailX + 10 * sc},${baseY + 4 * sc} Q${tailX - 12 * sc},${baseY - 12 * sc} ${tailX - 8 * sc},${baseY - 28 * sc} Q${tailX + 2 * sc},${baseY - 20 * sc} ${tailX + 15 * sc},${baseY + 2 * sc} Z`,
        fill: "#0f766e",
        stroke: goldGrad,
        "stroke-width": "1.8"
      }));
      boatWrap.appendChild(svgEl("path", {
        d: `M${tailX - 8 * sc},${baseY - 28 * sc} L${tailX - 16 * sc},${baseY - 22 * sc} L${tailX - 6 * sc},${baseY - 19 * sc}`,
        fill: "#dc2626",
        stroke: "#fde047",
        "stroke-width": "1"
      }));
      // Boat Hull + Raised Bow Dragon Neck Collar
      boatWrap.appendChild(svgEl("path", {
        d: `M${tailX + 8 * sc},${baseY} L${headX - 2 * sc},${baseY} L${headX - 12 * sc},${baseY + 16 * sc} L${tailX + 16 * sc},${baseY + 16 * sc} Z`,
        fill: hullGrad,
        stroke: goldGrad,
        "stroke-width": "2"
      }));
      boatWrap.appendChild(svgEl("line", {
        x1: tailX + 14 * sc,
        y1: baseY + 7 * sc,
        x2: headX - 10 * sc,
        y2: baseY + 7 * sc,
        stroke: "#fde047",
        "stroke-width": "1.6",
        "stroke-dasharray": "7,5"
      }));

      // Unmistakable Sculpted Eastern Dragon Head Prow (Raised Neck, Crown, Antler Horns, Flared Snout, Fangs & Whiskers!)
      const dHeadG = svgEl("g", { class: "part-dragon-prow" });
      // Upright curved emerald dragon neck rising cleanly from bow
      dHeadG.appendChild(svgEl("path", {
        d: `M${headX - 10 * sc},${baseY + 10 * sc} Q${headX - 4 * sc},${baseY - 10 * sc} ${headX + 5 * sc},${baseY - 16 * sc} L${headX + 12 * sc},${baseY - 4 * sc} Q${headX + 4 * sc},${baseY + 8 * sc} ${headX - 6 * sc},${baseY + 13 * sc} Z`,
        fill: "#15803d",
        stroke: goldGrad,
        "stroke-width": "1.7"
      }));
      // Jagged dorsal crimson/gold neck mane fins
      dHeadG.appendChild(svgEl("polygon", {
        points: `${headX - 2 * sc},${baseY - 9 * sc} ${headX - 9 * sc},${baseY - 17 * sc} ${headX},${baseY - 15 * sc} ${headX - 5 * sc},${baseY - 23 * sc} ${headX + 4 * sc},${baseY - 18 * sc}`,
        fill: "#dc2626",
        stroke: "#fde047",
        "stroke-width": "1.1"
      }));
      // Upper sculpted Dragon Skull + Upturned Ruyi Snout Nose Bump
      dHeadG.appendChild(svgEl("path", {
        d: `M${headX + 1 * sc},${baseY - 17 * sc} Q${headX + 14 * sc},${baseY - 22 * sc} ${headX + 24 * sc},${baseY - 15 * sc} Q${headX + 33 * sc},${baseY - 19 * sc} ${headX + 34 * sc},${baseY - 9 * sc} L${headX + 14 * sc},${baseY - 7 * sc} Z`,
        fill: "#16a34a",
        stroke: goldGrad,
        "stroke-width": "1.7"
      }));
      // Upturned flared red/gold Dragon Snout Nostrils
      dHeadG.appendChild(svgEl("ellipse", { cx: headX + 30 * sc, cy: baseY - 14 * sc, rx: 4.5 * sc, ry: 4 * sc, fill: "#dc2626", stroke: "#fde047", "stroke-width": "1.2" }));
      // Branched Sweeping Golden Dragon Horns (雙叉龍角!)
      dHeadG.appendChild(svgEl("path", {
        d: `M${headX + 10 * sc},${baseY - 18 * sc} Q${headX + 2 * sc},${baseY - 31 * sc} ${headX - 7 * sc},${baseY - 32 * sc} M${headX + 3 * sc},${baseY - 27 * sc} L${headX + 8 * sc},${baseY - 33 * sc}`,
        fill: "none",
        stroke: "#facc15",
        "stroke-width": String(2.6 * sc),
        "stroke-linecap": "round"
      }));
      // Roaring Open Lower Dragon Jaw + Crimson Flame Tongue + Sharp White Fangs!
      dHeadG.appendChild(svgEl("path", {
        d: `M${headX + 9 * sc},${baseY - 6 * sc} Q${headX + 23 * sc},${baseY + 6 * sc} ${headX + 32 * sc},${baseY - 2 * sc} L${headX + 17 * sc},${baseY - 5 * sc} Z`,
        fill: "#b91c1c",
        stroke: "#fde047",
        "stroke-width": "1.4"
      }));
      dHeadG.appendChild(svgEl("polygon", { points: `${headX + 21 * sc},${baseY - 7 * sc} ${headX + 23 * sc},${baseY - 3 * sc} ${headX + 25 * sc},${baseY - 7 * sc}`, fill: "#ffffff" }));
      dHeadG.appendChild(svgEl("polygon", { points: `${headX + 27 * sc},${baseY - 7 * sc} ${headX + 29 * sc},${baseY - 3 * sc} ${headX + 31 * sc},${baseY - 7 * sc}`, fill: "#ffffff" }));
      dHeadG.appendChild(svgEl("polygon", { points: `${headX + 24 * sc},${baseY - 1 * sc} ${headX + 26 * sc},${baseY - 5 * sc} ${headX + 28 * sc},${baseY - 1 * sc}`, fill: "#ffffff" }));
      // Gleaming Fierce Dragon Eye & Golden Brow Ridge
      dHeadG.appendChild(svgEl("path", { d: `M${headX + 12 * sc},${baseY - 16 * sc} Q${headX + 17 * sc},${baseY - 19 * sc} ${headX + 22 * sc},${baseY - 15 * sc}`, fill: "none", stroke: "#fde047", "stroke-width": "1.8", "stroke-linecap": "round" }));
      dHeadG.appendChild(svgEl("circle", { cx: headX + 17 * sc, cy: baseY - 12 * sc, r: 2.8 * sc, fill: "#fef08a", stroke: "#991b1b", "stroke-width": "0.9" }));
      dHeadG.appendChild(svgEl("circle", { cx: headX + 17.8 * sc, cy: baseY - 12 * sc, r: 1.3 * sc, fill: "#0f172a" }));
      // Flowing Golden Dragon Whiskers (長龍鬚!)
      dHeadG.appendChild(svgEl("path", {
        d: `M${headX + 31 * sc},${baseY - 11 * sc} Q${headX + 40 * sc},${baseY - 16 * sc} ${headX + 43 * sc},${baseY - 8 * sc} M${headX + 29 * sc},${baseY - 9 * sc} Q${headX + 37 * sc},${baseY - 2 * sc} ${headX + 39 * sc},${baseY + 5 * sc}`,
        fill: "none",
        stroke: "#fde047",
        "stroke-width": String(1.5 * sc),
        "stroke-linecap": "round"
      }));
      boatWrap.appendChild(dHeadG);

      // Near-side Forearms & Synchronized Slanted Paddles gripping oars!
      crewXs.forEach((rx) => {
        const oarG = svgEl("g", { class: o.oarCls || "part-boat-oar" });
        // Rower arm reaching out onto paddle shaft
        oarG.appendChild(svgEl("path", {
          d: `M${rx + 2 * sc},${baseY - 9 * sc} L${rx + 9 * sc},${baseY - 1 * sc}`,
          stroke: "#fed7aa",
          "stroke-width": String(2.6 * sc),
          "stroke-linecap": "round"
        }));
        oarG.appendChild(svgEl("line", {
          x1: rx + 11 * sc,
          y1: baseY - 8 * sc,
          x2: rx - 7 * sc,
          y2: baseY + 23 * sc,
          stroke: "#92400e",
          "stroke-width": String(2.6 * sc),
          "stroke-linecap": "round"
        }));
        oarG.appendChild(svgEl("polygon", {
          points: `${rx - 4 * sc},${baseY + 18 * sc} ${rx - 10 * sc},${baseY + 16 * sc} ${rx - 12 * sc},${baseY + 26 * sc} ${rx - 5 * sc},${baseY + 27 * sc}`,
          fill: "#f59e0b",
          stroke: "#78350f",
          "stroke-width": "1.1"
        }));
        boatWrap.appendChild(oarG);
      });

      svg.appendChild(boatWrap);
      return boatWrap;
    }

    function buildDragonBoatActor() {
      const uid = nextUid("db_boat");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);

      appendCrewedDragonBoat(svg, defs, uid, {
        isPass: false,
        boatCls: "part-boat-hull",
        oarCls: "part-boat-oar",
        stickCls: "part-drumstick"
      });

      // Frothy azure river wave bands + white splash spray along oar dips
      const waveG = svgEl("g", { class: "part-water-waves" });
      waveG.appendChild(svgEl("path", {
        d: "M4,116 Q32,107 60,116 T116,116 T176,116 L176,152 L4,152 Z",
        fill: "#0ea5e9",
        opacity: "0.38"
      }));
      waveG.appendChild(svgEl("path", {
        d: "M10,124 Q38,116 66,124 T122,124 T172,124",
        fill: "none",
        stroke: "#bae6fd",
        "stroke-width": "2.6",
        "stroke-linecap": "round"
      }));
      svg.appendChild(waveG);
      return svg;
    }

    function buildZongziActor() {
      const uid = nextUid("db_zong");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 144, 48, 8);

      const leafGrad = addLinearGrad(defs, `${uid}_leaf`, "0%", "0%", "100%", "100%", [
        ["0%", "#22c55e"],
        ["100%", "#14532d"]
      ]);

      const riceG = svgEl("g", { class: "part-zongzi-rice" });
      riceG.appendChild(svgEl("polygon", {
        points: "90,36 124,104 56,104",
        fill: "#fefce8",
        stroke: "#e2e8f0",
        "stroke-width": "1.6"
      }));
      riceG.appendChild(svgEl("circle", { cx: 90, cy: 76, r: 9.5, fill: "#f59e0b" }));
      svg.appendChild(riceG);

      const wrapL = svgEl("g", { class: "part-zongzi-leaf-l" });
      wrapL.appendChild(svgEl("path", {
        d: "M90,34 Q54,66 44,122 L90,118 Z",
        fill: leafGrad,
        stroke: "#052e16",
        "stroke-width": "1.8"
      }));
      svg.appendChild(wrapL);

      const wrapR = svgEl("g", { class: "part-zongzi-leaf-r" });
      wrapR.appendChild(svgEl("path", {
        d: "M90,34 Q126,66 136,122 L90,118 Z",
        fill: "#15803d",
        stroke: "#052e16",
        "stroke-width": "1.8"
      }));
      svg.appendChild(wrapR);

      svg.appendChild(svgEl("path", { d: "M64,86 Q90,94 116,86", fill: "none", stroke: "#fef08a", "stroke-width": "3.2", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("path", { d: "M90,89 L80,99 M90,89 L100,99", fill: "none", stroke: "#dc2626", "stroke-width": "2.2", "stroke-linecap": "round" }));
      return svg;
    }

    function buildSachetActor() {
      const uid = nextUid("db_sach");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 144, 34, 6);

      const bagGrad = addLinearGrad(defs, `${uid}_bag`, "0%", "0%", "100%", "100%", [
        ["0%", "#ec4899"],
        ["50%", "#dc2626"],
        ["100%", "#991b1b"]
      ]);

      const sacG = svgEl("g", { class: "part-sachet-swing" });
      sacG.appendChild(svgEl("line", { x1: 90, y1: 12, x2: 90, y2: 36, stroke: "#f59e0b", "stroke-width": "2.4" }));
      sacG.appendChild(svgEl("circle", { cx: 90, cy: 36, r: 5.5, fill: "#10b981", stroke: "#fde047", "stroke-width": "1.4" }));
      sacG.appendChild(svgEl("path", {
        d: "M56,48 Q90,42 124,48 L128,94 Q90,124 52,94 Z",
        fill: bagGrad,
        stroke: "#fde047",
        "stroke-width": "2.2"
      }));
      sacG.appendChild(svgEl("polygon", { points: "90,60 108,78 90,96 72,78", fill: "none", stroke: "#fef08a", "stroke-width": "1.6" }));
      sacG.appendChild(svgEl("text", { x: 90, y: 83, "text-anchor": "middle", fill: "#fef08a", "font-size": "13", "font-weight": "bold" }, "安"));
      [-8, -3, 2, 7].forEach((dx) => {
        sacG.appendChild(svgEl("line", { x1: 90 + dx * 0.4, y1: 109, x2: 90 + dx, y2: 138, stroke: "#0d9488", "stroke-width": "2.4", "stroke-linecap": "round" }));
      });
      svg.appendChild(sacG);
      return svg;
    }

    function buildMugwortCalamusActor() {
      const uid = nextUid("db_mug");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 144, 42, 7);

      const leafGrad = addLinearGrad(defs, `${uid}_mg`, "0%", "0%", "100%", "100%", [
        ["0%", "#4ade80"],
        ["100%", "#166534"]
      ]);

      const bundleG = svgEl("g", { class: "part-mugwort-sway" });
      [-26, -8, 10, 26].forEach((ang, idx) => {
        bundleG.appendChild(svgEl("path", {
          d: `M90,118 Q${90 + ang * 1.1},62 ${90 + ang * 0.7},${24 + idx * 4} Q${90 + ang * 1.4},68 90,118 Z`,
          fill: idx % 2 === 0 ? "#16a34a" : "#0f766e",
          stroke: "#052e16",
          "stroke-width": "1.4"
        }));
      });
      bundleG.appendChild(svgEl("path", {
        d: "M72,96 C54,84 54,66 72,72 C58,56 64,40 84,52 C80,34 100,34 96,52 C116,40 122,56 108,72 C126,66 126,84 108,96 Q90,104 72,96 Z",
        fill: leafGrad,
        stroke: "#14532d",
        "stroke-width": "1.6"
      }));
      bundleG.appendChild(svgEl("path", {
        d: "M74,104 Q90,112 106,104 L106,114 Q90,122 74,114 Z",
        fill: "#dc2626",
        stroke: "#fde047",
        "stroke-width": "1.5"
      }));
      bundleG.appendChild(svgEl("line", { x1: 86, y1: 114, x2: 76, y2: 138, stroke: "#dc2626", "stroke-width": "3.2", "stroke-linecap": "round" }));
      bundleG.appendChild(svgEl("line", { x1: 94, y1: 114, x2: 104, y2: 138, stroke: "#dc2626", "stroke-width": "3.2", "stroke-linecap": "round" }));
      svg.appendChild(bundleG);
      return svg;
    }

    function buildRealgarCultureActor() {
      const uid = nextUid("db_real");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 92, 144, 54, 7);

      const jarGrad = addLinearGrad(defs, `${uid}_jar`, "0%", "0%", "100%", "100%", [
        ["0%", "#fb923c"],
        ["50%", "#ea580c"],
        ["100%", "#9a3412"]
      ]);
      const liquidGrad = addLinearGrad(defs, `${uid}_liq`, "0%", "0%", "0%", "100%", [
        ["0%", "#fde047"],
        ["50%", "#f59e0b"],
        ["100%", "#d97706"]
      ]);

      // 1. Ceramic Tasting Cup on Right (Rim strictly centered at cx=132, cy=118)
      const cupG = svgEl("g", { class: "part-realgar-cup" });
      cupG.appendChild(svgEl("path", {
        d: "M114,118 L150,118 L144,140 Q132,144 120,140 Z",
        fill: "#fef3c7",
        stroke: "#b91c1c",
        "stroke-width": "1.8"
      }));
      cupG.appendChild(svgEl("ellipse", { cx: 132, cy: 118, rx: 18, ry: 5, fill: "#fffbeb", stroke: "#b91c1c", "stroke-width": "1.4" }));
      // Inner amber liquid level rising smoothly inside cup rim as stream lands!
      cupG.appendChild(svgEl("ellipse", { cx: 132, cy: 119.5, rx: 14.5, ry: 3.6, fill: "#f59e0b", stroke: "#d97706", "stroke-width": "1", class: "part-realgar-fill" }));
      cupG.appendChild(svgEl("ellipse", { cx: 132, cy: 119, rx: 6, ry: 1.6, fill: "none", stroke: "#fef08a", "stroke-width": "1.2", class: "part-realgar-ripple" }));
      cupG.appendChild(svgEl("text", { x: 132, y: 135, "text-anchor": "middle", fill: "#991b1b", "font-size": "9", "font-weight": "bold" }, "端午"));
      svg.appendChild(cupG);

      // 2. Amber Pouring Liquid Stream Arc (Pinned from exact tilted spout mouth (120,52) -> cup center (132,118)!)
      const streamG = svgEl("g", { class: "part-realgar-stream" });
      streamG.appendChild(svgEl("path", {
        d: "M120,52 Q132,60 132,118",
        fill: "none",
        stroke: liquidGrad,
        "stroke-width": "4.6",
        "stroke-linecap": "round"
      }));
      streamG.appendChild(svgEl("path", {
        d: "M120,52 Q132,60 132,118",
        fill: "none",
        stroke: "#fef9c3",
        "stroke-width": "1.6",
        "stroke-linecap": "round",
        opacity: "0.85"
      }));
      svg.appendChild(streamG);

      // 3. Ceremonial Wine Ewer/Jug (Spout tip at exact (106,62); pivots on (106,62) + translates (+14,-10) -> pinned at (120,52)!)
      const jugG = svgEl("g", { class: "part-realgar-jug" });
      jugG.appendChild(svgEl("ellipse", { cx: 62, cy: 38, rx: 14, ry: 5, fill: "#b91c1c", stroke: "#fde047", "stroke-width": "1.4" }));
      jugG.appendChild(svgEl("path", { d: "M51,38 L73,38 L70,51 L54,51 Z", fill: "#b91c1c", stroke: "#fde047", "stroke-width": "1.4" }));
      jugG.appendChild(svgEl("path", {
        d: "M54,51 Q32,76 37,108 Q50,128 62,128 Q74,128 87,108 Q92,76 70,51 Z",
        fill: jarGrad,
        stroke: "#7c2d12",
        "stroke-width": "2"
      }));
      // Jug handle (left) + tapered spout terminating at exact mouth (106, 62)
      jugG.appendChild(svgEl("path", { d: "M40,76 Q22,76 24,92 Q26,103 39,99", fill: "none", stroke: "#9a3412", "stroke-width": "4.5", "stroke-linecap": "round" }));
      jugG.appendChild(svgEl("path", { d: "M82,81 L104,59 L108,64 L85,93 Z", fill: "#ea580c", stroke: "#7c2d12", "stroke-width": "1.5", "stroke-linejoin": "round" }));
      jugG.appendChild(svgEl("circle", { cx: 62, cy: 88, r: 14, fill: "#fef3c7", stroke: "#b91c1c", "stroke-width": "1.6" }));
      jugG.appendChild(svgEl("text", { x: 62, y: 92, "text-anchor": "middle", fill: "#991b1b", "font-size": "12", "font-weight": "bold" }, "安康"));
      svg.appendChild(jugG);
      return svg;
    }

    /* ============================================================
     * Rebuilt Actor 6 (Dragon Boat): Trio — Xu Xian, Bai Niangzi & Xiao Qing!
     * (許仙、白娘子與小青三人構圖)
     * West Lake bridge silhouette, proportional Song-era trio,
     * oiled-paper umbrella, Xiao Qing emerald gown & luminous White Serpent!
     * ============================================================ */
    function buildXuXianBaiNiangziActor() {
      const uid = nextUid("db_xb");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 92, 146, 62, 7);

      const mistGrad = addRadialGrad(defs, `${uid}_mist`, "50%", "50%", "50%", [
        ["0%", "#e0f2fe", "0.85"],
        ["100%", "#bae6fd", "0"]
      ]);
      const umbGrad = addLinearGrad(defs, `${uid}_umb`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef3c7"],
        ["60%", "#f59e0b"],
        ["100%", "#b45309"]
      ]);

      // West Lake stone bridge balustrade & misty lotus reflection
      svg.appendChild(svgEl("ellipse", { cx: 92, cy: 142, rx: 72, ry: 12, fill: mistGrad }));
      svg.appendChild(svgEl("path", { d: "M14,140 Q92,130 170,140", fill: "none", stroke: "#0d9488", "stroke-width": "2", opacity: "0.45" }));

      // Luminous White Serpent spirit aura swirling behind Bai Niangzi
      const serpentG = svgEl("g", { class: "part-serpent-aura" });
      serpentG.appendChild(svgEl("path", {
        d: "M108,132 Q128,116 116,96 Q104,78 122,58 Q132,48 122,42",
        fill: "none",
        stroke: "#ffffff",
        "stroke-width": "5.5",
        "stroke-linecap": "round",
        opacity: "0.9"
      }));
      serpentG.appendChild(svgEl("path", {
        d: "M108,132 Q128,116 116,96 Q104,78 122,58 Q132,48 122,42",
        fill: "none",
        stroke: "#7dd3fc",
        "stroke-width": "2",
        "stroke-linecap": "round"
      }));
      serpentG.appendChild(svgEl("ellipse", { cx: 120, cy: 42, rx: 5, ry: 3.6, fill: "#ffffff", stroke: "#38bdf8", "stroke-width": "1.3" }));
      svg.appendChild(serpentG);

      // Detailed Bamboo Oiled-Paper Umbrella (油紙傘) shielding Xu Xian & Bai Niangzi
      const umbG = svgEl("g", { class: "part-umbrella-tilt" });
      umbG.appendChild(svgEl("line", { x1: 68, y1: 12, x2: 68, y2: 92, stroke: "#92400e", "stroke-width": "2.6", "stroke-linecap": "round" }));
      umbG.appendChild(svgEl("path", {
        d: "M14,44 Q68,6 122,44 Q95,38 68,44 Q41,38 14,44 Z",
        fill: umbGrad,
        stroke: "#9a3412",
        "stroke-width": "1.6"
      }));
      [32, 50, 68, 86, 104].forEach((rx) => {
        umbG.appendChild(svgEl("line", { x1: 68, y1: 18, x2: rx, y2: 42, stroke: "#78350f", "stroke-width": "1.1", opacity: "0.65" }));
      });
      umbG.appendChild(svgEl("circle", { cx: 68, cy: 14, r: 3, fill: "#b91c1c" }));
      svg.appendChild(umbG);

      // 1. Xu Xian (Left, cx=42): Scholar Song cross-collar robe gripping umbrella
      const xuxianG = svgEl("g", { class: "part-couple-body" });
      xuxianG.appendChild(svgEl("path", { d: "M31,80 L53,80 L57,138 L27,138 Z", fill: "#0284c7", stroke: "#075985", "stroke-width": "1.5" }));
      xuxianG.appendChild(svgEl("path", { d: "M35,80 L42,92 L49,80", fill: "none", stroke: "#f8fafc", "stroke-width": "2.2" }));
      xuxianG.appendChild(svgEl("rect", { x: 30, y: 101, width: 24, height: 4, fill: "#0f766e" }));
      xuxianG.appendChild(svgEl("path", { d: "M51,83 Q60,86 68,89", fill: "none", stroke: "#0369a1", "stroke-width": "4.6", "stroke-linecap": "round" }));
      xuxianG.appendChild(svgEl("circle", { cx: 68, cy: 89, r: 3.2, fill: "#fed7aa" }));
      drawStylizedHead(xuxianG, { cx: 42, cy: 66, rx: 9.2, ry: 10, skin: "#fed7aa", stroke: "#7c2d12", withNeck: true });
      xuxianG.appendChild(svgEl("path", { d: "M32,60 Q42,48 52,60 Z", fill: "#1e293b" }));
      xuxianG.appendChild(svgEl("rect", { x: 35, y: 51, width: 14, height: 5.5, rx: 2, fill: "#334155" }));
      svg.appendChild(xuxianG);

      // 2. Bai Niangzi (Center, cx=90): Celadon-White wide-sleeved Hanfu gown
      const baiG = svgEl("g", { class: "part-couple-bai" });
      baiG.appendChild(svgEl("path", { d: "M78,86 Q69,108 73,132 M102,86 Q112,108 108,134", fill: "none", stroke: "#5eead4", "stroke-width": "2.6", "stroke-linecap": "round" }));
      baiG.appendChild(svgEl("path", { d: "M77,97 L103,97 L109,140 Q90,144 71,140 Z", fill: "#f8fafc", stroke: "#cbd5e1", "stroke-width": "1.4" }));
      baiG.appendChild(svgEl("path", { d: "M79,80 L101,80 L103,98 L77,98 Z", fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": "1.3" }));
      baiG.appendChild(svgEl("rect", { x: 77, y: 95, width: 26, height: 3.8, rx: 1.5, fill: "#14b8a6" }));
      baiG.appendChild(svgEl("path", { d: "M79,84 Q72,88 68,90", fill: "none", stroke: "#bae6fd", "stroke-width": "4.5", "stroke-linecap": "round" }));
      baiG.appendChild(svgEl("circle", { cx: 68, cy: 90, r: 3, fill: "#fed7aa" }));
      drawStylizedHead(baiG, { cx: 90, cy: 66, rx: 9, ry: 9.8, skin: "#ffe4c4", stroke: "#7c2d12", withNeck: true });
      baiG.appendChild(svgEl("path", { d: "M80,61 Q90,49 100,61 Q99,68 96,65 Q90,57 84,65 Q81,68 80,61 Z", fill: "#1e293b" }));
      baiG.appendChild(svgEl("ellipse", { cx: 84.5, cy: 52, rx: 4.5, ry: 3.6, fill: "#1e293b" }));
      baiG.appendChild(svgEl("ellipse", { cx: 95.5, cy: 52, rx: 4.5, ry: 3.6, fill: "#1e293b" }));
      baiG.appendChild(svgEl("circle", { cx: 90, cy: 54, r: 2.2, fill: "#e0f2fe", stroke: "#38bdf8", "stroke-width": "0.9" }));
      svg.appendChild(baiG);

      // 3. Xiao Qing (Right, cx=138): Spirited companion in Emerald/Jade Song Hanfu + Twin Buns + Willow Sprig
      const xiaoqingG = svgEl("g", { class: "part-couple-xiaoqing" });
      xiaoqingG.appendChild(svgEl("path", { d: "M126,99 L150,99 L156,139 Q138,143 120,139 Z", fill: "#10b981", stroke: "#047857", "stroke-width": "1.3" }));
      xiaoqingG.appendChild(svgEl("path", { d: "M127,82 L149,82 L150,100 L126,100 Z", fill: "#6ee7b7", stroke: "#059669", "stroke-width": "1.2" }));
      xiaoqingG.appendChild(svgEl("rect", { x: 126, y: 97, width: 24, height: 3.6, rx: 1.5, fill: "#facc15" }));
      xiaoqingG.appendChild(svgEl("path", { d: "M128,86 Q116,92 108,88", fill: "none", stroke: "#34d399", "stroke-width": "4.2", "stroke-linecap": "round" }));
      // Spirited arm raising green calamus/willow spray in greeting
      xiaoqingG.appendChild(svgEl("path", { d: "M149,85 Q158,76 161,68", fill: "none", stroke: "#34d399", "stroke-width": "4.2", "stroke-linecap": "round" }));
      xiaoqingG.appendChild(svgEl("path", { d: "M161,68 L167,54 M163,62 L171,59", stroke: "#15803d", "stroke-width": "2", "stroke-linecap": "round" }));
      drawStylizedHead(xiaoqingG, { cx: 138, cy: 68, rx: 8.6, ry: 9.4, skin: "#fed7aa", stroke: "#7c2d12", withNeck: true, happyEyes: true });
      xiaoqingG.appendChild(svgEl("path", { d: "M129,63 Q138,52 147,63 Z", fill: "#1e293b" }));
      xiaoqingG.appendChild(svgEl("circle", { cx: 129, cy: 56, r: 4.5, fill: "#1e293b" }));
      xiaoqingG.appendChild(svgEl("circle", { cx: 147, cy: 56, r: 4.5, fill: "#1e293b" }));
      xiaoqingG.appendChild(svgEl("circle", { cx: 129, cy: 56, r: 1.8, fill: "#34d399" }));
      xiaoqingG.appendChild(svgEl("circle", { cx: 147, cy: 56, r: 1.8, fill: "#34d399" }));
      svg.appendChild(xiaoqingG);

      return svg;
    }

    function buildDragonBoatPassSvg() {
      const uid = nextUid("pass_db");
      const svg = svgEl("svg", { viewBox: "0 0 264 78", class: "seasonal-sleigh-svg", "aria-hidden": "true" });
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendCrewedDragonBoat(svg, defs, uid, {
        isPass: true,
        boatCls: "part-pass-boat",
        oarCls: "part-pass-oar",
        stickCls: "part-pass-drumstick"
      });
      svg.appendChild(svgEl("path", {
        d: "M14,68 Q48,62 82,68 T150,68 T220,68 T254,68",
        fill: "none",
        stroke: "#38bdf8",
        "stroke-width": "2.4",
        "stroke-linecap": "round"
      }));
      return svg;
    }

    /* ============================================================
     * MID-AUTUMN REBUILDS
     * ============================================================
     * E1: Jade Rabbit Pounding Mortar (玉兔搗藥 - Vertical Plunge INSIDE Bowl!)
     * Stone Mortar centered cleanly at x=56, herbal cavity y=96..106.
     * Both forelegs + vertical wooden pestle plunge straight down into
     * mortar cavity (x=56, y=102) — zero sideways rim-knocking bug!
     * ============================================================ */
    function buildJadeRabbitActor() {
      const uid = nextUid("ma_rab");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 146, 54, 7);

      const furGrad = addLinearGrad(defs, `${uid}_fur`, "0%", "0%", "0%", "100%", [
        ["0%", "#ffffff"],
        ["100%", "#e2e8f0"]
      ]);
      const stoneGrad = addLinearGrad(defs, `${uid}_stone`, "0%", "0%", "100%", "100%", [
        ["0%", "#94a3b8"],
        ["100%", "#475569"]
      ]);

      // Deep Stone Herbal Mortar on LEFT (cx=56, base y=140, bowl rim y=95)
      const mortarG = svgEl("g", { class: "part-mortar-base" });
      mortarG.appendChild(svgEl("path", {
        d: "M34,96 L78,96 L72,138 Q56,144 40,138 Z",
        fill: stoneGrad,
        stroke: "#334155",
        "stroke-width": "1.8"
      }));
      // Recessed hollow + luminous green jade herbal mash inside bowl center (cx=56, y=96)
      mortarG.appendChild(svgEl("ellipse", { cx: 56, cy: 96, rx: 22, ry: 7.5, fill: "#cbd5e1", stroke: "#475569", "stroke-width": "1.6" }));
      mortarG.appendChild(svgEl("ellipse", { cx: 56, cy: 97.5, rx: 14.5, ry: 4.5, fill: "#4ade80", stroke: "#16a34a", "stroke-width": "1" }));
      svg.appendChild(mortarG);

      // Jointed Forelegs + Upright Wooden Pestle centered over x=56 (plunges vertically!)
      const poundG = svgEl("g", { class: "part-rabbit-pound" });
      // Vertical wooden pestle whose wide pounding bulb rests inside x=56, y=97!
      poundG.appendChild(svgEl("path", {
        d: "M63,46 L68,48 L60,96 Q56,101 51,96 L58,47 Z",
        fill: "#b45309",
        stroke: "#78350f",
        "stroke-width": "1.6"
      }));
      poundG.appendChild(svgEl("ellipse", { cx: 55.5, cy: 95, rx: 5.5, ry: 4.2, fill: "#d97706", stroke: "#78350f", "stroke-width": "1.4" }));
      // Rabbit twin white paws & forearms gripping upper-middle shaft at (64..92, y=64..82)
      poundG.appendChild(svgEl("path", { d: "M96,86 Q78,84 62,72", fill: "none", stroke: "#e2e8f0", "stroke-width": "9", "stroke-linecap": "round" }));
      poundG.appendChild(svgEl("path", { d: "M96,86 Q78,84 62,72", fill: "none", stroke: "#ffffff", "stroke-width": "7", "stroke-linecap": "round" }));
      poundG.appendChild(svgEl("ellipse", { cx: 61, cy: 71, rx: 6, ry: 4.5, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.3" }));
      poundG.appendChild(svgEl("path", { d: "M94,92 Q78,90 61,81", fill: "none", stroke: "#ffffff", "stroke-width": "6.5", "stroke-linecap": "round" }));
      poundG.appendChild(svgEl("ellipse", { cx: 60, cy: 80, rx: 5.5, ry: 4, fill: "#f8fafc", stroke: "#cbd5e1", "stroke-width": "1.3" }));
      svg.appendChild(poundG);

      // Plump White Rabbit Seated at RIGHT (cx=116) Facing LEFT Toward Mortar
      const rabG = svgEl("g", { class: "part-rabbit-body" });
      rabG.appendChild(svgEl("circle", { cx: 146, cy: 122, r: 9.5, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.3" })); // Cotton tail
      rabG.appendChild(svgEl("ellipse", { cx: 118, cy: 112, rx: 24, ry: 26, fill: furGrad, stroke: "#cbd5e1", "stroke-width": "1.6" }));
      rabG.appendChild(svgEl("ellipse", { cx: 106, cy: 136, rx: 14, ry: 6, fill: "#ffffff", stroke: "#94a3b8", "stroke-width": "1.3" })); // Hind foot
      // Rabbit Head facing LEFT
      rabG.appendChild(svgEl("ellipse", { cx: 104, cy: 68, rx: 19, ry: 17, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.6" }));
      // Twin upright rabbit ears
      const earBack = svgEl("g", { class: "part-rabbit-ears" });
      earBack.appendChild(svgEl("ellipse", { cx: 116, cy: 36, rx: 6.5, ry: 21, transform: "rotate(12 116 36)", fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.5" }));
      earBack.appendChild(svgEl("ellipse", { cx: 116, cy: 37, rx: 3.2, ry: 13, transform: "rotate(12 116 37)", fill: "#fda4af" }));
      earBack.appendChild(svgEl("ellipse", { cx: 101, cy: 34, rx: 6.5, ry: 22, transform: "rotate(-8 101 34)", fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.5" }));
      earBack.appendChild(svgEl("ellipse", { cx: 101, cy: 35, rx: 3.2, ry: 14, transform: "rotate(-8 101 35)", fill: "#fecdd3" }));
      rabG.appendChild(earBack);
      // Warm crimson eye + pink nose looking down toward mortar
      rabG.appendChild(svgEl("circle", { cx: 94, cy: 67, r: 3.4, fill: "#dc2626" }));
      rabG.appendChild(svgEl("circle", { cx: 93, cy: 65.8, r: 1.2, fill: "#ffffff" }));
      rabG.appendChild(svgEl("ellipse", { cx: 86, cy: 72, rx: 2.5, ry: 1.8, fill: "#fb7185" }));
      rabG.appendChild(svgEl("ellipse", { cx: 97, cy: 76, rx: 4.5, ry: 2.8, fill: "#fda4af", opacity: "0.6" }));
      svg.appendChild(rabG);
      return svg;
    }

    function buildMoonActor() {
      const uid = nextUid("ma_moon");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);

      const haloGrad = addRadialGrad(defs, `${uid}_halo`, "50%", "50%", "50%", [
        ["0%", "#fef08a", "0.95"],
        ["60%", "#facc15", "0.45"],
        ["100%", "#f59e0b", "0"]
      ]);
      const moonGrad = addRadialGrad(defs, `${uid}_m`, "38%", "35%", "60%", [
        ["0%", "#fefce8"],
        ["65%", "#fde047"],
        ["100%", "#f59e0b"]
      ]);

      svg.appendChild(svgEl("circle", { cx: 90, cy: 78, r: 64, fill: haloGrad, class: "part-moon-halo" }));
      svg.appendChild(svgEl("circle", { cx: 90, cy: 78, r: 44, fill: moonGrad, stroke: "#d97706", "stroke-width": "1.6" }));
      [[76, 62, 7], [108, 74, 9], [84, 98, 5.5], [102, 54, 4]].forEach(([x, y, r]) => {
        svg.appendChild(svgEl("circle", { cx: x, cy: y, r, fill: "#d97706", opacity: "0.18" }));
      });
      return svg;
    }

    function buildMooncakeActor() {
      const uid = nextUid("ma_cake");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 144, 52, 8);

      const cakeGrad = addRadialGrad(defs, `${uid}_ck`, "42%", "38%", "55%", [
        ["0%", "#f59e0b"],
        ["70%", "#d97706"],
        ["100%", "#92400e"]
      ]);

      const leftG = svgEl("g", { class: "part-cake-left" });
      leftG.appendChild(svgEl("path", { d: "M90,34 A46,44 0 1,0 90,122 L90,78 Z", fill: cakeGrad, stroke: "#78350f", "stroke-width": "2" }));
      svg.appendChild(leftG);

      const rightG = svgEl("g", { class: "part-cake-right" });
      rightG.appendChild(svgEl("path", { d: "M90,34 A46,44 0 1,1 90,122 L90,78 Z", fill: cakeGrad, stroke: "#78350f", "stroke-width": "2" }));
      svg.appendChild(rightG);

      svg.appendChild(svgEl("circle", { cx: 90, cy: 78, r: 16, fill: "#f97316", stroke: "#ea580c", "stroke-width": "1.5", class: "part-cake-yolk" }));
      svg.appendChild(svgEl("circle", { cx: 90, cy: 78, r: 30, fill: "none", stroke: "#fde68a", "stroke-width": "1.6", "stroke-dasharray": "5,3" }));
      svg.appendChild(svgEl("text", { x: 90, y: 84, "text-anchor": "middle", fill: "#78350f", "font-size": "18", "font-weight": "bold" }, "秋"));
      return svg;
    }

    /* ============================================================
     * E2: Authentic Taiwanese Wentan Pomelo Duo (真實文旦柚)
     * Left: Plump tear-drop celadon green whole pomelo + fresh leaf
     * Right: Halved/peeled cross-section showing Green Outer Rind,
     * Thick Creamy-White Spongy Pith (白色厚內皮), & 10 Juicy Curved Segments!
     * ============================================================ */
    function buildPomeloActor() {
      const uid = nextUid("ma_pom");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 146, 58, 7);

      const rindGrad = addRadialGrad(defs, `${uid}_rind`, "38%", "35%", "60%", [
        ["0%", "#bef264"],
        ["55%", "#65a30d"],
        ["100%", "#3f6212"]
      ]);
      const pulpGrad = addLinearGrad(defs, `${uid}_pulp`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["50%", "#fde047"],
        ["100%", "#f59e0b"]
      ]);

      // Left-Back Whole Tear-Drop Pear-Shaped Pomelo
      const wholeG = svgEl("g", { class: "part-pomelo-whole" });
      wholeG.appendChild(svgEl("path", {
        d: "M54,48 C65,48 68,62 76,74 C86,90 86,126 54,132 C22,126 22,90 32,74 C40,62 43,48 54,48 Z",
        fill: rindGrad,
        stroke: "#365314",
        "stroke-width": "1.8"
      }));
      // Citrus stem + leaf
      wholeG.appendChild(svgEl("path", { d: "M54,48 L56,37", stroke: "#365314", "stroke-width": "3", "stroke-linecap": "round" }));
      wholeG.appendChild(svgEl("path", { d: "M55,41 Q76,26 84,38 Q70,49 55,41 Z", fill: "#22c55e", stroke: "#14532d", "stroke-width": "1.4" }));
      // Subtle citrus oil dimple highlights
      [[42, 88], [49, 104], [64, 96], [56, 78], [46, 118]].forEach(([dx, dy]) => {
        wholeG.appendChild(svgEl("circle", { cx: dx, cy: dy, r: 1.2, fill: "#365314", opacity: "0.3" }));
      });
      svg.appendChild(wholeG);

      // Right-Front Halved Cross-Section Pomelo (cx=116, cy=98)
      const cutG = svgEl("g", { class: "part-pomelo-peel" });
      // Layer 1: Outer celadon-green citrus skin
      cutG.appendChild(svgEl("circle", { cx: 118, cy: 100, r: 36, fill: "#65a30d", stroke: "#365314", "stroke-width": "2" }));
      // Layer 2: Unmistakable thick creamy-white spongy pith (白色厚內皮)
      cutG.appendChild(svgEl("circle", { cx: 118, cy: 100, r: 30.5, fill: "#fffbeb", stroke: "#fef3c7", "stroke-width": "1" }));
      // Layer 3: Inner translucent juicy amber-gold citrus wedges (8 crisp carved segments!)
      const segCount = 8;
      for (let i = 0; i < segCount; i++) {
        const a0 = (i * 2 * Math.PI) / segCount + 0.08;
        const a1 = ((i + 1) * 2 * Math.PI) / segCount - 0.08;
        const rIn = 4.5;
        const rOut = 23.5;
        const x1 = 118 + Math.cos(a0) * rIn;
        const y1 = 100 + Math.sin(a0) * rIn;
        const x2 = 118 + Math.cos(a0) * rOut;
        const y2 = 100 + Math.sin(a0) * rOut;
        const x3 = 118 + Math.cos(a1) * rOut;
        const y3 = 100 + Math.sin(a1) * rOut;
        const x4 = 118 + Math.cos(a1) * rIn;
        const y4 = 100 + Math.sin(a1) * rIn;
        cutG.appendChild(svgEl("path", {
          d: `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} A${rOut},${rOut} 0 0,1 ${x3.toFixed(1)},${y3.toFixed(1)} L${x4.toFixed(1)},${y4.toFixed(1)} Z`,
          fill: pulpGrad,
          stroke: "#fefce8",
          "stroke-width": "0.9"
        }));
      }
      cutG.appendChild(svgEl("circle", { cx: 118, cy: 100, r: 4, fill: "#fffbeb" }));
      svg.appendChild(cutG);
      return svg;
    }

    /* ============================================================
     * E3: Wu Gang Chopping Osmanthus (吳剛伐桂 - True Flared Woodcutter Felling Axe!)
     * Clear two-handed hickory haft + unmistakable broad flared silver steel axe head,
     * authentic raise -> chop -> shudder + flying wood chips & golden osmanthus blossoms!
     * ============================================================ */
    function buildWuGangActor() {
      const uid = nextUid("ma_wu");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 92, 146, 56, 7);

      const treeGrad = addLinearGrad(defs, `${uid}_tree`, "0%", "0%", "100%", "0%", [
        ["0%", "#78350f"],
        ["50%", "#92400e"],
        ["100%", "#451a03"]
      ]);
      const steelGrad = addLinearGrad(defs, `${uid}_steel`, "0%", "0%", "100%", "100%", [
        ["0%", "#f8fafc"],
        ["52%", "#94a3b8"],
        ["100%", "#334155"]
      ]);

      // Osmanthus Tree Trunk & Golden Blossom Crown (RIGHT side, x=130)
      svg.appendChild(svgEl("path", {
        d: "M122,142 L124,114 L114,107 L124,100 L125,68 L142,68 L140,142 Z",
        fill: treeGrad,
        stroke: "#451a03",
        "stroke-width": "1.6"
      }));
      svg.appendChild(svgEl("polygon", {
        points: "114,107 125,100 125,114",
        fill: "#fde047",
        opacity: "0.78"
      }));

      // Animated flying wood chips & golden osmanthus petals scattering on chop impact!
      const chipsG = svgEl("g", { class: "part-wu-chips" });
      chipsG.appendChild(svgEl("polygon", { points: "112,102 106,96 109,94", fill: "#fde68a" }));
      chipsG.appendChild(svgEl("polygon", { points: "113,110 105,115 108,118", fill: "#d97706" }));
      chipsG.appendChild(svgEl("circle", { cx: 108, cy: 84, r: 2.6, fill: "#facc15" }));
      chipsG.appendChild(svgEl("circle", { cx: 148, cy: 88, r: 2.4, fill: "#fde047" }));
      svg.appendChild(chipsG);

      const crownG = svgEl("g", { class: "part-osmanthus-crown" });
      crownG.appendChild(svgEl("circle", { cx: 132, cy: 48, r: 30, fill: "#15803d", stroke: "#14532d", "stroke-width": "1.5" }));
      crownG.appendChild(svgEl("circle", { cx: 112, cy: 58, r: 19, fill: "#16a34a" }));
      crownG.appendChild(svgEl("circle", { cx: 150, cy: 58, r: 19, fill: "#16a34a" }));
      [[124, 34], [142, 42], [116, 56], [136, 58], [150, 52], [128, 46]].forEach(([fx, fy]) => {
        crownG.appendChild(svgEl("circle", { cx: fx, cy: fy, r: 3.4, fill: "#facc15" }));
        crownG.appendChild(svgEl("circle", { cx: fx + 3, cy: fy + 2, r: 2.2, fill: "#fef08a" }));
      });
      svg.appendChild(crownG);

      // Wu Gang Woodcutter Figure (LEFT side, cx=52)
      const figG = svgEl("g", { class: "part-wugang-body" });
      figG.appendChild(svgEl("path", { d: "M40,112 L36,140 L46,140 L50,114 Z", fill: "#334155" }));
      figG.appendChild(svgEl("path", { d: "M54,114 L58,140 L68,140 L63,112 Z", fill: "#1e293b" }));
      figG.appendChild(svgEl("path", { d: "M38,76 L66,76 L70,115 L36,115 Z", fill: "#475569", stroke: "#1e293b", "stroke-width": "1.5" }));
      figG.appendChild(svgEl("rect", { x: 37, y: 100, width: 32, height: 5, rx: 1.5, fill: "#b45309" }));
      drawStylizedHead(figG, { cx: 52, cy: 60, rx: 10, ry: 10.8, skin: "#fed7aa", stroke: "#7c2d12", withNeck: true });
      figG.appendChild(svgEl("path", { d: "M41,55 Q52,44 63,55 Z", fill: "#1e293b" }));
      figG.appendChild(svgEl("rect", { x: 41, y: 51, width: 22, height: 3.5, rx: 1.5, fill: "#ef4444" }));
      svg.appendChild(figG);

      // Pivoting Swinging Arms + Authentic Perpendicular Woodcutting Felling Axe!
      // Long hickory haft runs diagonally (-45deg) up-right; forged steel axe head mounts at 90deg facing tree notch!
      const axeG = svgEl("g", { class: "part-wugang-axe" });
      // Long curved oak woodcutter haft from bottom grip (57,93) through axe eye (98,52) to protruding tip (102,48)
      axeG.appendChild(svgEl("path", {
        d: "M56,94 Q76,75 102,48",
        fill: "none",
        stroke: "#78350f",
        "stroke-width": "5",
        "stroke-linecap": "round"
      }));
      axeG.appendChild(svgEl("path", {
        d: "M58,92 Q77,74 100,50",
        fill: "none",
        stroke: "#b45309",
        "stroke-width": "1.8",
        "stroke-linecap": "round",
        opacity: "0.7"
      }));
      // Two-handed woodcutter grip (left hand lower, right hand upper along shaft)
      axeG.appendChild(svgEl("path", { d: "M54,83 L63,87", stroke: "#475569", "stroke-width": "6", "stroke-linecap": "round" }));
      axeG.appendChild(svgEl("circle", { cx: 64, cy: 86, r: 4, fill: "#fed7aa", stroke: "#9a3412", "stroke-width": "0.9" }));
      axeG.appendChild(svgEl("path", { d: "M61,81 L76,74", stroke: "#fed7aa", "stroke-width": "4.6", "stroke-linecap": "round" }));
      axeG.appendChild(svgEl("circle", { cx: 77, cy: 73, r: 4, fill: "#fed7aa", stroke: "#9a3412", "stroke-width": "0.9" }));
      // Forged Steel Axe Head Mounted Strictly PERPENDICULAR (90deg) to Shaft at Eye (97,53):
      // Poll/butt behind eye (90,46) + narrow eye collar + bold flared convex cutting face jutting toward tree!
      axeG.appendChild(svgEl("path", {
        d: "M90,46 L98,38 L104,44 L106,46 L119,52 Q122,66 105,76 L97,62 L94,58 L89,52 Z",
        fill: steelGrad,
        stroke: "#0f172a",
        "stroke-width": "1.6",
        "stroke-linejoin": "round"
      }));
      // Dark forged steel eye socket band wrapping around wooden haft
      axeG.appendChild(svgEl("path", {
        d: "M91,48 L99,40 L105,46 L97,54 Z",
        fill: "#334155",
        stroke: "#0f172a",
        "stroke-width": "1.1"
      }));
      // Gleaming sharpened curved bevel cutting edge facing tree trunk
      axeG.appendChild(svgEl("path", {
        d: "M117,53 Q120,65 106,74",
        fill: "none",
        stroke: "#ffffff",
        "stroke-width": "2.6",
        "stroke-linecap": "round"
      }));
      // Wood haft top end-grain cap protruding cleanly past steel eye
      axeG.appendChild(svgEl("circle", { cx: 102, cy: 48, r: 2.3, fill: "#92400e", stroke: "#451a03", "stroke-width": "0.9" }));
      svg.appendChild(axeG);
      return svg;
    }

    /* ============================================================
     * E4: Slender Graceful Tang Chang'e Celestial Maiden (嫦娥凌波)
     * Poised elongated proportions, classical Tang high-waist pleated Ruqun gown,
     * true cascading long dancing water-sleeves (水袖 — NOT teapot handles!),
     * & sweeping S-curve celestial silk ribbons drifting on clouds!
     * ============================================================ */
    function buildChangEActor() {
      const uid = nextUid("ma_ce");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 146, 36, 5.5);

      const dressGrad = addLinearGrad(defs, `${uid}_dr`, "0%", "0%", "0%", "100%", [
        ["0%", "#f0f9ff"],
        ["45%", "#bae6fd"],
        ["100%", "#38bdf8"]
      ]);
      const sashGrad = addLinearGrad(defs, `${uid}_sa`, "0%", "0%", "100%", "0%", [
        ["0%", "#fde68a"],
        ["50%", "#facc15"],
        ["100%", "#f59e0b"]
      ]);

      const ceG = svgEl("g", { class: "part-change-float" });
      // Ethereal curling moonlit cloud wisps beneath her flowing hem
      ceG.appendChild(svgEl("path", {
        d: "M36,137 Q54,126 72,133 Q90,122 110,133 Q128,126 146,137 Z",
        fill: "#f8fafc",
        stroke: "#bae6fd",
        "stroke-width": "1.3"
      }));

      // Open flowing celestial silk ribbons (飄帶) sweeping outward & trailing freely into cloud mist
      const sashG = svgEl("g", { class: "part-change-sash" });
      sashG.appendChild(svgEl("path", {
        d: "M77,63 Q44,42 34,74 Q25,103 37,127",
        fill: "none",
        stroke: sashGrad,
        "stroke-width": "3.2",
        "stroke-linecap": "round"
      }));
      sashG.appendChild(svgEl("path", {
        d: "M103,63 Q136,40 146,72 Q155,101 143,127",
        fill: "none",
        stroke: "#fda4af",
        "stroke-width": "3",
        "stroke-linecap": "round"
      }));
      sashG.appendChild(svgEl("path", {
        d: "M78,72 Q54,84 44,116 M102,72 Q126,84 136,116",
        fill: "none",
        stroke: sashGrad,
        "stroke-width": "2",
        "stroke-linecap": "round",
        opacity: "0.8"
      }));
      ceG.appendChild(sashG);

      // Slender Empire-Waist Tang Skirt w/ vertical silk pleats
      ceG.appendChild(svgEl("path", {
        d: "M79,69 L101,69 L118,134 Q90,141 62,134 Z",
        fill: dressGrad,
        stroke: "#0284c7",
        "stroke-width": "1.3"
      }));
      // Delicate vertical skirt pleat lines
      [78, 86, 94, 102].forEach((px, idx) => {
        const bottomX = 72 + idx * 12;
        ceG.appendChild(svgEl("line", { x1: px, y1: 72, x2: bottomX, y2: 133, stroke: "#0284c7", "stroke-width": "0.8", opacity: "0.35" }));
      });
      // Crimson-Gold High Silk Bodice Band
      ceG.appendChild(svgEl("rect", { x: 79, y: 69, width: 22, height: 6.5, rx: 2, fill: "#e11d48", stroke: "#fde047", "stroke-width": "1" }));
      // Fitted Upper Shoulder Shawl & Collar
      ceG.appendChild(svgEl("path", { d: "M78,60 Q90,56 102,60 L101,70 L79,70 Z", fill: "#e0f2fe", stroke: "#38bdf8", "stroke-width": "1.1" }));

      // Raised Graceful Left Dancing Water-Sleeve (從肩斜上揚再垂落水袖)
      const sleeveL = svgEl("g", { class: "part-change-sleeve-l" });
      sleeveL.appendChild(svgEl("path", { d: "M79,62 Q64,56 54,64 Q49,88 58,104 L67,92 Q66,74 79,68 Z", fill: "#f0f9ff", stroke: "#38bdf8", "stroke-width": "1.2" }));
      sleeveL.appendChild(svgEl("circle", { cx: 56, cy: 62, r: 2.8, fill: "#ffe4c4" }));
      ceG.appendChild(sleeveL);

      // Poised Extended Right Dancing Water-Sleeve (微向右下方舒展垂袖)
      const sleeveR = svgEl("g", { class: "part-change-sleeve-r" });
      sleeveR.appendChild(svgEl("path", { d: "M101,62 Q118,54 128,58 Q134,84 122,102 L113,90 Q117,72 101,68 Z", fill: "#f0f9ff", stroke: "#38bdf8", "stroke-width": "1.2" }));
      sleeveR.appendChild(svgEl("circle", { cx: 127, cy: 56, r: 2.8, fill: "#ffe4c4" }));
      ceG.appendChild(sleeveR);

      // Refined Slender Face + Graceful Long Neck
      drawStylizedHead(ceG, { cx: 90, cy: 46, rx: 8.5, ry: 9.8, skin: "#ffe4c4", stroke: "#7c2d12", withNeck: true });
      // Classical Tang Cloud-Chignon Coiffure + Phoenix Pearl Hairpin (步搖珠翠)
      ceG.appendChild(svgEl("path", { d: "M80,41 Q90,27 100,41 Q99,47 90,41 Q81,47 80,41 Z", fill: "#1e293b" }));
      ceG.appendChild(svgEl("ellipse", { cx: 83, cy: 31, rx: 4.5, ry: 5.5, fill: "#1e293b" }));
      ceG.appendChild(svgEl("ellipse", { cx: 97, cy: 31, rx: 4.5, ry: 5.5, fill: "#1e293b" }));
      ceG.appendChild(svgEl("circle", { cx: 90, cy: 31, r: 4.2, fill: "#1e293b" }));
      ceG.appendChild(svgEl("circle", { cx: 90, cy: 31, r: 2.4, fill: "#facc15", stroke: "#b45309", "stroke-width": "0.9" }));
      ceG.appendChild(svgEl("line", { x1: 78, y1: 30, x2: 103, y2: 27, stroke: "#facc15", "stroke-width": "1.5" }));
      ceG.appendChild(svgEl("circle", { cx: 103, cy: 32, r: 1.8, fill: "#f8fafc" }));
      svg.appendChild(ceG);
      return svg;
    }

    /* ============================================================
     * E5: Volumetric 3D Mid-Autumn Reunion Charcoal BBQ Gathering (團圓中秋烤肉)
     * 3D kettle grill w/ tripod legs, glowing charcoal embers, kerneled corn & skewers,
     * aromatic smoke, AND 3 joyful reunion family/friends gathered around the grill!
     * ============================================================ */
    function buildMoonBbqActor() {
      const uid = nextUid("ma_bbq");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 148, 70, 7.5);

      const grillGrad = addLinearGrad(defs, `${uid}_gr`, "0%", "0%", "0%", "100%", [
        ["0%", "#64748b"],
        ["45%", "#334155"],
        ["100%", "#0f172a"]
      ]);

      // 1. Center-Back Friend holding wooden platter & smiling cheerfully (cx=90, cy=56)
      const friendC = svgEl("g", { class: "part-bbq-friend" });
      friendC.appendChild(svgEl("path", { d: "M75,98 Q77,69 90,69 Q103,69 105,98 Z", fill: "#7c3aed", stroke: "#4c1d95", "stroke-width": "1.2" }));
      drawStylizedHead(friendC, { cx: 90, cy: 55, rx: 8.8, ry: 9.2, skin: "#fed7aa", stroke: "#7c2d12", happyEyes: true, withNeck: true });
      friendC.appendChild(svgEl("path", { d: "M80,50 Q90,39 100,50 Z", fill: "#1e293b" }));
      // Holding grilled platter
      friendC.appendChild(svgEl("ellipse", { cx: 112, cy: 76, rx: 9, ry: 4, fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1.1" }));
      friendC.appendChild(svgEl("path", { d: "M102,77 L107,76", stroke: "#fed7aa", "stroke-width": "3.8", "stroke-linecap": "round" }));
      svg.appendChild(friendC);

      // 2. Left Family/Friend seated on folding stool skewering corn/veggies (cx=31)
      const friendL = svgEl("g", { class: "part-bbq-friend" });
      friendL.appendChild(svgEl("path", { d: "M22,132 L18,146 M40,132 L44,146", stroke: "#475569", "stroke-width": "2.4", "stroke-linecap": "round" }));
      friendL.appendChild(svgEl("rect", { x: 18, y: 128, width: 26, height: 5, rx: 2, fill: "#92400e" }));
      friendL.appendChild(svgEl("path", { d: "M20,128 Q22,95 33,95 Q45,95 47,128 Z", fill: "#0284c7", stroke: "#075985", "stroke-width": "1.3" }));
      drawStylizedHead(friendL, { cx: 33, cy: 82, rx: 9.2, ry: 9.6, skin: "#fed7aa", stroke: "#7c2d12", happyEyes: true, withNeck: true });
      friendL.appendChild(svgEl("path", { d: "M23,77 Q33,66 43,77 Z", fill: "#1e293b" }));
      friendL.appendChild(svgEl("path", { d: "M42,102 L60,96", stroke: "#fed7aa", "stroke-width": "4.2", "stroke-linecap": "round" }));
      friendL.appendChild(svgEl("circle", { cx: 61, cy: 96, r: 3.2, fill: "#fed7aa" }));
      svg.appendChild(friendL);

      // 3. Right Friend holding steel BBQ tongs over the sizzling coals (cx=149)
      const friendR = svgEl("g", { class: "part-bbq-friend" });
      friendR.appendChild(svgEl("path", { d: "M140,132 L136,146 M158,132 L162,146", stroke: "#475569", "stroke-width": "2.4", "stroke-linecap": "round" }));
      friendR.appendChild(svgEl("rect", { x: 136, y: 128, width: 26, height: 5, rx: 2, fill: "#92400e" }));
      friendR.appendChild(svgEl("path", { d: "M133,128 Q135,95 147,95 Q159,95 160,128 Z", fill: "#e11d48", stroke: "#9f1239", "stroke-width": "1.3" }));
      drawStylizedHead(friendR, { cx: 147, cy: 82, rx: 9.2, ry: 9.6, skin: "#ffe4c4", stroke: "#7c2d12", happyEyes: true, withNeck: true });
      friendR.appendChild(svgEl("path", { d: "M137,77 Q147,65 157,77 Q156,82 153,80 L147,73 L141,80 Z", fill: "#334155" }));
      friendR.appendChild(svgEl("path", { d: "M136,102 L119,95", stroke: "#ffe4c4", "stroke-width": "4.2", "stroke-linecap": "round" }));
      // Steel tongs
      friendR.appendChild(svgEl("path", { d: "M121,95 L108,92 M121,96 L109,97", stroke: "#cbd5e1", "stroke-width": "1.5", "stroke-linecap": "round" }));
      svg.appendChild(friendR);

      // 4. Center 3D Kettle Charcoal Grill w/ Tripod Stand, Ash Tray, Glowing Embers & Grate
      svg.appendChild(svgEl("line", { x1: 72, y1: 122, x2: 63, y2: 146, stroke: "#475569", "stroke-width": "3.4", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("line", { x1: 90, y1: 125, x2: 90, y2: 147, stroke: "#334155", "stroke-width": "3.2", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("line", { x1: 108, y1: 122, x2: 117, y2: 146, stroke: "#475569", "stroke-width": "3.4", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("ellipse", { cx: 90, cy: 138, rx: 18, ry: 3.5, fill: "#64748b", stroke: "#334155", "stroke-width": "1" }));
      svg.appendChild(svgEl("path", { d: "M54,99 L126,99 Q121,130 90,130 Q59,130 54,99 Z", fill: grillGrad, stroke: "#0f172a", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("ellipse", { cx: 90, cy: 99, rx: 36, ry: 9.5, fill: "#451a03", stroke: "#94a3b8", "stroke-width": "1.8" }));
      // Glowing charcoal briquettes bed
      [[68, 99], [79, 102], [90, 100], [101, 102], [112, 99]].forEach(([cx, cy]) => {
        svg.appendChild(svgEl("circle", { cx, cy, r: 4.8, fill: "#f97316", class: "part-bbq-coals" }));
        svg.appendChild(svgEl("circle", { cx, cy, r: 2.2, fill: "#fef08a", class: "part-bbq-coals" }));
      });
      // Crossbar wire grill rack
      svg.appendChild(svgEl("ellipse", { cx: 90, cy: 96, rx: 35, ry: 8.5, fill: "none", stroke: "#e2e8f0", "stroke-width": "1.5" }));
      [66, 78, 90, 102, 114].forEach((gx) => {
        svg.appendChild(svgEl("line", { x1: gx, y1: 90, x2: gx, y2: 102, stroke: "#cbd5e1", "stroke-width": "1.1", opacity: "0.75" }));
      });

      // 5. Volumetric Turning Corn Cob, Marbled Steak & Skewers
      const skewG = svgEl("g", { class: "part-bbq-skewer" });
      skewG.appendChild(svgEl("rect", { x: 60, y: 84, width: 18, height: 11, rx: 4.5, fill: "#facc15", stroke: "#ca8a04", "stroke-width": "1.2" }));
      skewG.appendChild(svgEl("line", { x1: 65, y1: 85, x2: 65, y2: 94, stroke: "#b45309", "stroke-width": "1.1", opacity: "0.55" }));
      skewG.appendChild(svgEl("line", { x1: 71, y1: 85, x2: 71, y2: 94, stroke: "#b45309", "stroke-width": "1.1", opacity: "0.55" }));
      skewG.appendChild(svgEl("ellipse", { cx: 91, cy: 90, rx: 10.5, ry: 6.8, fill: "#9a3412", stroke: "#7c2d12", "stroke-width": "1.2" }));
      skewG.appendChild(svgEl("path", { d: "M84,88 L97,91 M85,92 L95,87", stroke: "#451a03", "stroke-width": "1.3", opacity: "0.6" }));
      skewG.appendChild(svgEl("line", { x1: 99, y1: 91, x2: 122, y2: 86, stroke: "#d97706", "stroke-width": "1.8" }));
      skewG.appendChild(svgEl("rect", { x: 101, y: 85, width: 5.5, height: 7, rx: 1.5, fill: "#ef4444" }));
      skewG.appendChild(svgEl("rect", { x: 107, y: 85, width: 5.5, height: 7, rx: 1.5, fill: "#22c55e" }));
      skewG.appendChild(svgEl("circle", { cx: 116, cy: 87, r: 4.2, fill: "#fb923c" }));
      svg.appendChild(skewG);

      // Rising wispy curls of charcoal BBQ aroma smoke
      const smG = svgEl("g", { class: "part-bbq-smoke" });
      [75, 91, 107].forEach((sx, idx) => {
        smG.appendChild(svgEl("path", {
          d: `M${sx},82 Q${sx - 5},68 ${sx + 4},54 Q${sx - 3},42 ${sx + 2},32`,
          fill: "none",
          stroke: idx === 1 ? "#f1f5f9" : "#cbd5e1",
          "stroke-width": "2.6",
          "stroke-linecap": "round",
          opacity: "0.8"
        }));
      });
      svg.appendChild(smG);
      return svg;
    }

    function buildChangEMoonTargetSvg() {
      const uid = nextUid("pass_moon");
      const svg = svgEl("svg", { viewBox: "0 0 110 110", class: "seasonal-moon-target-svg", "aria-hidden": "true" });
      const defs = svgEl("defs");
      svg.appendChild(defs);
      const halo = addRadialGrad(defs, `${uid}_h`, "50%", "50%", "50%", [
        ["0%", "#fef9c3", "0.95"],
        ["62%", "#fde047", "0.48"],
        ["100%", "#f59e0b", "0"]
      ]);
      svg.appendChild(svgEl("circle", { cx: 55, cy: 55, r: 52, fill: halo }));
      svg.appendChild(svgEl("circle", { cx: 55, cy: 55, r: 30, fill: "#fef08a", stroke: "#f59e0b", "stroke-width": "2" }));
      svg.appendChild(svgEl("circle", { cx: 46, cy: 48, r: 4.5, fill: "#d97706", opacity: "0.18" }));
      svg.appendChild(svgEl("circle", { cx: 64, cy: 58, r: 5.5, fill: "#d97706", opacity: "0.18" }));
      return svg;
    }

    function buildChangEFlightPassSvg() {
      const uid = nextUid("pass_ce");
      const svg = svgEl("svg", { viewBox: "0 0 192 68", class: "seasonal-sleigh-svg", "aria-hidden": "true" });
      const defs = svgEl("defs");
      svg.appendChild(defs);
      const ribbonGrad = addLinearGrad(defs, `${uid}_rib`, "0%", "0%", "100%", "0%", [
        ["0%", "#fde68a"],
        ["100%", "#f59e0b"]
      ]);

      // Floating Golden Trails & Osmanthus Glow
      [[18, 42], [44, 48], [70, 36]].forEach(([sx, sy]) => {
        svg.appendChild(svgEl("circle", { cx: sx, cy: sy, r: 2.2, fill: "#fef08a", opacity: "0.8" }));
      });
      svg.appendChild(svgEl("path", {
        d: "M10,36 Q48,18 86,34 Q108,42 128,30",
        fill: "none",
        stroke: ribbonGrad,
        "stroke-width": "3.2",
        "stroke-linecap": "round",
        class: "part-fly-ribbon"
      }));
      svg.appendChild(svgEl("path", {
        d: "M22,47 Q62,54 96,42 Q116,35 134,37",
        fill: "none",
        stroke: "#fda4af",
        "stroke-width": "2.6",
        "stroke-linecap": "round",
        class: "part-fly-ribbon-2"
      }));

      // Slender graceful gliding Chang'e facing RIGHT toward the Moon (flowing pleats + water-sleeve)
      svg.appendChild(svgEl("path", {
        d: "M84,41 Q108,30 135,28 Q144,32 132,41 Q108,48 84,45 Z",
        fill: "#e0f2fe",
        stroke: "#0284c7",
        "stroke-width": "1.3"
      }));
      svg.appendChild(svgEl("rect", { x: 127, y: 29, width: 6, height: 10, rx: 1.5, fill: "#e11d48", stroke: "#fde047", "stroke-width": "0.8" }));
      svg.appendChild(svgEl("path", {
        d: "M116,33 Q102,42 108,52 L117,46 Z",
        fill: "#f0f9ff",
        stroke: "#38bdf8",
        "stroke-width": "1.1",
        class: "part-fly-sleeve"
      }));
      svg.appendChild(svgEl("circle", { cx: 145, cy: 26, r: 6.8, fill: "#ffe4c4", stroke: "#7c2d12", "stroke-width": "1" }));
      svg.appendChild(svgEl("path", { d: "M139,22 Q145,14 152,23 Z", fill: "#1e293b" }));
      svg.appendChild(svgEl("circle", { cx: 144, cy: 17, r: 2.8, fill: "#1e293b" }));
      svg.appendChild(svgEl("circle", { cx: 144, cy: 17, r: 1.6, fill: "#facc15" }));
      return svg;
    }

    /* ============================================================
     * E6: Detailed Mid-Autumn Bottom Moon-Viewing Terrace Corners (月下團圓賞月)
     * Complete articulated seated figures w/ posture, robes, tea tray, mooncakes & lanterns!
     * ============================================================ */
    function buildMoonViewersCornerSvg(_helpers, side) {
      const uid = nextUid(`ma_vw_${side || "l"}`);
      const svg = svgEl("svg", { viewBox: "0 0 210 112", class: "seasonal-svg-bottom-scene", "aria-hidden": "true" });
      const defs = svgEl("defs");
      svg.appendChild(defs);
      const hillGrad = addLinearGrad(defs, `${uid}_hl`, "0%", "0%", "0%", "100%", [
        ["0%", "#1e3a8a", "0.74"],
        ["100%", "#0f172a", "0.94"]
      ]);

      // Layered moonlit hillside & woven reed viewing mat
      svg.appendChild(svgEl("path", { d: "M0,92 Q54,72 118,86 Q164,95 210,88 L210,112 L0,112 Z", fill: hillGrad }));
      svg.appendChild(svgEl("ellipse", { cx: side === "left" ? 76 : 132, cy: 97, rx: 56, ry: 8.5, fill: "#b45309", stroke: "#fde047", "stroke-width": "1", opacity: "0.72" }));

      if (side === "left") {
        // Wooden garden lantern + warm amber glow on far left
        svg.appendChild(svgEl("rect", { x: 22, y: 69, width: 14, height: 18, rx: 3, fill: "#f59e0b", stroke: "#78350f", "stroke-width": "1.3" }));
        svg.appendChild(svgEl("polygon", { points: "19,70 29,61 39,70", fill: "#78350f" }));
        svg.appendChild(svgEl("circle", { cx: 29, cy: 78, r: 4.5, fill: "#fef9c3" }));
        // Person 1 (Seated Left gazing up calmly w/ draped indigo cardigan)
        svg.appendChild(svgEl("path", { d: "M48,96 Q50,70 61,68 Q71,68 74,95 L84,96 Q84,102 68,101 L48,100 Z", fill: "#1e3a8a", stroke: "#93c5fd", "stroke-width": "1" }));
        svg.appendChild(svgEl("rect", { x: 58, y: 62, width: 5, height: 7, fill: "#fed7aa" }));
        svg.appendChild(svgEl("circle", { cx: 61, cy: 56, r: 7.2, fill: "#fed7aa", stroke: "#7c2d12", "stroke-width": "1" }));
        svg.appendChild(svgEl("path", { d: "M54,54 Q61,44 68,54 Q66,60 63,56 L55,58 Z", fill: "#1e293b" }));
        // Person 2 (Seated beside them raising hand pointing toward sky moon)
        svg.appendChild(svgEl("path", { d: "M84,96 Q86,73 96,71 Q105,71 107,96 Z", fill: "#0f766e", stroke: "#5eead4", "stroke-width": "1" }));
        svg.appendChild(svgEl("path", { d: "M102,77 L118,62", stroke: "#ffe4c4", "stroke-width": "3.2", "stroke-linecap": "round" }));
        svg.appendChild(svgEl("circle", { cx: 96, cy: 61, r: 6.6, fill: "#ffe4c4", stroke: "#7c2d12", "stroke-width": "1" }));
        svg.appendChild(svgEl("path", { d: "M89,58 Q96,49 103,58 Z", fill: "#334155" }));
        svg.appendChild(svgEl("circle", { cx: 92, cy: 52, r: 3.4, fill: "#334155" }));
        // Tea platter & mooncake between them
        svg.appendChild(svgEl("ellipse", { cx: 118, cy: 96, rx: 10, ry: 3.5, fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1" }));
        svg.appendChild(svgEl("circle", { cx: 118, cy: 94, r: 3, fill: "#d97706" }));
      } else {
        // Low tea table w/ glowing teapot & mooncake plate
        svg.appendChild(svgEl("ellipse", { cx: 88, cy: 96, rx: 11, ry: 3.8, fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1" }));
        svg.appendChild(svgEl("circle", { cx: 85, cy: 93, r: 3.5, fill: "#b45309" }));
        svg.appendChild(svgEl("circle", { cx: 92, cy: 94, r: 2.5, fill: "#f59e0b" }));
        // Seated Friend & Family Couple leaning gently gazing upper-left
        svg.appendChild(svgEl("path", { d: "M106,96 Q108,72 118,70 Q128,70 130,96 Z", fill: "#9f1239", stroke: "#fda4af", "stroke-width": "1" }));
        svg.appendChild(svgEl("circle", { cx: 118, cy: 60, r: 6.6, fill: "#ffe4c4", stroke: "#7c2d12", "stroke-width": "1" }));
        svg.appendChild(svgEl("path", { d: "M111,57 Q118,48 125,57 Z", fill: "#1e293b" }));
        svg.appendChild(svgEl("circle", { cx: 123, cy: 52, r: 3.5, fill: "#1e293b" }));
        svg.appendChild(svgEl("path", { d: "M136,96 Q138,69 149,67 Q160,67 162,96 Z", fill: "#1e3a8a", stroke: "#93c5fd", "stroke-width": "1" }));
        svg.appendChild(svgEl("circle", { cx: 149, cy: 56, r: 7.2, fill: "#fed7aa", stroke: "#7c2d12", "stroke-width": "1" }));
        svg.appendChild(svgEl("path", { d: "M142,53 Q149,44 156,53 Z", fill: "#0f172a" }));
        // Garden lantern on far right
        svg.appendChild(svgEl("rect", { x: 174, y: 71, width: 13, height: 17, rx: 3, fill: "#f59e0b", stroke: "#78350f", "stroke-width": "1.2" }));
        svg.appendChild(svgEl("circle", { cx: 180.5, cy: 79, r: 4, fill: "#fef9c3" }));
      }
      return svg;
    }

    return {
      actorsByTheme: {
        dragon_boat: {
          actors: [
            {
              id: "dragon_boat",
              labels: { "zh-Hant": "齊心龍舟", en: "Dragon Boat Crew" },
              aria: { "zh-Hant": "點擊龍舟隊伍觀看擊鼓同步划槳前進", en: "Tap to row the crewed dragon boat" },
              bubble: { "zh-Hant": "鼓聲震天・齊心划槳向前行！", en: "Drumbeats & synchronized oars surge forward!" },
              animClass: "anim-boat",
              fxType: "water-splash",
              buildSvg: () => buildDragonBoatActor()
            },
            {
              id: "zongzi",
              labels: { "zh-Hant": "端午肉粽", en: "Bamboo Zongzi" },
              aria: { "zh-Hant": "打開粽葉查看香甜米粽與鹹蛋黃", en: "Unwrap the bamboo zongzi" },
              bubble: { "zh-Hant": "粽葉飄香・端午佳節平安安康！", en: "Fragrant bamboo leaf rice dumplings!" },
              animClass: "anim-zongzi",
              fxType: "leaf-spark",
              buildSvg: () => buildZongziActor()
            },
            {
              id: "sachet",
              labels: { "zh-Hant": "平安香包", en: "Herbal Sachet" },
              aria: { "zh-Hant": "點擊傳統刺繡香包祝福平安順心", en: "Swing the traditional herbal sachet" },
              bubble: { "zh-Hant": "香草縈繞・佩戴香包祈福納吉！", en: "Warm herbal scent & wishes for wellbeing!" },
              animClass: "anim-sachet",
              fxType: "spark-star",
              buildSvg: () => buildSachetActor()
            },
            {
              id: "mugwort_calamus",
              labels: { "zh-Hant": "艾草與菖蒲", en: "Mugwort & Calamus" },
              aria: { "zh-Hant": "點擊門口懸掛的艾草與菖蒲束", en: "Tap the mugwort and calamus bundle" },
              bubble: { "zh-Hant": "門插艾葉滿堂青・端午祈福避邪穢！", en: "Fresh mugwort & calamus symbolize seasonal wellness!" },
              animClass: "anim-mugwort",
              fxType: "leaf-spark",
              buildSvg: () => buildMugwortCalamusActor()
            },
            {
              id: "realgar_wine",
              labels: { "zh-Hant": "雄黃驅邪文化意象", en: "Realgar Folklore" },
              aria: { "zh-Hant": "瀏覽傳統端午雄黃文化意象介紹", en: "View Dragon Boat realgar folklore heritage" },
              bubble: { "zh-Hant": "傳統端午習俗文物（依現代衛生觀念僅作文化展示）。", en: "Traditional Dragon Boat heritage symbol (cultural display only)." },
              animClass: "anim-realgar",
              fxType: "spark-star",
              buildSvg: () => buildRealgarCultureActor()
            },
            {
              id: "xuxian_bainiangzi",
              labels: { "zh-Hant": "許仙・白娘子與小青", en: "Xu Xian, Bai Niangzi & Xiao Qing" },
              aria: { "zh-Hant": "點擊許仙、白娘子與小青欣賞西湖斷橋油紙傘傳說", en: "Tap Xu Xian, Bai Niangzi and Xiao Qing under their umbrella" },
              bubble: { "zh-Hant": "西湖斷橋三人行・撐油紙傘白蛇傳端午雅韻！", en: "West Lake trio, umbrella & White Snake folklore!" },
              animClass: "anim-couple",
              fxType: "serpent-mist",
              buildSvg: () => buildXuXianBaiNiangziActor()
            }
          ]
        },
        mid_autumn: {
          actors: [
            {
              id: "jade_rabbit",
              labels: { "zh-Hant": "月宮玉兔", en: "Jade Rabbit" },
              aria: { "zh-Hant": "點擊月宮玉兔看雙手持杵對準石臼搗藥", en: "Tap the Jade Rabbit pounding herbs in the mortar" },
              bubble: { "zh-Hant": "玉兔搗藥・祝福您日日平安康泰！", en: "Jade Rabbit pounds herbal wishes under the moon!" },
              animClass: "anim-rabbit",
              fxType: "spark-star",
              buildSvg: () => buildJadeRabbitActor()
            },
            {
              id: "full_moon",
              labels: { "zh-Hant": "中秋明月", en: "Full Moon" },
              aria: { "zh-Hant": "點擊中秋明月點亮柔和金色月暈", en: "Tap the autumn full moon to glow" },
              bubble: { "zh-Hant": "花好月圓・人月兩團圓！", en: "Radiant full moon brings harmony and peace!" },
              animClass: "anim-moon",
              fxType: "osmanthus-drift",
              buildSvg: () => buildMoonActor()
            },
            {
              id: "mooncake",
              labels: { "zh-Hant": "蛋黃月餅", en: "Mooncake" },
              aria: { "zh-Hant": "切開月餅分享金黃蛋黃與節慶甜蜜", en: "Slice open the golden mooncake" },
              bubble: { "zh-Hant": "月圓餅甜・與親友共享團聚時光！", en: "Golden mooncake sliced to celebrate reunion!" },
              animClass: "anim-mooncake",
              fxType: "spark-star",
              buildSvg: () => buildMooncakeActor()
            },
            {
              id: "pomelo",
              labels: { "zh-Hant": "秋香文旦柚", en: "Autumn Pomelo" },
              aria: { "zh-Hant": "欣賞青皮白內皮晶瑩果肉的文旦柚剖面", en: "Inspect the peeled autumn pomelo segments" },
              bubble: { "zh-Hant": "清甜多汁文旦柚・平安「柚」團圓！", en: "Fresh green-peel pomelo — blessings for safety!" },
              animClass: "anim-pomelo",
              fxType: "osmanthus-drift",
              buildSvg: () => buildPomeloActor()
            },
            {
              id: "wu_gang",
              labels: { "zh-Hant": "吳剛伐桂", en: "Wu Gang & Osmanthus" },
              aria: { "zh-Hant": "點擊觀看吳剛揮舞月牙斧頭砍伐桂樹", en: "Watch Wu Gang chop the osmanthus tree with his axe" },
              bubble: { "zh-Hant": "桂香隨斧落・自癒新生映月華！", en: "Osmanthus blossoms fall as Wu Gang chops!" },
              animClass: "anim-wugang",
              fxType: "osmanthus-drift",
              buildSvg: () => buildWuGangActor()
            },
            {
              id: "chang_e",
              labels: { "zh-Hant": "嫦娥凌波", en: "Chang'e Grace" },
              aria: { "zh-Hant": "點擊嫦娥欣賞衣袖與仙氣飄帶輕盈起舞", en: "Watch Chang'e drift gracefully with flowing ribbons" },
              bubble: { "zh-Hant": "廣寒仙袖翩翩・中秋月夜詩意悠長！", en: "Celestial sleeves drift beneath the autumn moon!" },
              animClass: "anim-change",
              fxType: "osmanthus-drift",
              buildSvg: () => buildChangEActor()
            },
            {
              id: "moon_bbq",
              labels: { "zh-Hant": "中秋團圓烤肉", en: "Autumn BBQ" },
              aria: { "zh-Hant": "點擊炭火烤爐與親友圍爐共享烤肉時光", en: "Tap the gathering around the sizzling autumn BBQ grill" },
              bubble: { "zh-Hant": "一家烤肉萬家香・親友圍爐共度中秋！", en: "Cozy reunion BBQ beneath the harvest moon!" },
              animClass: "anim-bbq",
              fxType: "embers-smoke",
              buildSvg: () => buildMoonBbqActor()
            }
          ]
        }
      },
      ambientPasses: {
        dragon_boat_pass: buildDragonBoatPassSvg,
        chang_e_flight: buildChangEFlightPassSvg,
        chang_e_moon_target: buildChangEMoonTargetSvg,
        mid_autumn_viewers: buildMoonViewersCornerSvg
      }
    };
  }

  const mod = { id: "summer", buildContent };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = mod;
  }
  if (globalScope) {
    globalScope.SEASONAL_ART_SUBMODULES = globalScope.SEASONAL_ART_SUBMODULES || [];
    globalScope.SEASONAL_ART_SUBMODULES.push(mod);
  }
})(typeof window !== "undefined" ? window : globalThis);

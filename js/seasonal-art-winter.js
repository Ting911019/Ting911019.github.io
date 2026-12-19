(function (globalScope) {
  "use strict";

  function buildContent(H) {
    const svgEl = H.svgEl;
    const uid = () => H.nextUid("win");

    /* ========================
     * CHRISTMAS ACTORS (5)
     * ======================== */
    function buildSnowmanActor() {
      const id = uid();
      const svg = H.actorSvgRoot();
      const defs = svgEl("defs");
      const snowGrad = H.addRadialGrad(defs, `${id}_sn`, "38%", "32%", "62%", [
        ["0%", "#ffffff"], ["75%", "#f1f5f9"], ["100%", "#cbd5e1"]
      ]);
      svg.appendChild(defs);
      H.appendGroundShadow(svg, 90, 142, 38, 6);

      // Base, torso & balanced head + holly top hat
      svg.appendChild(svgEl("circle", { cx: 90, cy: 118, r: 25.5, fill: snowGrad, stroke: "#94a3b8", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("circle", { cx: 90, cy: 82, r: 19.5, fill: snowGrad, stroke: "#94a3b8", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("circle", { cx: 90, cy: 48, r: 16, fill: snowGrad, stroke: "#94a3b8", "stroke-width": "1.8" }));

      // Left waving twig arm + mitten
      const leftArm = svgEl("g", { class: "part-arm-left" });
      leftArm.appendChild(svgEl("path", { d: "M71,78 L44,60 M50,64 L45,54", stroke: "#78350f", "stroke-width": "3.4", "stroke-linecap": "round" }));
      leftArm.appendChild(svgEl("circle", { cx: 44, cy: 59, r: 4.5, fill: "#dc2626" }));
      svg.appendChild(leftArm);

      // Right throwing twig arm + shaded snowball
      const throwArm = svgEl("g", { class: "part-throw-arm" });
      throwArm.appendChild(svgEl("path", { d: "M109,78 L138,57 M132,61 L136,51", stroke: "#78350f", "stroke-width": "3.4", "stroke-linecap": "round" }));
      throwArm.appendChild(svgEl("circle", { cx: 141, cy: 55, r: 6.5, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": "1.6", class: "part-hand-snowball" }));
      svg.appendChild(throwArm);

      // Scarf + fluttering scarf tail + coal buttons + holly top hat + warm smile
      svg.appendChild(svgEl("rect", { x: 94, y: 65, width: 7.5, height: 19, rx: 2.5, fill: "#b91c1c", class: "part-scarf-tail" }));
      svg.appendChild(svgEl("rect", { x: 74, y: 60, width: 32, height: 7.5, rx: 3.5, fill: "#dc2626" }));
      svg.appendChild(svgEl("rect", { x: 69, y: 31, width: 42, height: 5, rx: 2.5, fill: "#1e293b" }));
      svg.appendChild(svgEl("rect", { x: 77, y: 14, width: 26, height: 18, rx: 2, fill: "#1e293b" }));
      svg.appendChild(svgEl("rect", { x: 77, y: 26, width: 26, height: 4, fill: "#dc2626" }));
      svg.appendChild(svgEl("circle", { cx: 79, cy: 29, r: 2.3, fill: "#ef4444" }));
      svg.appendChild(svgEl("ellipse", { cx: 75, cy: 30, rx: 3.5, ry: 2, transform: "rotate(-25 75 30)", fill: "#16a34a" }));
      svg.appendChild(svgEl("circle", { cx: 84, cy: 44, r: 2.2, fill: "#0f172a" }));
      svg.appendChild(svgEl("circle", { cx: 96, cy: 44, r: 2.2, fill: "#0f172a" }));
      svg.appendChild(svgEl("circle", { cx: 80, cy: 50, r: 2.4, fill: "#fda4af", opacity: "0.7" }));
      svg.appendChild(svgEl("circle", { cx: 100, cy: 50, r: 2.4, fill: "#fda4af", opacity: "0.7" }));
      svg.appendChild(svgEl("polygon", { points: "90,47 107,50 90,53", fill: "#ea580c" }));
      svg.appendChild(svgEl("path", { d: "M84,54 Q90,58 96,54", fill: "none", stroke: "#0f172a", "stroke-width": "1.3", "stroke-linecap": "round" }));
      [[90, 77], [90, 89], [90, 114]].forEach(([bx, by]) => {
        svg.appendChild(svgEl("circle", { cx: bx, cy: by, r: 2.5, fill: "#0f172a" }));
      });
      return svg;
    }

    function buildSantaActor() {
      const id = uid();
      const svg = H.actorSvgRoot();
      const defs = svgEl("defs");
      const coatGrad = H.addLinearGrad(defs, `${id}_coat`, "0%", "0%", "100%", "100%", [
        ["0%", "#ef4444"], ["65%", "#dc2626"], ["100%", "#991b1b"]
      ]);
      svg.appendChild(defs);
      H.appendGroundShadow(svg, 90, 140, 40, 6);

      // Boots
      svg.appendChild(svgEl("ellipse", { cx: 75, cy: 135, rx: 11.5, ry: 5.5, fill: "#1e293b" }));
      svg.appendChild(svgEl("ellipse", { cx: 105, cy: 135, rx: 11.5, ry: 5.5, fill: "#1e293b" }));

      // Sack held behind left arm + Santa suit coat with fur trim
      svg.appendChild(svgEl("circle", { cx: 48, cy: 106, r: 16, fill: "#92400e", stroke: "#78350f", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("path", { d: "M42,92 L54,92 L48,86 Z", fill: "#b45309" }));
      svg.appendChild(svgEl("rect", { x: 64, y: 74, width: 52, height: 54, rx: 16, fill: coatGrad, stroke: "#991b1b", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("rect", { x: 62, y: 122, width: 56, height: 9, rx: 4, fill: "#ffffff" }));
      svg.appendChild(svgEl("path", { d: "M65,86 L50,96", stroke: "#b91c1c", "stroke-width": "10", "stroke-linecap": "round" }));

      // Waving articulated right arm with furry cuff & mitten
      const arm = svgEl("g", { class: "part-wave-arm" });
      arm.appendChild(svgEl("path", { d: "M114,84 L141,60", stroke: "#dc2626", "stroke-width": "11", "stroke-linecap": "round" }));
      arm.appendChild(svgEl("circle", { cx: 138, cy: 62, r: 6.5, fill: "#ffffff" }));
      arm.appendChild(svgEl("circle", { cx: 145, cy: 56, r: 6, fill: "#15803d" }));
      svg.appendChild(arm);

      // Belt & buckle
      svg.appendChild(svgEl("rect", { x: 64, y: 100, width: 52, height: 8, fill: "#1e293b" }));
      svg.appendChild(svgEl("rect", { x: 83, y: 97, width: 14, height: 14, rx: 2, fill: "none", stroke: "#facc15", "stroke-width": "3" }));

      // Head, Fluffy Beard & Hat
      const head = svgEl("g", { class: "part-santa-head" });
      head.appendChild(svgEl("circle", { cx: 90, cy: 52, r: 18, fill: "#fde68a", stroke: "#d97706", "stroke-width": "1.2" }));
      head.appendChild(svgEl("path", { d: "M72,54 Q90,85 108,54 Q104,78 90,82 Q76,78 72,54 Z", fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1" }));
      head.appendChild(svgEl("circle", { cx: 84, cy: 48, r: 2.2, fill: "#0f172a" }));
      head.appendChild(svgEl("circle", { cx: 96, cy: 48, r: 2.2, fill: "#0f172a" }));
      head.appendChild(svgEl("circle", { cx: 90, cy: 53, r: 3.2, fill: "#ef4444" }));
      head.appendChild(svgEl("polygon", { points: "70,40 110,40 94,14", fill: "#dc2626" }));
      head.appendChild(svgEl("rect", { x: 69, y: 38, width: 42, height: 8, rx: 4, fill: "#ffffff" }));
      head.appendChild(svgEl("circle", { cx: 97, cy: 13, r: 5.5, fill: "#ffffff" }));
      svg.appendChild(head);
      return svg;
    }

    function buildReindeerActor() {
      const id = uid();
      const svg = H.actorSvgRoot();
      const defs = svgEl("defs");
      const coatGrad = H.addLinearGrad(defs, `${id}_rd`, "0%", "0%", "100%", "100%", [
        ["0%", "#b45309"], ["65%", "#92400e"], ["100%", "#78350f"]
      ]);
      svg.appendChild(defs);
      H.appendGroundShadow(svg, 94, 140, 48, 6);

      const rig = svgEl("g", { class: "part-reindeer-body" });

      // Articulated 2-segment Back & Front Legs with dark hooves (no stick strokes!)
      const legBack = svgEl("g", { class: "part-leg-back" });
      legBack.appendChild(svgEl("path", { d: "M60,98 Q52,114 55,134 L63,134 Q63,116 70,102 Z", fill: "#78350f" }));
      legBack.appendChild(svgEl("ellipse", { cx: 59, cy: 135, rx: 4.5, ry: 2.6, fill: "#1e293b" }));
      legBack.appendChild(svgEl("path", { d: "M74,98 Q68,116 72,135 L80,135 Q79,116 84,102 Z", fill: "#92400e" }));
      legBack.appendChild(svgEl("ellipse", { cx: 76, cy: 136, rx: 4.5, ry: 2.6, fill: "#1e293b" }));
      rig.appendChild(legBack);

      const legFront = svgEl("g", { class: "part-leg-front" });
      legFront.appendChild(svgEl("path", { d: "M104,98 L108,134 L116,134 L114,98 Z", fill: "#78350f" }));
      legFront.appendChild(svgEl("ellipse", { cx: 112, cy: 135, rx: 4.5, ry: 2.6, fill: "#1e293b" }));
      legFront.appendChild(svgEl("path", { d: "M115,98 Q126,114 130,132 L123,134 Q118,118 110,102 Z", fill: "#92400e" }));
      legFront.appendChild(svgEl("ellipse", { cx: 127, cy: 133, rx: 4.5, ry: 2.6, fill: "#1e293b" }));
      rig.appendChild(legFront);

      // Body & cream belly shading + tail
      rig.appendChild(svgEl("ellipse", { cx: 92, cy: 92, rx: 34, ry: 18, fill: coatGrad, stroke: "#78350f", "stroke-width": "1.4" }));
      rig.appendChild(svgEl("ellipse", { cx: 92, cy: 102, rx: 22, ry: 7, fill: "#fef3c7", opacity: "0.7" }));
      rig.appendChild(svgEl("ellipse", { cx: 56, cy: 84, rx: 7.5, ry: 5, fill: "#fde68a" }));

      // Neck, Scarf, Golden Bell & Head Rig
      const headRig = svgEl("g", { class: "part-reindeer-head" });
      headRig.appendChild(svgEl("path", { d: "M112,86 L124,56 L138,60 L124,96 Z", fill: coatGrad }));
      headRig.appendChild(svgEl("rect", { x: 111, y: 74, width: 22, height: 6.5, rx: 3, fill: "#dc2626" }));
      headRig.appendChild(svgEl("circle", { cx: 128, cy: 83, r: 4.2, fill: "#facc15", stroke: "#b45309", "stroke-width": "1" }));
      headRig.appendChild(svgEl("ellipse", { cx: 137, cy: 56, rx: 16, ry: 12, fill: "#a16207", stroke: "#78350f", "stroke-width": "1.2" }));
      headRig.appendChild(svgEl("ellipse", { cx: 125, cy: 51, rx: 5, ry: 3, transform: "rotate(-25 125 51)", fill: "#78350f" }));
      headRig.appendChild(svgEl("circle", { cx: 137, cy: 52, r: 2.4, fill: "#0f172a" }));
      headRig.appendChild(svgEl("circle", { cx: 138, cy: 51, r: 0.9, fill: "#ffffff" }));
      headRig.appendChild(svgEl("circle", { cx: 152, cy: 57, r: 5.2, fill: "#ef4444", class: "part-red-nose" }));
      // Antlers
      headRig.appendChild(svgEl("path", { d: "M128,45 L119,20 M124,33 L113,28 M136,44 L145,19 M140,32 L150,27", stroke: "#78350f", "stroke-width": "3.2", "stroke-linecap": "round" }));
      rig.appendChild(headRig);

      svg.appendChild(rig);
      return svg;
    }

    function buildChristmasTreeActor() {
      const svg = H.actorSvgRoot();
      H.appendGroundShadow(svg, 90, 141, 44, 6);
      svg.appendChild(svgEl("rect", { x: 78, y: 118, width: 24, height: 22, rx: 3, fill: "#78350f" }));
      svg.appendChild(svgEl("polygon", { points: "90,26 52,72 128,72", fill: "#16a34a" }));
      svg.appendChild(svgEl("polygon", { points: "90,48 42,98 138,98", fill: "#15803d" }));
      svg.appendChild(svgEl("polygon", { points: "90,72 32,124 148,124", fill: "#166534" }));
      // Subtle snow frost highlights along bough rims
      svg.appendChild(svgEl("path", { d: "M58,72 Q90,78 122,72 M48,98 Q90,104 132,98 M38,124 Q90,130 142,124", fill: "none", stroke: "#ecfdf5", "stroke-width": "2.4", "stroke-linecap": "round", opacity: "0.7" }));
      svg.appendChild(svgEl("polygon", { points: "90,8 94,18 105,18 96,24 99,34 90,28 81,34 84,24 75,18 86,18", fill: "#facc15", class: "part-tree-star" }));
      [[82, 56, "#ef4444", 1], [100, 62, "#fde047", 2], [70, 84, "#38bdf8", 3], [110, 88, "#f43f5e", 1], [58, 112, "#facc15", 2], [90, 108, "#ef4444", 3], [122, 114, "#38bdf8", 1]].forEach(([cx, cy, fill, grp]) => {
        svg.appendChild(svgEl("circle", { cx, cy, r: 5.5, fill, stroke: "#ffffff", "stroke-width": "1", class: `part-tree-bulb bulb-g${grp}` }));
      });
      return svg;
    }

    function buildGiftActor() {
      const id = uid();
      const svg = H.actorSvgRoot();
      const defs = svgEl("defs");
      const boxGrad = H.addLinearGrad(defs, `${id}_bx`, "0%", "0%", "100%", "100%", [
        ["0%", "#dc2626"], ["100%", "#991b1b"]
      ]);
      svg.appendChild(defs);
      H.appendGroundShadow(svg, 90, 136, 46, 6);
      svg.appendChild(svgEl("rect", { x: 50, y: 72, width: 80, height: 62, rx: 6, fill: boxGrad, stroke: "#7f1d1d", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("rect", { x: 83, y: 72, width: 14, height: 62, fill: "#facc15" }));
      svg.appendChild(svgEl("polygon", { points: "90,34 94,44 104,44 96,50 99,60 90,54 81,60 84,50 76,44 86,44", fill: "#fde047", class: "part-gift-star" }));
      const lid = svgEl("g", { class: "part-gift-lid" });
      lid.appendChild(svgEl("rect", { x: 44, y: 56, width: 92, height: 18, rx: 5, fill: "#ef4444", stroke: "#991b1b", "stroke-width": "1.4" }));
      lid.appendChild(svgEl("rect", { x: 83, y: 56, width: 14, height: 18, fill: "#fde047" }));
      lid.appendChild(svgEl("path", { d: "M90,56 C70,34 56,48 72,56 Z", fill: "#facc15", stroke: "#b45309", "stroke-width": "1" }));
      lid.appendChild(svgEl("path", { d: "M90,56 C110,34 124,48 108,56 Z", fill: "#facc15", stroke: "#b45309", "stroke-width": "1" }));
      svg.appendChild(lid);
      return svg;
    }

    /* ========================
     * NEW YEAR ACTORS (4 — Including Bottom-to-Sky Launching Firework)
     * ======================== */
    function buildFireworkActor() {
      const svg = H.actorSvgRoot();
      // City skyline launchpad at bottom
      svg.appendChild(svgEl("path", { d: "M24,136 L24,116 L46,116 L46,136 L68,136 L68,120 L112,120 L112,136 L134,136 L134,114 L156,114 L156,136 Z", fill: "#312e81", opacity: "0.45" }));
      // Launcher Tube at bottom center
      svg.appendChild(svgEl("rect", { x: 84, y: 112, width: 12, height: 26, rx: 3, fill: "#4f46e5", stroke: "#312e81", "stroke-width": "1.5" }));
      // Glowing Ascent Trail + Tail Flame rising from bottom launcher to sky apex
      svg.appendChild(svgEl("line", { x1: 90, y1: 114, x2: 90, y2: 52, stroke: "#fbbf24", "stroke-width": "3.2", "stroke-linecap": "round", class: "part-fw-trail" }));
      const rocket = svgEl("g", { class: "part-fw-launch-rocket" });
      rocket.appendChild(svgEl("polygon", { points: "84,112 96,112 90,98", fill: "#ef4444" }));
      rocket.appendChild(svgEl("polygon", { points: "87,114 93,114 90,126", fill: "#fde047", class: "part-fw-flame" }));
      svg.appendChild(rocket);

      // Layered Sky Apex Chrysanthemum Bloom & Concentric Gold Dust
      const burst = svgEl("g", { class: "part-fw-burst" });
      const palette = ["#f59e0b", "#ec4899", "#6366f1", "#38bdf8", "#fde047"];
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const rInner = i % 2 === 0 ? 18 : 12;
        const rOuter = i % 2 === 0 ? 48 : 34;
        const x1 = 90 + Math.cos(a) * rInner;
        const y1 = 50 + Math.sin(a) * rInner;
        const x2 = 90 + Math.cos(a) * rOuter;
        const y2 = 50 + Math.sin(a) * rOuter;
        burst.appendChild(svgEl("line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: palette[i % palette.length], "stroke-width": i % 2 === 0 ? "3" : "2", "stroke-linecap": "round" }));
        burst.appendChild(svgEl("circle", { cx: x2.toFixed(1), cy: y2.toFixed(1), r: i % 2 === 0 ? 3.5 : 2.5, fill: palette[(i + 2) % palette.length] }));
      }
      burst.appendChild(svgEl("circle", { cx: 90, cy: 50, r: 9, fill: "#fde047" }));
      svg.appendChild(burst);
      return svg;
    }

    function buildClockActor() {
      const svg = H.actorSvgRoot();
      H.appendGroundShadow(svg, 90, 134, 42, 6);
      const shell = svgEl("g", { class: "part-clock-shell" });
      shell.appendChild(svgEl("circle", { cx: 90, cy: 76, r: 53, fill: "none", stroke: "#fde047", "stroke-width": "3", opacity: "0", class: "part-clock-rim" }));
      shell.appendChild(svgEl("circle", { cx: 90, cy: 76, r: 49, fill: "#ffffff", stroke: "#3730a3", "stroke-width": "6" }));
      shell.appendChild(svgEl("circle", { cx: 90, cy: 76, r: 42, fill: "none", stroke: "#f59e0b", "stroke-width": "2", "stroke-dasharray": "4 6" }));
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const x1 = 90 + Math.cos(a) * 35;
        const y1 = 76 + Math.sin(a) * 35;
        const x2 = 90 + Math.cos(a) * 40;
        const y2 = 76 + Math.sin(a) * 40;
        shell.appendChild(svgEl("line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: i % 3 === 0 ? "#1e1b4b" : "#6366f1", "stroke-width": i % 3 === 0 ? "3" : "1.8", "stroke-linecap": "round" }));
      }
      shell.appendChild(svgEl("text", { x: 90, y: 103, "text-anchor": "middle", fill: "#4f46e5", "font-size": "9", "font-weight": "bold" }, "TAIPEI"));
      // All 3 analog hands initialized vertically at 12 o'clock around exact dial center (90, 76);
      // live/simulated angles applied exclusively via SVG transform="rotate(deg 90 76)" (zero CSS transform conflict!)
      shell.appendChild(svgEl("line", { x1: 90, y1: 76, x2: 90, y2: 50, stroke: "#1e1b4b", "stroke-width": "4.2", "stroke-linecap": "round", class: "part-clock-hour", transform: "rotate(0 90 76)" }));
      shell.appendChild(svgEl("line", { x1: 90, y1: 76, x2: 90, y2: 41, stroke: "#d97706", "stroke-width": "3", "stroke-linecap": "round", class: "part-clock-min", transform: "rotate(0 90 76)" }));
      shell.appendChild(svgEl("line", { x1: 90, y1: 84, x2: 90, y2: 38, stroke: "#dc2626", "stroke-width": "1.8", "stroke-linecap": "round", class: "part-clock-sec", transform: "rotate(0 90 76)" }));
      shell.appendChild(svgEl("circle", { cx: 90, cy: 76, r: 4.5, fill: "#dc2626", stroke: "#ffffff", "stroke-width": "1.2" }));
      svg.appendChild(shell);
      return svg;
    }

    function buildConfettiActor() {
      const id = uid();
      const svg = H.actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      const coneGrad = H.addLinearGrad(defs, `${id}_cn`, "0%", "100%", "100%", "0%", [
        ["0%", "#d97706"],
        ["50%", "#f59e0b"],
        ["100%", "#fde047"]
      ]);
      svg.appendChild(defs);
      H.appendGroundShadow(svg, 68, 144, 34, 5.5);

      // Mouth-Anchored Directional Burst (ALL streamers & confetti radiate strictly from barrel mouth (86, 80) along 45deg upper-right axis!)
      const ribbons = svgEl("g", { class: "part-ribbons" });
      ribbons.appendChild(svgEl("path", { d: "M86,80 Q96,52 114,38 Q126,28 134,18", fill: "none", stroke: "#6366f1", "stroke-width": "3.8", "stroke-linecap": "round" }));
      ribbons.appendChild(svgEl("path", { d: "M86,80 Q112,62 132,48 Q144,40 156,30", fill: "none", stroke: "#ec4899", "stroke-width": "4", "stroke-linecap": "round" }));
      ribbons.appendChild(svgEl("path", { d: "M86,80 Q116,74 138,64 Q150,58 164,56", fill: "none", stroke: "#f59e0b", "stroke-width": "3.5", "stroke-linecap": "round" }));
      ribbons.appendChild(svgEl("path", { d: "M86,80 Q106,46 128,32", fill: "none", stroke: "#38bdf8", "stroke-width": "2.8", "stroke-linecap": "round" }));
      // Directional confetti shards & sparkles fanning outward from (86, 80)
      [
        [104, 46, "#facc15", -20],
        [124, 30, "#38bdf8", 28],
        [140, 22, "#ec4899", -35],
        [146, 44, "#2dd4bf", 22],
        [156, 68, "#f43f5e", 40],
        [118, 66, "#fde047", -15],
        [136, 78, "#a855f7", 30]
      ].forEach(([cx, cy, col, rot]) => {
        ribbons.appendChild(svgEl("rect", {
          x: cx - 4.5,
          y: cy - 3,
          width: 9,
          height: 6,
          rx: 1.2,
          transform: `rotate(${rot} ${cx} ${cy})`,
          fill: col,
          class: "part-confetti-piece"
        }));
      });
      [[112, 24, "#fde047"], [152, 18, "#fbbf24"], [162, 42, "#38bdf8"]].forEach(([sx, sy, col]) => {
        ribbons.appendChild(svgEl("polygon", {
          points: `${sx},${sy - 5} ${sx + 1.6},${sy - 1.6} ${sx + 5},${sy} ${sx + 1.6},${sy + 1.6} ${sx},${sy + 5} ${sx - 1.6},${sy + 1.6} ${sx - 5},${sy} ${sx - 1.6},${sy - 1.6}`,
          fill: col
        }));
      });
      svg.appendChild(ribbons);

      // Clear 3D Party Popper Cone Barrel angled 45deg upper-right w/ distinct elliptical Mouth at (86, 80)!
      const popper = svgEl("g", { class: "part-popper" });
      // Pull string tail at cone base
      popper.appendChild(svgEl("path", { d: "M38,128 Q26,134 22,126", fill: "none", stroke: "#94a3b8", "stroke-width": "2.2", "stroke-linecap": "round" }));
      popper.appendChild(svgEl("circle", { cx: 22, cy: 126, r: 3, fill: "#ef4444" }));
      // Conical barrel body
      popper.appendChild(svgEl("polygon", {
        points: "38,128 72,66 100,94",
        fill: coneGrad,
        stroke: "#92400e",
        "stroke-width": "1.8",
        "stroke-linejoin": "round"
      }));
      // Festive diagonal wrapper bands along cone
      popper.appendChild(svgEl("path", { d: "M58,92 L74,108 M49,108 L60,119", stroke: "#4338ca", "stroke-width": "5", "stroke-linecap": "round" }));
      popper.appendChild(svgEl("path", { d: "M66,78 L87,99", stroke: "#ec4899", "stroke-width": "4.2", "stroke-linecap": "round" }));
      // Elliptical Dark Barrel Mouth Rim centered strictly at (86, 80) angled 45deg!
      popper.appendChild(svgEl("ellipse", {
        cx: 86,
        cy: 80,
        rx: 20,
        ry: 8.5,
        transform: "rotate(45 86 80)",
        fill: "#1e1b4b",
        stroke: "#fef08a",
        "stroke-width": "2.4",
        class: "part-popper-mouth"
      }));
      svg.appendChild(popper);
      return svg;
    }

    function buildStarActor() {
      const svg = H.actorSvgRoot();
      svg.appendChild(svgEl("circle", { cx: 90, cy: 74, r: 46, fill: "#fef3c7", opacity: "0.42", class: "part-star-halo" }));
      svg.appendChild(svgEl("polygon", { points: "90,14 96,58 142,74 96,90 90,134 84,90 38,74 84,58", fill: "#fde047", opacity: "0.65", class: "part-star-halo" }));
      svg.appendChild(svgEl("polygon", { points: "90,22 103,56 140,56 110,78 121,114 90,92 59,114 70,78 40,56 77,56", fill: "#f59e0b", stroke: "#d97706", "stroke-width": "2", class: "part-star-core" }));
      return svg;
    }

    /* ========================
     * HALLOWEEN ACTORS (5)
     * ======================== */
    function buildPumpkinActor() {
      const svg = H.actorSvgRoot();
      H.appendGroundShadow(svg, 90, 132, 54, 6);
      svg.appendChild(svgEl("path", { d: "M84,36 Q92,16 104,22 L96,42 Z", fill: "#15803d" }));
      svg.appendChild(svgEl("path", { d: "M102,24 Q116,18 118,30", fill: "none", stroke: "#16a34a", "stroke-width": "2.4", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("ellipse", { cx: 64, cy: 84, rx: 28, ry: 40, fill: "#c2410c", stroke: "#9a3412", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("ellipse", { cx: 116, cy: 84, rx: 28, ry: 40, fill: "#c2410c", stroke: "#9a3412", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("ellipse", { cx: 90, cy: 84, rx: 28, ry: 42, fill: "#ea580c", stroke: "#9a3412", "stroke-width": "1.6" }));
      const glow = svgEl("g", { class: "part-pumpkin-glow" });
      glow.appendChild(svgEl("polygon", { points: "68,74 82,74 75,60", fill: "#451a03", class: "part-candle-eye" }));
      glow.appendChild(svgEl("polygon", { points: "98,74 112,74 105,60", fill: "#451a03", class: "part-candle-eye" }));
      glow.appendChild(svgEl("path", { d: "M64,96 Q90,116 116,96 L108,96 L104,102 L96,96 L90,104 L84,96 L76,102 L72,96 Z", fill: "#451a03", class: "part-candle-eye" }));
      svg.appendChild(glow);
      return svg;
    }

    function buildGhostActor() {
      const svg = H.actorSvgRoot();
      const g = svgEl("g", { class: "part-ghost-body" });
      // Waving left & right ghostly arms
      g.appendChild(svgEl("path", { d: "M54,78 Q38,68 42,84 Q46,92 54,88", fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": "2", class: "part-ghost-arm-l" }));
      g.appendChild(svgEl("path", { d: "M126,78 Q142,68 138,84 Q134,92 126,88", fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": "2", class: "part-ghost-arm-r" }));
      g.appendChild(svgEl("path", { d: "M54,126 L54,66 A36,36 0 0 1 126,66 L126,126 L112,114 L98,126 L84,114 L70,126 Z", fill: "#f8fafc", stroke: "#94a3b8", "stroke-width": "2" }));
      g.appendChild(svgEl("circle", { cx: 78, cy: 64, r: 4.5, fill: "#0f172a" }));
      g.appendChild(svgEl("circle", { cx: 102, cy: 64, r: 4.5, fill: "#0f172a" }));
      g.appendChild(svgEl("ellipse", { cx: 90, cy: 78, rx: 5, ry: 6, fill: "#334155" }));
      g.appendChild(svgEl("ellipse", { cx: 66, cy: 72, rx: 5, ry: 3, fill: "#fda4af", opacity: "0.7" }));
      g.appendChild(svgEl("ellipse", { cx: 114, cy: 72, rx: 5, ry: 3, fill: "#fda4af", opacity: "0.7" }));
      svg.appendChild(g);
      return svg;
    }

    function buildBatActor() {
      const svg = H.actorSvgRoot();
      const bat = svgEl("g", { class: "part-bat-flight" });
      bat.appendChild(svgEl("path", { d: "M84,74 Q42,36 20,66 Q42,74 52,90 Q68,78 84,84 Z", fill: "#1e293b", stroke: "#0f172a", "stroke-width": "1.2", class: "part-wing-left" }));
      bat.appendChild(svgEl("path", { d: "M96,74 Q138,36 160,66 Q138,74 128,90 Q112,78 96,84 Z", fill: "#1e293b", stroke: "#0f172a", "stroke-width": "1.2", class: "part-wing-right" }));
      bat.appendChild(svgEl("ellipse", { cx: 90, cy: 78, rx: 14, ry: 18, fill: "#334155" }));
      bat.appendChild(svgEl("polygon", { points: "78,64 84,46 89,62", fill: "#1e293b" }));
      bat.appendChild(svgEl("polygon", { points: "102,64 96,46 91,62", fill: "#1e293b" }));
      bat.appendChild(svgEl("circle", { cx: 85, cy: 72, r: 2.5, fill: "#fde047" }));
      bat.appendChild(svgEl("circle", { cx: 95, cy: 72, r: 2.5, fill: "#fde047" }));
      bat.appendChild(svgEl("polygon", { points: "86,82 88,86 90,82", fill: "#ffffff" }));
      bat.appendChild(svgEl("polygon", { points: "90,82 92,86 94,82", fill: "#ffffff" }));
      svg.appendChild(bat);
      return svg;
    }

    function buildSpiderActor() {
      const svg = H.actorSvgRoot();
      svg.appendChild(svgEl("line", { x1: 90, y1: 0, x2: 90, y2: 74, stroke: "#94a3b8", "stroke-width": "2", class: "part-silk-thread" }));
      const sp = svgEl("g", { class: "part-spider-body" });
      [[-28, -14], [-34, -2], [-30, 12], [-22, 24]].forEach(([dx, dy], idx) => {
        sp.appendChild(svgEl("path", { d: `M82,${76 + dy * 0.25} L${90 + dx},${70 + dy} L${90 + dx - 9},${86 + dy}`, fill: "none", stroke: "#1e293b", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round", class: `part-spider-leg leg-l-${idx}` }));
        sp.appendChild(svgEl("path", { d: `M98,${76 + dy * 0.25} L${90 - dx},${70 + dy} L${90 - dx + 9},${86 + dy}`, fill: "none", stroke: "#1e293b", "stroke-width": "3.2", "stroke-linecap": "round", "stroke-linejoin": "round", class: `part-spider-leg leg-r-${idx}` }));
      });
      sp.appendChild(svgEl("circle", { cx: 90, cy: 70, r: 16, fill: "#1e293b" }));
      sp.appendChild(svgEl("circle", { cx: 90, cy: 90, r: 10.5, fill: "#0f172a" }));
      [[85, 92, 2.4], [95, 92, 2.4], [81, 88, 1.5], [99, 88, 1.5]].forEach(([ex, ey, er]) => {
        sp.appendChild(svgEl("circle", { cx: ex, cy: ey, r: er, fill: "#f97316" }));
      });
      svg.appendChild(sp);
      return svg;
    }

    function buildBlackCatActor() {
      const svg = H.actorSvgRoot();
      H.appendGroundShadow(svg, 94, 138, 42, 6);
      svg.appendChild(svgEl("path", { d: "M114,120 Q152,110 144,72 Q140,62 134,68", fill: "none", stroke: "#1e293b", "stroke-width": "7.5", "stroke-linecap": "round", class: "part-cat-tail" }));
      svg.appendChild(svgEl("ellipse", { cx: 90, cy: 106, rx: 24, ry: 28, fill: "#1e293b" }));
      // Collar & gold bell
      svg.appendChild(svgEl("path", { d: "M76,82 Q90,88 104,82", fill: "none", stroke: "#dc2626", "stroke-width": "4", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("circle", { cx: 90, cy: 89, r: 4, fill: "#facc15" }));
      // Front paws planted cleanly on ground
      svg.appendChild(svgEl("ellipse", { cx: 80, cy: 132, rx: 7, ry: 4, fill: "#0f172a" }));
      svg.appendChild(svgEl("ellipse", { cx: 100, cy: 132, rx: 7, ry: 4, fill: "#0f172a" }));
      svg.appendChild(svgEl("circle", { cx: 90, cy: 62, r: 20, fill: "#1e293b" }));
      svg.appendChild(svgEl("polygon", { points: "70,54 74,28 88,46", fill: "#1e293b" }));
      svg.appendChild(svgEl("polygon", { points: "110,54 106,28 92,46", fill: "#1e293b" }));
      svg.appendChild(svgEl("ellipse", { cx: 82, cy: 60, rx: 3.5, ry: 4.5, fill: "#facc15", class: "part-cat-eye" }));
      svg.appendChild(svgEl("ellipse", { cx: 98, cy: 60, rx: 3.5, ry: 4.5, fill: "#facc15", class: "part-cat-eye" }));
      svg.appendChild(svgEl("polygon", { points: "88,66 92,66 90,69", fill: "#fda4af" }));
      svg.appendChild(svgEl("path", { d: "M64,62 L76,64 M64,68 L76,67 M116,62 L104,64 M116,68 L104,67", stroke: "#94a3b8", "stroke-width": "1.2", "stroke-linecap": "round" }));
      return svg;
    }

    function buildVampireActor() {
      const id = uid();
      const svg = H.actorSvgRoot();
      const defs = svgEl("defs");
      const cloakGrad = H.addLinearGrad(defs, `${id}_vclk`, "0%", "0%", "0%", "100%", [
        ["0%", "#1e293b"],
        ["100%", "#090d16"]
      ]);
      const collarGrad = H.addLinearGrad(defs, `${id}_vcol`, "0%", "0%", "100%", "100%", [
        ["0%", "#ef4444"],
        ["100%", "#7f1d1d"]
      ]);
      svg.appendChild(defs);
      H.appendGroundShadow(svg, 90, 142, 46, 6.5);

      const vamp = svgEl("g", { class: "part-vampire-card" });

      // Escort mini bat flapping cleanly overhead right
      const batG = svgEl("g", { class: "part-vampire-escort" });
      batG.appendChild(svgEl("path", { d: "M138,34 Q126,24 119,34 Q129,33 138,38 Q147,33 157,34 Q150,24 138,34 Z", fill: "#334155" }));
      batG.appendChild(svgEl("circle", { cx: 138, cy: 36, r: 3.2, fill: "#1e293b" }));
      batG.appendChild(svgEl("circle", { cx: 136.8, cy: 35.5, r: 0.9, fill: "#fde047" }));
      batG.appendChild(svgEl("circle", { cx: 139.2, cy: 35.5, r: 0.9, fill: "#fde047" }));
      vamp.appendChild(batG);

      // Dramatic billowing cloak outer shell & crimson silk inner lining
      const cloakG = svgEl("g", { class: "part-vampire-cloak" });
      cloakG.appendChild(svgEl("path", {
        d: "M64,66 L36,132 Q62,126 72,135 Q90,127 108,135 Q118,126 144,132 L116,66 Z",
        fill: cloakGrad,
        stroke: "#475569",
        "stroke-width": "1.6"
      }));
      cloakG.appendChild(svgEl("path", {
        d: "M68,69 L48,126 Q90,118 132,126 L112,69 Z",
        fill: "#7f1d1d",
        opacity: "0.92"
      }));
      // Tall aristocratic crimson collar framing head
      cloakG.appendChild(svgEl("polygon", {
        points: "62,68 54,40 78,60 102,60 126,40 118,68",
        fill: collarGrad,
        stroke: "#0f172a",
        "stroke-width": "1.5",
        "stroke-linejoin": "round"
      }));
      vamp.appendChild(cloakG);

      // Formal tuxedo suit & scarlet vest + ruby cravat brooch
      vamp.appendChild(svgEl("path", { d: "M72,66 L108,66 L113,130 L67,130 Z", fill: "#0f172a", stroke: "#334155", "stroke-width": "1.3" }));
      vamp.appendChild(svgEl("polygon", { points: "78,66 102,66 96,104 84,104", fill: "#991b1b" }));
      vamp.appendChild(svgEl("polygon", { points: "83,66 97,66 90,77", fill: "#f8fafc" }));
      vamp.appendChild(svgEl("polygon", { points: "83,66 90,72 97,66 90,75", fill: "#dc2626" }));
      vamp.appendChild(svgEl("circle", { cx: 90, cy: 74, r: 2.6, fill: "#fbbf24", stroke: "#78350f", "stroke-width": "0.8" }));

      // Sleeved gesturing cape hands
      const armsG = svgEl("g", { class: "part-vampire-arms" });
      armsG.appendChild(svgEl("path", { d: "M70,71 L46,84", stroke: "#1e293b", "stroke-width": "7", "stroke-linecap": "round" }));
      armsG.appendChild(svgEl("circle", { cx: 45, cy: 84, r: 4.5, fill: "#f1f5f9", stroke: "#64748b", "stroke-width": "1" }));
      armsG.appendChild(svgEl("path", { d: "M110,71 L134,82", stroke: "#1e293b", "stroke-width": "7", "stroke-linecap": "round" }));
      armsG.appendChild(svgEl("circle", { cx: 135, cy: 82, r: 4.5, fill: "#f1f5f9", stroke: "#64748b", "stroke-width": "1" }));
      vamp.appendChild(armsG);

      // Sculpted pale vampire head + widow's peak + glowing red eyes + crisp fangs
      const headG = svgEl("g", { class: "part-vampire-head" });
      headG.appendChild(svgEl("rect", { x: 84, y: 56, width: 12, height: 12, rx: 3, fill: "#f1f5f9" }));
      headG.appendChild(svgEl("ellipse", { cx: 90, cy: 46, rx: 16.5, ry: 17.5, fill: "#f8fafc", stroke: "#64748b", "stroke-width": "1.4" }));
      headG.appendChild(svgEl("path", { d: "M73,41 Q75,24 90,25 Q105,24 107,41 Q101,32 90,41 Q79,32 73,41 Z", fill: "#0f172a" }));
      headG.appendChild(svgEl("circle", { cx: 83.5, cy: 45.5, r: 2.3, fill: "#ef4444" }));
      headG.appendChild(svgEl("circle", { cx: 96.5, cy: 45.5, r: 2.3, fill: "#ef4444" }));
      headG.appendChild(svgEl("circle", { cx: 83, cy: 44.8, r: 0.8, fill: "#ffffff" }));
      headG.appendChild(svgEl("circle", { cx: 96, cy: 44.8, r: 0.8, fill: "#ffffff" }));
      headG.appendChild(svgEl("path", { d: "M79,40 L86,42 M101,40 L94,42", stroke: "#0f172a", "stroke-width": "1.6", "stroke-linecap": "round" }));
      headG.appendChild(svgEl("path", { d: "M83,54 Q90,58 97,54", fill: "none", stroke: "#334155", "stroke-width": "1.5", "stroke-linecap": "round" }));
      headG.appendChild(svgEl("polygon", { points: "84,54.5 86,59.5 88,55", fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "0.6" }));
      headG.appendChild(svgEl("polygon", { points: "92,55 94,59.5 96,54.5", fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "0.6" }));
      vamp.appendChild(headG);

      svg.appendChild(vamp);
      return svg;
    }

    /* ========================
     * LANTERN FESTIVAL ACTORS (3)
     * ======================== */
    function buildFestivalLanternActor() {
      const svg = H.actorSvgRoot();
      svg.appendChild(svgEl("line", { x1: 90, y1: 6, x2: 90, y2: 32, stroke: "#b45309", "stroke-width": "3" }));
      svg.appendChild(svgEl("circle", { cx: 90, cy: 70, r: 52, fill: "#fde68a", opacity: "0.3", class: "part-lantern-aura" }));
      // Traditional octagonal palace lantern ribs & eaves
      const lan = svgEl("g", { class: "part-palace-lantern" });
      lan.appendChild(svgEl("path", { d: "M52,38 L66,28 L114,28 L128,38 Z", fill: "#991b1b", stroke: "#facc15", "stroke-width": "1.8" }));
      lan.appendChild(svgEl("polygon", { points: "56,38 124,38 114,104 66,104", fill: "#f59e0b", stroke: "#b45309", "stroke-width": "2.4" }));
      lan.appendChild(svgEl("line", { x1: 78, y1: 38, x2: 81, y2: 104, stroke: "#991b1b", "stroke-width": "2" }));
      lan.appendChild(svgEl("line", { x1: 102, y1: 38, x2: 99, y2: 104, stroke: "#991b1b", "stroke-width": "2" }));
      lan.appendChild(svgEl("circle", { cx: 90, cy: 70, r: 12, fill: "#fef9c3", opacity: "0.75" }));
      lan.appendChild(svgEl("path", { d: "M62,104 L118,104 L110,112 L70,112 Z", fill: "#991b1b", stroke: "#facc15", "stroke-width": "1.6" }));
      lan.appendChild(svgEl("line", { x1: 90, y1: 112, x2: 90, y2: 140, stroke: "#dc2626", "stroke-width": "4" }));
      svg.appendChild(lan);
      return svg;
    }

    function buildRabbitLanternActor() {
      const svg = H.actorSvgRoot();
      H.appendGroundShadow(svg, 90, 134, 42, 5);
      // Bamboo carry stick & red pull cord + wheeled wood base
      svg.appendChild(svgEl("path", { d: "M138,24 L112,62", stroke: "#15803d", "stroke-width": "3", "stroke-linecap": "round" }));
      const rab = svgEl("g", { class: "part-rabbit-rock" });
      rab.appendChild(svgEl("ellipse", { cx: 78, cy: 36, rx: 8, ry: 22, fill: "#fef3c7", stroke: "#f59e0b", "stroke-width": "2", class: "part-rabbit-ear" }));
      rab.appendChild(svgEl("ellipse", { cx: 102, cy: 36, rx: 8, ry: 22, fill: "#fef3c7", stroke: "#f59e0b", "stroke-width": "2", class: "part-rabbit-ear" }));
      rab.appendChild(svgEl("ellipse", { cx: 90, cy: 84, rx: 36, ry: 28, fill: "#fffbeb", stroke: "#f59e0b", "stroke-width": "2.4" }));
      rab.appendChild(svgEl("circle", { cx: 90, cy: 86, r: 14, fill: "#fde68a", opacity: "0.7" }));
      rab.appendChild(svgEl("circle", { cx: 78, cy: 78, r: 3, fill: "#dc2626" }));
      rab.appendChild(svgEl("circle", { cx: 102, cy: 78, r: 3, fill: "#dc2626" }));
      rab.appendChild(svgEl("rect", { x: 60, y: 112, width: 60, height: 8, rx: 3, fill: "#d97706" }));
      [[70, 124], [110, 124]].forEach(([wx, wy]) => {
        rab.appendChild(svgEl("circle", { cx: wx, cy: wy, r: 7, fill: "#92400e", stroke: "#facc15", "stroke-width": "2" }));
      });
      svg.appendChild(rab);
      return svg;
    }

    function buildTangyuanActor() {
      const svg = H.actorSvgRoot();
      H.appendGroundShadow(svg, 90, 134, 44, 6);
      svg.appendChild(svgEl("path", { d: "M42,84 L138,84 Q130,130 90,130 Q50,130 42,84 Z", fill: "#dc2626", stroke: "#991b1b", "stroke-width": "2" }));
      svg.appendChild(svgEl("path", { d: "M48,96 Q90,104 132,96", fill: "none", stroke: "#facc15", "stroke-width": "1.8" }));
      svg.appendChild(svgEl("ellipse", { cx: 90, cy: 84, rx: 48, ry: 12, fill: "#fef3c7" }));
      // Porcelain spoon resting inside bowl rim
      svg.appendChild(svgEl("path", { d: "M118,54 L106,82", stroke: "#f8fafc", "stroke-width": "5", "stroke-linecap": "round" }));
      [[72, 82, "#ffffff", 1], [92, 78, "#fda4af", 2], [108, 84, "#ffffff", 3]].forEach(([cx, cy, fill, idx]) => {
        svg.appendChild(svgEl("circle", { cx, cy, r: 12, fill, stroke: "#cbd5e1", "stroke-width": "1.4", class: `part-dumpling d-${idx}` }));
      });
      svg.appendChild(svgEl("path", { d: "M74,56 Q68,44 76,34 M96,52 Q102,40 94,30", fill: "none", stroke: "#cbd5e1", "stroke-width": "2.5", "stroke-linecap": "round", class: "part-steam" }));
      return svg;
    }

    /* ========================
     * WESTERN / WINTER AMBIENT PASSES
     * ======================== */
    function buildChristmasSleighPassSvg(_helpers, density) {
      const id = uid();
      const svg = svgEl("svg", { viewBox: "0 0 320 66", class: "seasonal-sleigh-svg", "aria-hidden": "true" });
      const defs = svgEl("defs");
      svg.appendChild(defs);
      const sleighGrad = H.addLinearGrad(defs, `${id}_sl`, "0%", "0%", "100%", "100%", [
        ["0%", "#ef4444"],
        ["100%", "#991b1b"]
      ]);
      const trailPoints = density === "minimal" ? [8, 22] : [6, 16, 26, 36];
      trailPoints.forEach((xPos, idx) => {
        svg.appendChild(svgEl("circle", { cx: xPos, cy: 36 + (idx % 2 === 0 ? -4 : 4), r: idx % 2 === 0 ? "2.6" : "1.9", fill: idx % 2 === 0 ? "#fde047" : "#bae6fd", opacity: "0.88" }));
      });
      // Ornate curled golden sleigh runners + crimson cab + gift sack
      svg.appendChild(svgEl("path", { d: "M42,50 Q84,56 122,47 Q130,43 128,37", fill: "none", stroke: "#facc15", "stroke-width": "2.8", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("path", { d: "M46,45 L112,45 Q122,44 119,28 L102,28 L94,37 L54,37 Z", fill: sleighGrad, stroke: "#fde047", "stroke-width": "1.5" }));
      // Stacked Gift Sack & Santa with fluffy beard, rosy nose & pom-pom hat
      svg.appendChild(svgEl("circle", { cx: 64, cy: 30, r: "9", fill: "#92400e", stroke: "#78350f", "stroke-width": "1.2" }));
      svg.appendChild(svgEl("rect", { x: 75, y: 24, width: 15, height: 13, rx: 4, fill: "#dc2626" }));
      svg.appendChild(svgEl("circle", { cx: 83, cy: 19, r: "6.5", fill: "#fed7aa" }));
      svg.appendChild(svgEl("path", { d: "M77,21 Q83,30 89,21 Z", fill: "#ffffff" }));
      svg.appendChild(svgEl("polygon", { points: "76,16 90,16 80,5", fill: "#dc2626" }));
      svg.appendChild(svgEl("rect", { x: 76, y: 15, width: 14, height: 3, rx: 1.5, fill: "#ffffff" }));
      svg.appendChild(svgEl("circle", { cx: 79, cy: 5, r: "2.6", fill: "#ffffff" }));
      // Golden reins connecting to 3 trotting reindeer team
      svg.appendChild(svgEl("path", { d: "M114,34 L282,27", fill: "none", stroke: "#fde047", "stroke-width": "1.4", "stroke-dasharray": "3 2" }));
      [152, 212, 272].forEach((rx, idx) => {
        const deer = svgEl("g", { class: "ambient-reindeer" });
        deer.appendChild(svgEl("ellipse", { cx: rx, cy: 35, rx: 13, ry: 6.5, fill: "#92400e", stroke: "#78350f", "stroke-width": "1.1" }));
        deer.appendChild(svgEl("rect", { x: rx + 3, y: 29, width: 6, height: 11, rx: 2, fill: "#dc2626" }));
        deer.appendChild(svgEl("ellipse", { cx: rx + 12, cy: 25, rx: 5.5, ry: 4.5, fill: "#a16207" }));
        deer.appendChild(svgEl("path", { d: `M${rx + 10},20 L${rx + 7},11 M${rx + 13},20 L${rx + 17},12`, stroke: "#78350f", "stroke-width": "1.7", "stroke-linecap": "round" }));
        deer.appendChild(svgEl("path", { d: `M${rx - 8},40 L${rx - 13},50 M${rx + 7},40 L${rx + 12},49`, stroke: "#78350f", "stroke-width": "2", "stroke-linecap": "round" }));
        deer.appendChild(svgEl("circle", { cx: rx + 12, cy: 24, r: 1.1, fill: "#0f172a" }));
        if (idx === 2) {
          deer.appendChild(svgEl("circle", { cx: rx + 18, cy: 25, r: "2.8", fill: "#ef4444" }));
        }
        svg.appendChild(deer);
      });
      return svg;
    }

    function buildHalloweenBatPassSvg() {
      const svg = svgEl("svg", { viewBox: "0 0 120 48", class: "seasonal-sleigh-svg", "aria-hidden": "true" });
      svg.appendChild(svgEl("path", { d: "M52,24 Q20,6 8,24 Q24,26 32,34 Q42,28 52,30 Z", fill: "#1e293b", opacity: "0.85", class: "part-wing-left" }));
      svg.appendChild(svgEl("path", { d: "M68,24 Q100,6 112,24 Q96,26 88,34 Q78,28 68,30 Z", fill: "#1e293b", opacity: "0.85", class: "part-wing-right" }));
      svg.appendChild(svgEl("ellipse", { cx: 60, cy: 26, rx: 8, ry: 10, fill: "#334155" }));
      svg.appendChild(svgEl("circle", { cx: 57, cy: 23, r: "1.6", fill: "#fde047" }));
      svg.appendChild(svgEl("circle", { cx: 63, cy: 23, r: "1.6", fill: "#fde047" }));
      return svg;
    }

    /* C2: Friendly-Gothic Top Gliding Vampire Pass (faces RIGHT; flips cleanly RTL) */
    function buildHalloweenVampirePassSvg() {
      const svg = svgEl("svg", { viewBox: "0 0 164 68", class: "seasonal-sleigh-svg", "aria-hidden": "true" });
      // Smooth level horizontal flight container (bob/float only — NO boat rocking!)
      const cape = svgEl("g", { class: "part-vampire-glide" });
      // Accompanying mini escort bat above trailing cape
      const escort = svgEl("g", { class: "part-vampire-escort" });
      escort.appendChild(svgEl("path", { d: "M24,18 Q13,8 6,18 Q16,17 24,22 Q32,17 42,18 Q35,8 24,18 Z", fill: "#334155", opacity: "0.86" }));
      cape.appendChild(escort);
      // Streamlined horizontally billowing cape (black outer shell, crimson silk inner lining)
      cape.appendChild(svgEl("path", {
        d: "M12,35 Q48,18 96,26 L124,35 Q88,50 42,46 Q24,44 12,35 Z",
        fill: "#0f172a",
        stroke: "#475569",
        "stroke-width": "1.4",
        class: "part-vampire-cape"
      }));
      cape.appendChild(svgEl("path", {
        d: "M34,37 Q70,31 115,37 Q84,45 44,43 Z",
        fill: "#991b1b"
      }));
      // Sleek forward-gliding torso & upright crimson high collar
      cape.appendChild(svgEl("path", { d: "M96,25 L126,27 L126,42 L94,41 Z", fill: "#1e293b" }));
      cape.appendChild(svgEl("polygon", { points: "96,25 104,13 114,23 122,13 128,25", fill: "#b91c1c", stroke: "#0f172a", "stroke-width": "1.1" }));
      // Pale Head + Widow's Peak + Fangs looking ahead (+X)
      cape.appendChild(svgEl("circle", { cx: 117, cy: 19, r: 9.2, fill: "#f1f5f9", stroke: "#475569", "stroke-width": "1.2" }));
      cape.appendChild(svgEl("path", { d: "M107,16 Q117,7 127,16 Q121,13 117,18 Q113,13 107,16 Z", fill: "#0f172a" }));
      cape.appendChild(svgEl("circle", { cx: 115, cy: 19, r: 1.5, fill: "#ef4444" }));
      cape.appendChild(svgEl("circle", { cx: 122, cy: 19, r: 1.5, fill: "#ef4444" }));
      cape.appendChild(svgEl("polygon", { points: "115,23 117,26 118,23", fill: "#ffffff" }));
      cape.appendChild(svgEl("polygon", { points: "119,23 120,26 122,23", fill: "#ffffff" }));
      // Gliding hand reaching smoothly forward
      cape.appendChild(svgEl("path", { d: "M125,31 L147,29", stroke: "#1e293b", "stroke-width": "4.2", "stroke-linecap": "round" }));
      cape.appendChild(svgEl("circle", { cx: 149, cy: 29, r: 3.1, fill: "#f1f5f9" }));
      svg.appendChild(cape);
      return svg;
    }

    /* C1: True 1/4-Circle Curved Radial Corner Cobweb + Animated Dropping Silk Spider */
    function buildHalloweenCobwebCornerSvg(_helpers, side) {
      const svg = svgEl("svg", { viewBox: "0 0 136 136", class: "seasonal-svg-corner", "aria-hidden": "true" });
      const isRight = side === "right";
      // Mirror cleanly along x=136 axis for top-right flush anchor
      const g = svgEl("g", isRight ? { transform: "translate(136, 0) scale(-1, 1)" } : {});

      // 6 Radial Anchor Spokes flush to top edge (0 rad) and left edge (PI/2 rad) forming true 1/4 fan
      const outerR = 122;
      const angles = [0.02, 0.32, 0.62, 0.94, 1.25, 1.55];
      angles.forEach((a) => {
        const x2 = Math.cos(a) * outerR;
        const y2 = Math.sin(a) * outerR;
        g.appendChild(svgEl("line", {
          x1: 0,
          y1: 0,
          x2: x2.toFixed(1),
          y2: y2.toFixed(1),
          stroke: "#94a3b8",
          "stroke-width": "1.35",
          opacity: "0.78"
        }));
      });

      // 5 Concentric Scalloped Concave Silk Rings arching across the 90-degree 1/4 sector
      [22, 42, 64, 88, 114].forEach((r, rIdx) => {
        let d = "";
        for (let i = 0; i < angles.length - 1; i++) {
          const a1 = angles[i];
          const a2 = angles[i + 1];
          const x1 = Math.cos(a1) * r;
          const y1 = Math.sin(a1) * r;
          const x2 = Math.cos(a2) * r;
          const y2 = Math.sin(a2) * r;
          const aMid = (a1 + a2) / 2;
          const xCtrl = Math.cos(aMid) * (r * 0.79);
          const yCtrl = Math.sin(aMid) * (r * 0.79);
          d += (i === 0 ? `M${x1.toFixed(1)},${y1.toFixed(1)}` : "") + ` Q${xCtrl.toFixed(1)},${yCtrl.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
        }
        g.appendChild(svgEl("path", {
          d,
          fill: "none",
          stroke: rIdx === 4 ? "#e2e8f0" : "#cbd5e1",
          "stroke-width": rIdx === 4 ? "1.35" : "1.15",
          opacity: "0.8"
        }));
      });

      // Animated Silk Strand + Descending/Ascending Corner Spider anchored at third spoke (x=66, y=38)
      g.appendChild(svgEl("line", {
        x1: 66,
        y1: 38,
        x2: 66,
        y2: 86,
        stroke: "#cbd5e1",
        "stroke-width": "1.15",
        opacity: "0.82",
        class: "part-corner-silk-line"
      }));
      const spWrap = svgEl("g", { class: "part-corner-spider-wrap" });
      [[-7, -3], [-8, 1], [-7, 5], [7, -3], [8, 1], [7, 5]].forEach(([dx, dy]) => {
        spWrap.appendChild(svgEl("path", {
          d: `M66,${68 + dy * 0.4} Q${66 + dx * 0.8},${65 + dy} ${66 + dx},${71 + dy}`,
          fill: "none",
          stroke: "#1e293b",
          "stroke-width": "1.5",
          "stroke-linecap": "round"
        }));
      });
      spWrap.appendChild(svgEl("circle", { cx: 66, cy: 66, r: 4.8, fill: "#1e293b", stroke: "#475569", "stroke-width": "0.8" }));
      spWrap.appendChild(svgEl("circle", { cx: 66, cy: 73, r: 3.1, fill: "#0f172a" }));
      spWrap.appendChild(svgEl("circle", { cx: 64.8, cy: 74, r: 0.9, fill: "#f97316" }));
      spWrap.appendChild(svgEl("circle", { cx: 67.2, cy: 74, r: 0.9, fill: "#f97316" }));
      g.appendChild(spWrap);
      svg.appendChild(g);
      return svg;
    }

    /* C3: Bottom Spooky Jack-o'-lanterns & Vampire Atmosphere (Non-blocking desktop corners) */
    function buildHalloweenBottomCornerSvg(_helpers, side) {
      const svg = svgEl("svg", { viewBox: "0 0 160 100", class: "seasonal-svg-bottom-scene", "aria-hidden": "true" });
      if (side === "left") {
        // Gothic iron fence + dual carved glowing pumpkins + mini black cat silhouette
        svg.appendChild(svgEl("path", { d: "M6,94 L6,56 L14,49 L22,56 L22,94 M32,94 L32,58 L40,51 L48,58 L48,94 M58,94 L58,60 L65,54 L72,60 L72,94", fill: "#334155", opacity: "0.7" }));
        svg.appendChild(svgEl("line", { x1: 2, y1: 70, x2: 80, y2: 70, stroke: "#475569", "stroke-width": "3" }));
        // Perched mini black cat
        svg.appendChild(svgEl("ellipse", { cx: 108, cy: 84, rx: 8.5, ry: 10, fill: "#0f172a" }));
        svg.appendChild(svgEl("circle", { cx: 108, cy: 71, r: 6.5, fill: "#0f172a" }));
        svg.appendChild(svgEl("polygon", { points: "102,68 104,61 107,66", fill: "#0f172a" }));
        svg.appendChild(svgEl("polygon", { points: "114,68 112,61 109,66", fill: "#0f172a" }));
        svg.appendChild(svgEl("circle", { cx: 106, cy: 70, r: 1.2, fill: "#facc15" }));
        svg.appendChild(svgEl("circle", { cx: 110, cy: 70, r: 1.2, fill: "#facc15" }));
        // Carved glowing pumpkin
        svg.appendChild(svgEl("path", { d: "M76,65 L80,55 L84,65 Z", fill: "#15803d" }));
        svg.appendChild(svgEl("ellipse", { cx: 79, cy: 79, rx: 19, ry: 15, fill: "#ea580c", stroke: "#9a3412", "stroke-width": "1.4" }));
        svg.appendChild(svgEl("polygon", { points: "71,75 76,75 73.5,70", fill: "#fef08a" }));
        svg.appendChild(svgEl("polygon", { points: "82,75 87,75 84.5,70", fill: "#fef08a" }));
        svg.appendChild(svgEl("path", { d: "M72,83 Q79,88 86,83", fill: "none", stroke: "#fef08a", "stroke-width": "1.8" }));
      } else {
        // Aristocratic Vampire beside gothic stone arch + mini fluttering bat (clear of AI FAB)
        svg.appendChild(svgEl("path", { d: "M108,94 L108,52 Q122,36 136,52 L136,94", fill: "none", stroke: "#475569", "stroke-width": "3", opacity: "0.55" }));
        svg.appendChild(svgEl("path", { d: "M34,26 Q26,18 20,26 Q28,25 34,29 Q40,25 48,26 Q42,18 34,26 Z", fill: "#334155", opacity: "0.75" }));
        svg.appendChild(svgEl("path", { d: "M56,94 Q42,64 62,48 Q84,48 94,94 Z", fill: "#0f172a", stroke: "#991b1b", "stroke-width": "1.5" }));
        svg.appendChild(svgEl("polygon", { points: "60,52 67,40 74,50 81,40 87,52", fill: "#b91c1c" }));
        svg.appendChild(svgEl("circle", { cx: 74, cy: 48, r: 9.2, fill: "#f1f5f9", stroke: "#475569", "stroke-width": "1.2" }));
        svg.appendChild(svgEl("path", { d: "M65,45 Q74,36 83,45 Q77,42 74,47 Q71,42 65,45 Z", fill: "#0f172a" }));
        svg.appendChild(svgEl("circle", { cx: 71, cy: 48, r: 1.4, fill: "#ef4444" }));
        svg.appendChild(svgEl("circle", { cx: 77, cy: 48, r: 1.4, fill: "#ef4444" }));
        svg.appendChild(svgEl("polygon", { points: "71,52 72.5,55 74,52", fill: "#ffffff" }));
        svg.appendChild(svgEl("polygon", { points: "75,52 76.5,55 78,52", fill: "#ffffff" }));
      }
      return svg;
    }

    /* ============================================================
     * Extended Full-Header Christmas Pine & Light Garland (8 Arches)
     * Spans upper-left to upper-right across 1440 SVG units with natural
     * scalloped catenary swags, subtle outer-to-center drape depth, brass
     * sockets, fir sprigs, and 24 unstretched multi-colored glowing bulbs.
     * ============================================================ */
    function buildChristmasGarlandSvg(_helpers) {
      const id = H.nextUid("xgar");
      const svg = svgEl("svg", {
        viewBox: "0 0 1440 72",
        preserveAspectRatio: "xMidYMin slice",
        class: "seasonal-svg-garland",
        "aria-hidden": "true"
      });
      const defs = svgEl("defs");
      svg.appendChild(defs);
      const wireGrad = H.addLinearGrad(defs, `${id}_wire`, "0%", "0%", "100%", "0%", [
        ["0%", "#166534"],
        ["50%", "#22c55e"],
        ["100%", "#166534"]
      ]);

      // Smooth consistent 8-arch scalloped catenary across x=0..1440 with exact 60px even bulb rhythm
      const arches = 8;
      const span = 1440 / arches; // 180
      const bulbColors = ["#ef4444", "#fbbf24", "#22c55e", "#38bdf8", "#f43f5e", "#facc15"];
      const wireG = svgEl("g", { class: "xgar-wire-layer" });
      const sprigsG = svgEl("g", { class: "xgar-sprigs-layer" });
      const bulbsG = svgEl("g", { class: "xgar-bulbs-layer" });

      let pathD = "M0,8";
      for (let a = 0; a < arches; a++) {
        const x0 = a * span;
        const x1 = x0 + span;
        const xMid = (x0 + x1) / 2;
        // Subtle, even catenary drape across all 8 segments (no exaggerated outer dip!)
        const sagCtrl = 40;
        pathD += ` Q${xMid},${sagCtrl} ${x1},8`;

        // Balanced pine sprig clusters tucked along arch junctions & dip
        [
          [xMid, 24, 0],
          [x0 + span * 0.25, 17, -14],
          [x0 + span * 0.75, 17, 14]
        ].forEach(([sx, sy, tilt]) => {
          const sg = svgEl("g", { transform: `translate(${sx}, ${sy}) rotate(${tilt})` });
          sg.appendChild(svgEl("path", { d: "M-12,-2 L0,5 L12,-2 M-8,-6 L0,3 L8,-6", fill: "none", stroke: "#15803d", "stroke-width": "2.4", "stroke-linecap": "round" }));
          sprigsG.appendChild(sg);
        });

        // 3 exact 60px spaced bulbs per arch (1/6, 1/2, 5/6) = continuous 60px rhythm edge-to-edge
        [1 / 6, 0.5, 5 / 6].forEach((t, bi) => {
          const bx = x0 + span * t;
          const archY = Math.pow(1 - t, 2) * 8 + 2 * (1 - t) * t * sagCtrl + Math.pow(t, 2) * 8;
          const by = archY + 4;
          const col = bulbColors[(a * 3 + bi) % bulbColors.length];
          bulbsG.appendChild(svgEl("rect", { x: (bx - 2.2).toFixed(1), y: (by - 4.5).toFixed(1), width: "4.4", height: "4", rx: "1", fill: "#b45309" }));
          bulbsG.appendChild(svgEl("circle", {
            cx: bx.toFixed(1),
            cy: (by + 3).toFixed(1),
            r: "5",
            fill: col,
            class: "seasonal-bulb"
          }));
          bulbsG.appendChild(svgEl("circle", {
            cx: (bx - 1.4).toFixed(1),
            cy: (by + 1.5).toFixed(1),
            r: "1.4",
            fill: "#ffffff",
            opacity: "0.75"
          }));
        });
      }

      wireG.appendChild(svgEl("path", { d: pathD, fill: "none", stroke: wireGrad, "stroke-width": "3.2", "stroke-linecap": "round" }));
      svg.appendChild(wireG);
      svg.appendChild(sprigsG);
      svg.appendChild(bulbsG);
      return svg;
    }

    /* ============================================================
     * Grand Hero Christmas Wreath (Lush Evergreen Pine, Holly Berries,
     * Matte Gold Baubles, Sculpted Pinecones & Satin Crimson Bow)
     * Designed for dark-green & light-green compatibility without obscuring text.
     * ============================================================ */
    function buildChristmasWreathSvg(_helpers) {
      const id = H.nextUid("xwreath");
      const svg = svgEl("svg", {
        viewBox: "0 0 420 420",
        class: "seasonal-hero-wreath-svg",
        "aria-hidden": "true"
      });
      const defs = svgEl("defs");
      svg.appendChild(defs);

      const pineRingGrad = H.addRadialGrad(defs, `${id}_ring`, "50%", "50%", "50%", [
        ["52%", "#052e16", "0"],
        ["66%", "#0d3b26", "0.94"],
        ["82%", "#14532d", "0.96"],
        ["95%", "#052e16", "0.75"],
        ["100%", "#052e16", "0"]
      ]);
      const bowGrad = H.addLinearGrad(defs, `${id}_bow`, "0%", "0%", "100%", "100%", [
        ["0%", "#dc2626"],
        ["50%", "#991b1b"],
        ["100%", "#7f1d1d"]
      ]);
      const goldOrbGrad = H.addRadialGrad(defs, `${id}_gorb`, "35%", "32%", "65%", [
        ["0%", "#fef08a"],
        ["45%", "#f59e0b"],
        ["100%", "#92400e"]
      ]);
      const redOrbGrad = H.addRadialGrad(defs, `${id}_rorb`, "35%", "32%", "65%", [
        ["0%", "#fca5a5"],
        ["42%", "#dc2626"],
        ["100%", "#7f1d1d"]
      ]);

      const cx = 210;
      const cy = 216;

      // Top Crimson & Gold Velvet Hanging Strap suspending Wreath right below top garland!
      svg.appendChild(svgEl("path", { d: `M${cx - 8},4 L${cx - 6},84 L${cx + 6},84 L${cx + 8},4 Z`, fill: bowGrad, stroke: "#450a0a", "stroke-width": "1.6" }));
      svg.appendChild(svgEl("circle", { cx, cy: 14, r: 9, fill: "none", stroke: goldOrbGrad, "stroke-width": "3.4" }));

      // Soft ambient outer halo ring
      svg.appendChild(svgEl("circle", { cx, cy, r: 160, fill: pineRingGrad, class: "wreath-base-glow" }));

      // Layered Evergreen Boughs (32 radial dual-layer pine needle fans)
      const boughsG = svgEl("g", { class: "wreath-boughs" });
      const boughCount = 32;
      for (let i = 0; i < boughCount; i++) {
        const deg = (i * 360) / boughCount;
        const rad = (deg * Math.PI) / 180;
        const r = i % 2 === 0 ? 128 : 134;
        const bx = cx + Math.cos(rad) * r;
        const by = cy + Math.sin(rad) * r;
        const sg = svgEl("g", { transform: `translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${(deg + 90).toFixed(1)})` });
        // Back dark needle spray
        sg.appendChild(svgEl("path", { d: "M-24,-6 Q-12,-22 0,-28 Q12,-22 24,-6 Q10,6 0,10 Q-10,6 -24,-6 Z", fill: i % 2 === 0 ? "#0f472a" : "#14532d", opacity: "0.94" }));
        // Mid spruce needles
        sg.appendChild(svgEl("path", { d: "M-17,-2 Q-7,-17 0,-22 Q7,-17 17,-2 Q7,4 0,6 Q-7,4 -17,-2 Z", fill: "#166534", opacity: "0.9" }));
        // Crisp individual needle highlights
        sg.appendChild(svgEl("path", { d: "M0,4 L0,-21 M-6,-1 L-12,-14 M6,-1 L12,-14", stroke: "#22c55e", "stroke-width": "1.2", opacity: "0.45", "stroke-linecap": "round" }));
        boughsG.appendChild(sg);
      }
      svg.appendChild(boughsG);

      // Subtle Golden Tinsel Ribbon spiraling softly around ring
      svg.appendChild(svgEl("circle", {
        cx,
        cy,
        r: 132,
        fill: "none",
        stroke: "#d97706",
        "stroke-width": "2.6",
        "stroke-dasharray": "18,10,6,10",
        opacity: "0.72",
        class: "wreath-garland-ribbon"
      }));

      // 3 Sculpted Wood Pinecones with layered scale texture
      [35, 145, 270].forEach((deg) => {
        const rad = (deg * Math.PI) / 180;
        const px = cx + Math.cos(rad) * 130;
        const py = cy + Math.sin(rad) * 130;
        const pg = svgEl("g", { transform: `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${deg - 75})`, class: "wreath-pinecone" });
        pg.appendChild(svgEl("ellipse", { cx: 0, cy: 0, rx: 11, ry: 15, fill: "#78350f", stroke: "#451a03", "stroke-width": "1.2" }));
        pg.appendChild(svgEl("path", { d: "M-8,-6 Q0,-2 8,-6 M-9,0 Q0,5 9,0 M-7,6 Q0,11 7,6", fill: "none", stroke: "#d97706", "stroke-width": "1.5", opacity: "0.65", "stroke-linecap": "round" }));
        svg.appendChild(pg);
      });

      // Holly Berry Trios (matte crimson fruit clusters)
      [15, 72, 168, 218, 305, 345].forEach((deg) => {
        const rad = (deg * Math.PI) / 180;
        const hx = cx + Math.cos(rad) * 134;
        const hy = cy + Math.sin(rad) * 134;
        const hg = svgEl("g", { class: "wreath-berries" });
        [[-5, -3], [5, -2], [0, 5]].forEach(([dx, dy]) => {
          hg.appendChild(svgEl("circle", { cx: (hx + dx).toFixed(1), cy: (hy + dy).toFixed(1), r: "4.6", fill: "#dc2626", stroke: "#7f1d1d", "stroke-width": "0.9" }));
          hg.appendChild(svgEl("circle", { cx: (hx + dx - 1.4).toFixed(1), cy: (hy + dy - 1.4).toFixed(1), r: "1.3", fill: "#fecaca", opacity: "0.8" }));
        });
        svg.appendChild(hg);
      });

      // Red & Gold Festive Ornaments (Baubles + subtle twinkle stars)
      [
        [52, 127, true], [116, 136, false], [192, 126, true],
        [244, 134, false], [292, 125, true], [326, 135, false]
      ].forEach(([deg, radLen, isGold]) => {
        const rad = (deg * Math.PI) / 180;
        const ox = cx + Math.cos(rad) * radLen;
        const oy = cy + Math.sin(rad) * radLen;
        const og = svgEl("g", { class: "wreath-ornament" });
        og.appendChild(svgEl("circle", { cx: ox.toFixed(1), cy: oy.toFixed(1), r: "9.5", fill: isGold ? goldOrbGrad : redOrbGrad, stroke: isGold ? "#b45309" : "#991b1b", "stroke-width": "1" }));
        og.appendChild(svgEl("circle", { cx: (ox - 2.8).toFixed(1), cy: (oy - 2.8).toFixed(1), r: "2.4", fill: "#ffffff", opacity: "0.72" }));
        svg.appendChild(og);
      });

      // Subtle Gold Star Sparkles on outer edge
      [0, 110, 230, 315].forEach((deg, idx) => {
        const rad = (deg * Math.PI) / 180;
        const sx = cx + Math.cos(rad) * 150;
        const sy = cy + Math.sin(rad) * 150;
        svg.appendChild(svgEl("polygon", {
          points: `${sx},${sy - 7} ${sx + 2},${sy - 2} ${sx + 7},${sy} ${sx + 2},${sy + 2} ${sx},${sy + 7} ${sx - 2},${sy + 2} ${sx - 7},${sy} ${sx - 2},${sy - 2}`,
          fill: "#fde047",
          opacity: "0.8",
          class: `wreath-sparkle wreath-sparkle-${idx % 2}`
        }));
      });

      // Classic Velvet Crimson Ribbon Bow crowned at bottom-center (y ~ 332)
      const bowY = cy + 128;
      const bowG = svgEl("g", { class: "wreath-bow" });
      // Flowing ribbon tails with dovetail notches
      bowG.appendChild(svgEl("polygon", { points: `${cx - 10},${bowY + 4} ${cx - 46},${bowY + 64} ${cx - 32},${bowY + 52} ${cx - 20},${bowY + 68} ${cx - 2},${bowY + 12}`, fill: bowGrad, stroke: "#450a0a", "stroke-width": "1.4" }));
      bowG.appendChild(svgEl("polygon", { points: `${cx + 10},${bowY + 4} ${cx + 46},${bowY + 64} ${cx + 32},${bowY + 52} ${cx + 20},${bowY + 68} ${cx + 2},${bowY + 12}`, fill: bowGrad, stroke: "#450a0a", "stroke-width": "1.4" }));
      // Sculpted left & right satin bow loops
      bowG.appendChild(svgEl("path", { d: `M${cx},${bowY} C${cx - 32},${bowY - 26} ${cx - 56},${bowY - 12} ${cx - 48},${bowY + 14} C${cx - 40},${bowY + 28} ${cx - 12},${bowY + 14} ${cx},${bowY + 6} Z`, fill: bowGrad, stroke: "#fca5a5", "stroke-width": "1" }));
      bowG.appendChild(svgEl("path", { d: `M${cx},${bowY} C${cx + 32},${bowY - 26} ${cx + 56},${bowY - 12} ${cx + 48},${bowY + 14} C${cx + 40},${bowY + 28} ${cx + 12},${bowY + 14} ${cx},${bowY + 6} Z`, fill: bowGrad, stroke: "#fca5a5", "stroke-width": "1" }));
      // Inner fold shadows + center knot with gold trim
      bowG.appendChild(svgEl("rect", { x: cx - 10, y: bowY - 8, width: 20, height: 18, rx: 6, fill: "#b91c1c", stroke: "#fde047", "stroke-width": "1.5" }));
      svg.appendChild(bowG);

      return svg;
    }

    /* ========================
     * TAIPEI 101 NEW YEAR ARCHITECTURE & LAUNCH ANCHORS
     * Single shared 8-tier bamboo-box ("Dou") vector builder for Overlay & Post-Celebration Card
     * ======================== */
    const TAIPEI101_VIEWBOX = { minX: 55, minY: 18, w: 250, h: 432, cardW: 180, cardH: 156, cardTx: 35, cardTy: 5, cardScale: 0.305 };
    const TAIPEI101_LAUNCH_ANCHORS = [
      { id: "t1_l", band: "low", tier: 1, side: "left", x: 138, y: 344, angleDeg: -118 },
      { id: "t1_r", band: "low", tier: 1, side: "right", x: 222, y: 344, angleDeg: -62 },
      { id: "t2_l", band: "low", tier: 2, side: "left", x: 140, y: 314, angleDeg: -114 },
      { id: "t2_r", band: "low", tier: 2, side: "right", x: 220, y: 314, angleDeg: -66 },
      { id: "t3_l", band: "low", tier: 3, side: "left", x: 142, y: 284, angleDeg: -112 },
      { id: "t3_r", band: "low", tier: 3, side: "right", x: 218, y: 284, angleDeg: -68 },
      { id: "t4_l", band: "mid", tier: 4, side: "left", x: 144, y: 254, angleDeg: -110 },
      { id: "t4_r", band: "mid", tier: 4, side: "right", x: 216, y: 254, angleDeg: -70 },
      { id: "t5_l", band: "mid", tier: 5, side: "left", x: 146, y: 224, angleDeg: -108 },
      { id: "t5_r", band: "mid", tier: 5, side: "right", x: 214, y: 224, angleDeg: -72 },
      { id: "t6_l", band: "mid", tier: 6, side: "left", x: 148, y: 194, angleDeg: -106 },
      { id: "t6_r", band: "mid", tier: 6, side: "right", x: 212, y: 194, angleDeg: -74 },
      { id: "t7_l", band: "high", tier: 7, side: "left", x: 150, y: 164, angleDeg: -104 },
      { id: "t7_r", band: "high", tier: 7, side: "right", x: 210, y: 164, angleDeg: -76 },
      { id: "t8_l", band: "high", tier: 8, side: "left", x: 152, y: 134, angleDeg: -102 },
      { id: "t8_r", band: "high", tier: 8, side: "right", x: 208, y: 134, angleDeg: -78 },
      { id: "deck_l", band: "high", tier: 9, side: "left", x: 163, y: 112, angleDeg: -100 },
      { id: "deck_r", band: "high", tier: 9, side: "right", x: 197, y: 112, angleDeg: -80 },
      { id: "spire_apex", band: "spire", tier: 10, side: "center", x: 180, y: 38, angleDeg: -90 },
      { id: "spire_l", band: "spire", tier: 10, side: "left", x: 173, y: 58, angleDeg: -108 },
      { id: "spire_r", band: "spire", tier: 10, side: "right", x: 187, y: 58, angleDeg: -72 }
    ];

    function buildTaipei101SceneSvg(_helpers, modeOrDensity, extra) {
      const opts = (modeOrDensity && typeof modeOrDensity === "object")
        ? modeOrDensity
        : (extra && typeof extra === "object" ? { ...extra, density: modeOrDensity } : { mode: "overlay" });
      const isCard = opts.mode === "card";
      const eventYear = Number(opts.eventYear) || new Date().getFullYear() + 1;
      const id = uid();

      const vbW = isCard ? TAIPEI101_VIEWBOX.cardW : TAIPEI101_VIEWBOX.w;
      const vbH = isCard ? TAIPEI101_VIEWBOX.cardH : TAIPEI101_VIEWBOX.h;
      const vbMinX = isCard ? 0 : TAIPEI101_VIEWBOX.minX;
      const vbMinY = isCard ? 0 : TAIPEI101_VIEWBOX.minY;
      const svg = svgEl("svg", {
        viewBox: `${vbMinX} ${vbMinY} ${vbW} ${vbH}`,
        class: isCard ? "scene-primary-svg ny-101-card-svg" : "ny-101-svg ny-101-overlay-svg",
        "data-ny-101": isCard ? "card" : "overlay",
        "aria-hidden": "true"
      });

      const defs = svgEl("defs");
      const skyGrad = H.addLinearGrad(defs, `${id}_sky`, "0%", "0%", "0%", "100%", [
        ["0%", "#050817"],
        ["52%", "#0f172a"],
        ["100%", "#1e1b4b"]
      ]);
      const glassGrad = H.addLinearGrad(defs, `${id}_gls`, "0%", "0%", "100%", "0%", [
        ["0%", "#0c4a5e"],
        ["24%", "#1e4b6e"],
        ["50%", "#387ca3"],
        ["76%", "#1e4b6e"],
        ["100%", "#0b3b4e"]
      ]);
      const podiumGrad = H.addLinearGrad(defs, `${id}_pod`, "0%", "0%", "0%", "100%", [
        ["0%", "#1e293b"],
        ["100%", "#0f172a"]
      ]);
      const goldTrim = H.addLinearGrad(defs, `${id}_gld`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["55%", "#f59e0b"],
        ["100%", "#d97706"]
      ]);
      const auraGrad = H.addRadialGrad(defs, `${id}_aur`, "50%", "50%", "50%", [
        ["0%", "rgba(56, 189, 248, 0.34)"],
        ["55%", "rgba(99, 102, 241, 0.14)"],
        ["100%", "rgba(15, 23, 42, 0)"]
      ]);
      const beamGrad = H.addLinearGrad(defs, `${id}_bm`, "0%", "100%", "0%", "0%", [
        ["0%", "rgba(254, 240, 138, 0.22)"],
        ["100%", "rgba(56, 189, 248, 0)"]
      ]);
      svg.appendChild(defs);

      // Night backdrop in card mode (overlay relies on full-viewport backdrop)
      if (isCard) {
        svg.appendChild(svgEl("rect", { x: 0, y: 0, width: vbW, height: vbH, rx: 12, fill: skyGrad }));
        [[22, 24, 1.3], [46, 16, 1.0], [134, 22, 1.4], [156, 36, 1.0], [32, 48, 0.9], [148, 52, 1.1]].forEach(([sx, sy, sr]) => {
          svg.appendChild(svgEl("circle", { cx: sx, cy: sy, r: sr, fill: "#fef08a", opacity: "0.72" }));
        });
        // Subtle card-scale skyline wings & static ambient shimmer sparks
        svg.appendChild(svgEl("path", {
          d: "M0,144 L0,126 L18,126 L18,134 L34,134 L34,118 L52,118 L52,144 M126,144 L126,120 L144,120 L144,130 L162,130 L162,122 L180,122 L180,144 Z",
          fill: "#0b1124",
          opacity: "0.88"
        }));
      }

      const rootGroup = svgEl("g", isCard
        ? { class: "part-101-structure", transform: `translate(${TAIPEI101_VIEWBOX.cardTx}, ${TAIPEI101_VIEWBOX.cardTy}) scale(${TAIPEI101_VIEWBOX.cardScale})` }
        : { class: "part-101-structure" }
      );

      // Soft night atmospheric aura behind tower silhouette
      rootGroup.appendChild(svgEl("ellipse", { cx: 180, cy: 250, rx: 108, ry: 210, fill: auraGrad }));

      // Overlay dual-layer Xinyi city skyline & celebration spotlight beams at ground horizon
      if (!isCard) {
        rootGroup.appendChild(svgEl("polygon", {
          points: "126,446 72,226 112,226 154,446",
          fill: beamGrad,
          opacity: "0.65"
        }));
        rootGroup.appendChild(svgEl("polygon", {
          points: "234,446 288,226 248,226 206,446",
          fill: beamGrad,
          opacity: "0.65"
        }));
        // Back misty Xinyi silhouette layer
        rootGroup.appendChild(svgEl("path", {
          d: "M56,449 L56,406 L74,406 L74,418 L92,418 L92,388 L114,388 L114,414 L132,414 L132,449 M228,449 L228,412 L248,412 L248,390 L270,390 L270,418 L288,418 L288,402 L304,402 L304,449 Z",
          fill: "#0f1733",
          opacity: "0.92"
        }));
        // Front darker skyline + warm lit office windows
        rootGroup.appendChild(svgEl("path", {
          d: "M56,449 L56,422 L70,422 L70,432 L84,432 L84,408 L104,408 L104,430 L122,430 L122,449 M238,449 L238,426 L256,426 L256,410 L278,410 L278,428 L292,428 L292,416 L304,416 L304,449 Z",
          fill: "#070b1a",
          stroke: "#334155",
          "stroke-width": "0.9"
        }));
        [[62, 428], [62, 437], [90, 415], [90, 424], [96, 433], [110, 436], [244, 434], [262, 416], [268, 426], [262, 436], [284, 435], [296, 423]].forEach(([wx, wy], wi) => {
          rootGroup.appendChild(svgEl("rect", {
            x: wx,
            y: wy,
            width: 5,
            height: 2.8,
            rx: 0.8,
            fill: wi % 3 === 0 ? "#7dd3fc" : "#fde047",
            opacity: "0.7"
          }));
        });
      }

      // Stepped Podium & Base Skirt (y = 374..446)
      const podium = svgEl("g", { class: "part-101-podium" });
      podium.appendChild(svgEl("polygon", {
        points: "120,446 240,446 232,414 128,414",
        fill: podiumGrad,
        stroke: "#475569",
        "stroke-width": "1.6"
      }));
      podium.appendChild(svgEl("polygon", {
        points: "136,414 224,414 214,374 146,374",
        fill: glassGrad,
        stroke: "#38bdf8",
        "stroke-width": "1.3"
      }));
      // Illuminated diagonal strut bracing & warm gold entrance arcade
      podium.appendChild(svgEl("path", {
        d: "M154,376 L150,414 M170,376 L168,414 M190,376 L192,414 M206,376 L210,414",
        stroke: "#67e8f9",
        "stroke-width": "1.2",
        opacity: "0.55"
      }));
      podium.appendChild(svgEl("rect", { x: 148, y: 422, width: 64, height: 22, rx: 3, fill: "#0f172a", stroke: goldTrim, "stroke-width": "1.6" }));
      podium.appendChild(svgEl("text", {
        x: 180,
        y: 437,
        "text-anchor": "middle",
        fill: "#fef08a",
        "font-size": "11",
        "font-weight": "bold",
        "letter-spacing": "1"
      }, `101 · ${eventYear}`));
      rootGroup.appendChild(podium);

      // Iconic 8 Stacked Inverted-Trapezoid Bamboo-Box ("Dou") Tiers (bottom tier 1 -> top tier 8)
      const tierLedPalette = ["#fde047", "#38bdf8", "#f43f5e", "#a855f7", "#fde047", "#2dd4bf", "#fb923c", "#f8fafc"];
      for (let i = 0; i < 8; i++) {
        const yBot = 374 - i * 30;
        const yTop = yBot - 30;
        const hwBot = 34 - i * 2;
        const hwTop = 42 - i * 2;
        const tierG = svgEl("g", { class: `part-101-tier part-101-tier-${i + 1}` });
        const ledCol = tierLedPalette[i];

        // Outward-flaring bamboo box trapezoid body
        tierG.appendChild(svgEl("polygon", {
          points: `${180 - hwBot},${yBot} ${180 + hwBot},${yBot} ${180 + hwTop},${yTop} ${180 - hwTop},${yTop}`,
          fill: glassGrad,
          stroke: "#67e8f9",
          "stroke-width": "1.25",
          "stroke-linejoin": "round"
        }));
        // Glowing upper eave rim, rim outline & recessed under-tier truss band
        tierG.appendChild(svgEl("line", {
          x1: 180 - hwTop,
          y1: yTop + 1.5,
          x2: 180 + hwTop,
          y2: yTop + 1.5,
          stroke: ledCol,
          "stroke-width": "2.6",
          opacity: "0.95"
        }));
        if (!isCard) {
          // Architectural steel belt truss & illuminated curtain-wall floor bands
          tierG.appendChild(svgEl("rect", {
            x: 180 - hwBot,
            y: yBot - 3.2,
            width: hwBot * 2,
            height: 3.2,
            fill: "#0f172a",
            opacity: "0.8"
          }));
          [yBot - 10, yBot - 19].forEach((fy, fi) => {
            const halfW = hwBot + (hwTop - hwBot) * ((yBot - fy) / 30) - 2;
            tierG.appendChild(svgEl("line", {
              x1: (180 - halfW).toFixed(1),
              y1: fy,
              x2: (180 + halfW).toFixed(1),
              y2: fy,
              stroke: fi === 0 ? "#7dd3fc" : "#fef08a",
              "stroke-width": "0.9",
              opacity: "0.42"
            }));
          });
        }
        // Vertical glass curtain-wall mullions & glowing outer edge highlights
        [-0.55, -0.22, 0, 0.22, 0.55].forEach((f) => {
          tierG.appendChild(svgEl("line", {
            x1: (180 + hwBot * f).toFixed(1),
            y1: yBot - 3,
            x2: (180 + hwTop * f).toFixed(1),
            y2: yTop + 3,
            stroke: "#bae6fd",
            "stroke-width": f === 0 ? "1.1" : "0.85",
            opacity: f === 0 ? "0.48" : "0.34"
          }));
        });
        tierG.appendChild(svgEl("line", {
          x1: 180 - hwBot,
          y1: yBot,
          x2: 180 - hwTop,
          y2: yTop,
          stroke: "#bae6fd",
          "stroke-width": "1.1",
          opacity: "0.7"
        }));
        tierG.appendChild(svgEl("line", {
          x1: 180 + hwBot,
          y1: yBot,
          x2: 180 + hwTop,
          y2: yTop,
          stroke: "#bae6fd",
          "stroke-width": "1.1",
          opacity: "0.7"
        }));
        // Signature Taipei 101 Ruyi / Ancient-Coin medallion at tier waist
        tierG.appendChild(svgEl("circle", {
          cx: 180,
          cy: yTop + 13,
          r: (5.2 - i * 0.2).toFixed(1),
          fill: "none",
          stroke: goldTrim,
          "stroke-width": "1.8"
        }));
        tierG.appendChild(svgEl("circle", {
          cx: 180,
          cy: yTop + 13,
          r: "1.6",
          fill: ledCol
        }));
        // Wing Ruyi scrolls protruding at upper tier corners
        tierG.appendChild(svgEl("circle", { cx: 180 - hwTop + 2, cy: yTop + 4, r: "2.2", fill: goldTrim }));
        tierG.appendChild(svgEl("circle", { cx: 180 + hwTop - 2, cy: yTop + 4, r: "2.2", fill: goldTrim }));

        rootGroup.appendChild(tierG);
      }

      // Observation Collar, Stepped Crown & Tapered Pinnacle Spire
      const crown = svgEl("g", { class: "part-101-collar" });
      crown.appendChild(svgEl("polygon", {
        points: "158,134 202,134 197,112 163,112",
        fill: podiumGrad,
        stroke: goldTrim,
        "stroke-width": "1.6"
      }));
      crown.appendChild(svgEl("polygon", {
        points: "167,112 193,112 189,94 171,94",
        fill: glassGrad,
        stroke: "#fde047",
        "stroke-width": "1.4"
      }));
      // Vertical observation gallery lights
      for (let lx = 166; lx <= 194; lx += 7) {
        crown.appendChild(svgEl("line", { x1: lx, y1: 115, x2: lx, y2: 131, stroke: "#fde047", "stroke-width": "1.2", opacity: "0.75" }));
      }
      rootGroup.appendChild(crown);

      const spire = svgEl("g", { class: "part-101-spire" });
      spire.appendChild(svgEl("polygon", {
        points: "173,94 187,94 184,74 176,74",
        fill: "#334155",
        stroke: "#e2e8f0",
        "stroke-width": "1.2"
      }));
      spire.appendChild(svgEl("polygon", {
        points: "176.5,74 183.5,74 181.2,38 178.8,38",
        fill: "#e2e8f0"
      }));
      // Glowing spire aviation beacon
      spire.appendChild(svgEl("circle", { cx: 180, cy: 36, r: "6.5", fill: "#fde047", opacity: "0.35", class: "part-101-beacon-glow" }));
      spire.appendChild(svgEl("circle", { cx: 180, cy: 36, r: "3.2", fill: "#f43f5e", stroke: "#fef08a", "stroke-width": "1.2", class: "part-101-beacon" }));
      rootGroup.appendChild(spire);

      // Floor launch anchor markers for live coordinate lookup & visual verification
      const anchorsG = svgEl("g", { class: "part-101-anchors" });
      TAIPEI101_LAUNCH_ANCHORS.forEach((a) => {
        anchorsG.appendChild(svgEl("circle", {
          cx: a.x,
          cy: a.y,
          r: isCard ? "2.4" : "2.1",
          fill: "#fde047",
          opacity: "0.78",
          class: `ny-101-launch-node ny-band-${a.band}`,
          "data-anchor-id": a.id,
          "data-band": a.band,
          "data-tier": String(a.tier),
          "data-side": a.side
        }));
      });
      rootGroup.appendChild(anchorsG);

      svg.appendChild(rootGroup);
      return svg;
    }

    return {
      constants: {
        TAIPEI101_VIEWBOX,
        TAIPEI101_LAUNCH_ANCHORS
      },
      actorsByTheme: {
        christmas: {
          actors: [
            {
              id: "snowman",
              labels: { "zh-Hant": "雪人", en: "Snowman" },
              aria: { "zh-Hant": "點擊雪人投擲雪球並接收聖誕快樂祝福", en: "Click Snowman to throw a snowball and say Merry Christmas" },
              bubble: { "zh-Hant": "聖誕快樂！", en: "Merry Christmas!" },
              animClass: "anim-snowman-throw",
              fxType: "snowball",
              buildSvg: buildSnowmanActor
            },
            {
              id: "santa",
              labels: { "zh-Hant": "聖誕老人", en: "Santa Claus" },
              aria: { "zh-Hant": "點擊聖誕老人揮手並接收溫暖聖誕祝福", en: "Click Santa Claus to wave and share holiday wishes" },
              bubble: { "zh-Hant": "願你有個溫暖的聖誕節！", en: "Wishing you a warm and joyful Christmas!" },
              animClass: "anim-santa-wave",
              fxType: "spark-gold",
              buildSvg: buildSantaActor
            },
            {
              id: "reindeer",
              labels: { "zh-Hant": "麋鹿", en: "Reindeer" },
              aria: { "zh-Hant": "點擊麋鹿奔馳踢腿並閃亮紅鼻子", en: "Click Reindeer to gallop and glow bright red nose" },
              bubble: { "zh-Hant": "麋鹿奔馳領航雪橇！", en: "Reindeer galloping through the winter sky!" },
              animClass: "anim-reindeer-leap",
              fxType: "spark-gold",
              buildSvg: buildReindeerActor
            },
            {
              id: "tree",
              labels: { "zh-Hant": "聖誕樹", en: "Christmas Tree" },
              aria: { "zh-Hant": "點擊聖誕樹點亮閃爍燈飾", en: "Click Christmas Tree to light up ornaments" },
              bubble: { "zh-Hant": "聖誕樹燈飾全面點亮！", en: "Christmas tree lights twinkling brightly!" },
              animClass: "anim-tree-glow",
              fxType: "spark-gold",
              buildSvg: buildChristmasTreeActor
            },
            {
              id: "gift",
              labels: { "zh-Hant": "禮物盒", en: "Gift Box" },
              aria: { "zh-Hant": "開啟禮物盒查看節日驚喜", en: "Open Gift Box for a festive surprise" },
              bubble: { "zh-Hant": "打開禮物・滿載驚喜祝福！", en: "Gift opened · Full of festive cheer!" },
              animClass: "anim-gift-open",
              fxType: "confetti-pop",
              buildSvg: buildGiftActor
            }
          ]
        },
        new_year: {
          actors: [
            {
              id: "firework",
              labels: { "zh-Hant": "煙火", en: "Fireworks" },
              aria: { "zh-Hant": "點放新年煙火由底端發射升空綻放", en: "Launch New Year rocket firework from horizon to sky bloom" },
              bubble: { "zh-Hant": "煙火升空綻放・新年新氣象！", en: "Fireworks launching skyward · Happy New Year!" },
              animClass: "anim-firework-launch",
              fxType: "firework-ring",
              buildSvg: buildFireworkActor
            },
            {
              id: "clock",
              labels: { "zh-Hant": "跨年時鐘", en: "New Year Clock" },
              aria: { "zh-Hant": "檢視台北跨年即時倒數時鐘", en: "Activate Asia/Taipei New Year countdown clock" },
              bubble: { "zh-Hant": "台北時間倒數迎接新年！", en: "Counting down in Asia/Taipei!" },
              animClass: "anim-clock-tick",
              fxType: "spark-gold",
              widgetType: "countdown",
              buildSvg: buildClockActor
            },
            {
              id: "confetti",
              labels: { "zh-Hant": "跨年彩炮", en: "Confetti Popper" },
              aria: { "zh-Hant": "點擊彩炮從筒口噴發彩帶與彩紙慶祝新年", en: "Pop confetti ribbons and streamers from the popper mouth" },
              bubble: { "zh-Hant": "彩炮齊發・祝福滿滿迎新年！", en: "Confetti popper burst · Cheers to the New Year!" },
              animClass: "anim-confetti-pop",
              fxType: "confetti-popper",
              buildSvg: buildConfettiActor
            },
            {
              id: "star",
              labels: { "zh-Hant": "星星", en: "Starlight" },
              aria: { "zh-Hant": "點亮新年祈願星光", en: "Trigger radiant New Year starlight" },
              bubble: { "zh-Hant": "星光閃耀・邁向新里程！", en: "Starlight shining · Ready for new milestones!" },
              animClass: "anim-star-pulse",
              fxType: "spark-gold",
              buildSvg: buildStarActor
            }
          ]
        },
        halloween: {
          actors: [
            {
              id: "pumpkin",
              labels: { "zh-Hant": "南瓜燈", en: "Jack-o'-lantern" },
              aria: { "zh-Hant": "點亮萬聖節南瓜燈燭光", en: "Light up the Jack-o'-lantern" },
              bubble: { "zh-Hant": "南瓜燈溫暖點亮！", en: "Jack-o'-lantern glowing warmly!" },
              animClass: "anim-pumpkin-ignite",
              fxType: "spark-gold",
              buildSvg: buildPumpkinActor
            },
            {
              id: "ghost",
              labels: { "zh-Hant": "幽靈", en: "Ghost" },
              aria: { "zh-Hant": "讓可愛小幽靈輕盈飄浮揮手", en: "Float the friendly waving Halloween ghost" },
              bubble: { "zh-Hant": "不給糖就搗蛋・可愛登場！", en: "Boo! Friendly ghost waving hello!" },
              animClass: "anim-ghost-float",
              fxType: "none",
              buildSvg: buildGhostActor
            },
            {
              id: "bat",
              labels: { "zh-Hant": "蝙蝠", en: "Bat" },
              aria: { "zh-Hant": "點擊蝙蝠展翅飛舞", en: "Flap Bat wings across the moon" },
              bubble: { "zh-Hant": "小蝙蝠展翅夜遊！", en: "Bat flapping under the autumn moon!" },
              animClass: "anim-bat-flap",
              fxType: "none",
              buildSvg: buildBatActor
            },
            {
              id: "spider",
              labels: { "zh-Hant": "蜘蛛", en: "Spider" },
              aria: { "zh-Hant": "讓小蜘蛛沿著絲線上下伸展蜘蛛腳", en: "Slide Spider with flexing jointed legs along silk web" },
              bubble: { "zh-Hant": "小蜘蛛順著絲線盪下來！", en: "Spider flexing along its silk web!" },
              animClass: "anim-spider-drop",
              fxType: "none",
              buildSvg: buildSpiderActor
            },
            {
              id: "black_cat",
              labels: { "zh-Hant": "黑貓", en: "Black Cat" },
              aria: { "zh-Hant": "與黑貓互動看牠眨眼搖尾巴", en: "Pet Black Cat to blink and wag its tail" },
              bubble: { "zh-Hant": "黑貓眨眼搖尾巴打招呼！", en: "Black cat swishing its tail hello!" },
              animClass: "anim-cat-wag",
              fxType: "spark-gold",
              buildSvg: buildBlackCatActor
            },
            {
              id: "vampire",
              labels: { "zh-Hant": "吸血鬼紳士", en: "Count Vampire" },
              aria: { "zh-Hant": "點擊吸血鬼紳士觀看披風展開與小蝙蝠飛舞互動", en: "Tap Count Vampire to flare his cloak and escort bat" },
              bubble: { "zh-Hant": "晚安・萬聖夜魔幻披風優雅登場！", en: "Good evening — nocturnal cloak sweeps across Halloween!" },
              animClass: "anim-vampire-card",
              fxType: "spark-gold",
              buildSvg: buildVampireActor
            }
          ]
        },
        lantern_festival: {
          actors: [
            {
              id: "festival_lantern",
              labels: { "zh-Hant": "花燈", en: "Festival Lantern" },
              aria: { "zh-Hant": "點亮元宵宮燈並開啟雙語猜燈謎", en: "Illuminate Palace Lantern and try bilingual riddles" },
              bubble: { "zh-Hant": "宮燈亮起・來挑戰元宵燈謎！", en: "Lantern glowing · Try the riddle below!" },
              animClass: "anim-festival-glow",
              fxType: "spark-gold",
              widgetType: "riddle",
              buildSvg: buildFestivalLanternActor
            },
            {
              id: "rabbit_lantern",
              labels: { "zh-Hant": "兔子燈", en: "Rabbit Lantern" },
              aria: { "zh-Hant": "點擊拉輪小兔子花燈輕輕搖擺", en: "Rock the wheeled Rabbit Lantern gently" },
              bubble: { "zh-Hant": "玉兔花燈滾動過元宵！", en: "Rabbit lantern glowing warmly!" },
              animClass: "anim-rabbit-rock",
              fxType: "spark-gold",
              buildSvg: buildRabbitLanternActor
            },
            {
              id: "tangyuan",
              labels: { "zh-Hant": "湯圓", en: "Tangyuan" },
              aria: { "zh-Hant": "點擊元宵湯圓於碗中彈跳團圓", en: "Bounce sweet Tangyuan dumplings gently in bowl" },
              bubble: { "zh-Hant": "花好月圓・甜甜蜜蜜！", en: "Warm sweet Tangyuan · Happy Reunion!" },
              animClass: "anim-tangyuan-swirl",
              fxType: "spark-gold",
              buildSvg: buildTangyuanActor
            }
          ]
        }
      },
      ambientPasses: {
        christmas_sleigh: buildChristmasSleighPassSvg,
        christmas_garland: buildChristmasGarlandSvg,
        christmas_wreath: buildChristmasWreathSvg,
        halloween_bat: buildHalloweenBatPassSvg,
        halloween_vampire: buildHalloweenVampirePassSvg,
        halloween_cobweb: buildHalloweenCobwebCornerSvg,
        halloween_bottom: buildHalloweenBottomCornerSvg,
        taipei_101_overlay: buildTaipei101SceneSvg,
        taipei_101_card: (h, d, extra) => buildTaipei101SceneSvg(h, d, { ...(extra || {}), mode: "card" })
      }
    };
  }

  const mod = { id: "winter", buildContent };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = mod;
  }
  if (globalScope) {
    globalScope.SEASONAL_ART_SUBMODULES = globalScope.SEASONAL_ART_SUBMODULES || [];
    globalScope.SEASONAL_ART_SUBMODULES.push(mod);
  }
})(typeof window !== "undefined" ? window : globalThis);

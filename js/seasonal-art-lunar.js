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
      drawZodiacEmblem,
      drawStylizedHead,
      getZodiacForYear,
      RED_ENVELOPE_BLESSINGS,
      CAISHEN_BLESSINGS
    } = H;

    /* ============================================================
     * Shared Southern Lion Head & Silk Cape Builder
     * Used by BOTH Card Actor (lion_dance) & Top Parade (lny_lion)
     * Facing RIGHT (+X direction) by default so LTR glides right
     * and CSS scaleX(-1) on .fly-rtl cleanly flips to face LEFT!
     * ============================================================ */
    function appendSouthernLion(parent, defs, uid, opts) {
      const o = opts || {};
      const x = o.cx || 90;
      const y = o.cy || 78;
      const sc = o.scale || 1;
      // Outer static positioning wrapper (never animated by CSS, prevents attribute-transform override!)
      const posG = svgEl("g", {
        transform: `translate(${x}, ${y}) scale(${sc})`,
        class: "part-lion-pos"
      });
      // Inner animation wrapper receiving CSS keyframes safely inside outer coordinate space
      const g = svgEl("g", {
        class: o.rootCls || ""
      });

      const redBody = addLinearGrad(defs, `${uid}_lbody`, "0%", "0%", "100%", "100%", [
        ["0%", "#ef4444"],
        ["60%", "#b91c1c"],
        ["100%", "#7f1d1d"]
      ]);
      const goldTrim = addLinearGrad(defs, `${uid}_lgold`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["50%", "#facc15"],
        ["100%", "#b45309"]
      ]);

      // Flowing embroidered cape & scaly back facing left of head
      const bodyG = svgEl("g", { class: o.bodyCls || "part-lion-body" });
      bodyG.appendChild(svgEl("path", {
        d: "M-8,-14 Q-42,-28 -68,-6 Q-78,12 -64,26 Q-36,24 -4,24 Z",
        fill: redBody,
        stroke: goldTrim,
        "stroke-width": "2.2"
      }));
      // Ornate cape scales & fluffy white fur hem
      bodyG.appendChild(svgEl("path", {
        d: "M-60,-2 Q-46,-10 -32,-2 Q-20,-10 -10,0 M-58,10 Q-44,2 -30,10 Q-18,2 -8,11",
        fill: "none",
        stroke: "#fde047",
        "stroke-width": "2",
        "stroke-linecap": "round"
      }));
      bodyG.appendChild(svgEl("path", {
        d: "M-66,24 Q-54,31 -42,24 Q-30,31 -18,24 Q-6,30 2,24",
        fill: "#fef3c7",
        stroke: "#d97706",
        "stroke-width": "1.2"
      }));
      // Swishing tail tuft
      bodyG.appendChild(svgEl("path", {
        d: "M-66,0 Q-80,-12 -74,-22 Q-64,-16 -64,-4 Z",
        fill: "#fde047",
        stroke: "#92400e",
        "stroke-width": "1.3"
      }));

      // Two coordinated lion dancers' festive trousers/shoes underneath
      const legFrontCls = o.legFrontCls || "part-parade-leg-a";
      const legBackCls = o.legBackCls || "part-parade-leg-b";
      const backLegs = svgEl("g", { class: legBackCls });
      backLegs.appendChild(svgEl("path", { d: "M-52,23 L-56,42 Q-62,46 -50,47 L-42,46 L-40,23 Z", fill: "#fbbf24", stroke: "#78350f", "stroke-width": "1.4" }));
      backLegs.appendChild(svgEl("ellipse", { cx: -50, cy: 46, rx: 7, ry: 3.5, fill: "#dc2626", stroke: "#7f1d1d", "stroke-width": "1.2" }));
      bodyG.appendChild(backLegs);

      const frontLegs = svgEl("g", { class: legFrontCls });
      frontLegs.appendChild(svgEl("path", { d: "M-16,22 L-14,42 Q-8,46 -2,46 L-1,44 L-4,22 Z", fill: "#f59e0b", stroke: "#78350f", "stroke-width": "1.4" }));
      frontLegs.appendChild(svgEl("ellipse", { cx: -6, cy: 46, rx: 7, ry: 3.5, fill: "#dc2626", stroke: "#7f1d1d", "stroke-width": "1.2" }));
      bodyG.appendChild(frontLegs);

      // Sculpted Southern Lion Head (facing RIGHT)
      const headG = svgEl("g", { class: o.headCls || "part-lion-head" });
      // Flared mane collar
      headG.appendChild(svgEl("path", {
        d: "M-8,-22 Q-18,-2 -10,20 Q4,26 16,20 L10,-22 Z",
        fill: "#fef3c7",
        stroke: "#d97706",
        "stroke-width": "1.6"
      }));
      // Dome skull & brow shield
      headG.appendChild(svgEl("path", {
        d: "M-8,-22 C4,-34 26,-30 34,-12 C38,-2 34,12 22,16 L-4,16 C-12,6 -12,-10 -8,-22 Z",
        fill: redBody,
        stroke: goldTrim,
        "stroke-width": "2.2"
      }));
      // Regal forehead silver-gold horn & jade mirror
      headG.appendChild(svgEl("path", {
        d: "M12,-28 L18,-42 L23,-25 Z",
        fill: goldTrim,
        stroke: "#92400e",
        "stroke-width": "1.3"
      }));
      headG.appendChild(svgEl("circle", { cx: 22, cy: -16, r: 5.5, fill: "#fef08a", stroke: "#b45309", "stroke-width": "1.5" }));
      headG.appendChild(svgEl("circle", { cx: 22, cy: -16, r: 2.6, fill: "#10b981" }));
      // Ear + pom-pom
      headG.appendChild(svgEl("ellipse", { cx: 0, cy: -22, rx: 7, ry: 5, transform: "rotate(-20 0 -22)", fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1.3" }));
      headG.appendChild(svgEl("circle", { cx: -2, cy: -22, r: 3, fill: "#ef4444" }));

      // Animated fluffy brow + fierce bright eye (profile + 3/4 view toward right)
      headG.appendChild(svgEl("path", {
        d: "M10,-12 Q20,-18 30,-9",
        fill: "none",
        stroke: "#fef3c7",
        "stroke-width": "4.2",
        "stroke-linecap": "round"
      }));
      headG.appendChild(svgEl("ellipse", { cx: 22, cy: -6, rx: 6.2, ry: 5.5, fill: "#ffffff", stroke: "#7f1d1d", "stroke-width": "1.2" }));
      headG.appendChild(svgEl("circle", { cx: 24, cy: -6, r: 3.2, fill: "#0f172a" }));
      headG.appendChild(svgEl("circle", { cx: 25, cy: -7.4, r: 1.1, fill: "#ffffff" }));
      // Upper blinking eyelid curtain (animates smoothly on click without clipping!)
      headG.appendChild(svgEl("rect", { x: 15.5, y: -12, width: 13, height: 6.5, rx: 3, fill: "#dc2626", class: "part-lion-eyelid" }));

      // Bulbous green/gold snout bump
      headG.appendChild(svgEl("ellipse", { cx: 34, cy: 1, rx: 6.2, ry: 5.2, fill: "#10b981", stroke: goldTrim, "stroke-width": "1.5" }));
      headG.appendChild(svgEl("circle", { cx: 36, cy: 0, r: 1.5, fill: "#064e3b" }));

      // Hinged Lower Jaw + Beard (opens downward from x=12, y=10)
      const jawG = svgEl("g", { class: o.jawCls || "part-lion-jaw" });
      jawG.appendChild(svgEl("path", {
        d: "M8,8 Q24,10 36,7 Q34,20 20,21 Q8,20 8,8 Z",
        fill: "#dc2626",
        stroke: goldTrim,
        "stroke-width": "1.7"
      }));
      // Upper fangs & tongue
      jawG.appendChild(svgEl("polygon", { points: "22,8 25,13 28,8", fill: "#ffffff" }));
      jawG.appendChild(svgEl("polygon", { points: "29,8 32,12 34,8", fill: "#ffffff" }));
      // Silky white chin beard tufts
      jawG.appendChild(svgEl("path", {
        d: "M12,18 Q8,28 15,27 Q19,31 24,26 Q28,30 33,24",
        fill: "#fefce8",
        stroke: "#d97706",
        "stroke-width": "1.1"
      }));
      headG.appendChild(jawG);

      g.appendChild(bodyG);
      g.appendChild(headG);
      posG.appendChild(g);
      parent.appendChild(posG);
      return posG;
    }

    /* ============================================================
     * Card Actor 1: Vertical Foil-Embossed Red Envelope (直式燙金紅包袋)
     * True 3-layer physical depth:
     *   1. Open crimson back flap & dark inner pocket cavity
     *   2. Strictly centered upright banknote peeking a small strip out the opening
     *   3. Front crimson pocket wall + curved opening notch physically occluding lower 75%!
     * ============================================================ */
    function buildRedEnvelopeActor(ctx) {
      const uid = nextUid("lny_env");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 149, 40, 5.5);

      const envGrad = addLinearGrad(defs, `${uid}_env`, "0%", "0%", "100%", "100%", [
        ["0%", "#ef4444"],
        ["55%", "#dc2626"],
        ["100%", "#991b1b"]
      ]);
      const flapGrad = addLinearGrad(defs, `${uid}_flap`, "0%", "0%", "0%", "100%", [
        ["0%", "#b91c1c"],
        ["100%", "#7f1d1d"]
      ]);
      const goldGrad = addLinearGrad(defs, `${uid}_g`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["50%", "#facc15"],
        ["100%", "#d97706"]
      ]);
      const billGrad = addLinearGrad(defs, `${uid}_bill`, "0%", "0%", "100%", "100%", [
        ["0%", "#fffbeb"],
        ["55%", "#fef3c7"],
        ["100%", "#fde68a"]
      ]);

      const lunarYear = (ctx && ctx.lunarYear) || 2026;
      const zodiac = getZodiacForYear ? getZodiacForYear(lunarYear) : { zhChar: "福" };

      // Layer 1: Raised Open Back Flap + Dark Interior Pocket Wall (behind banknote!)
      const flapG = svgEl("g", { class: "part-envelope-flap" });
      flapG.appendChild(svgEl("path", {
        d: "M50,48 L50,37 Q90,19 130,37 L130,48 Z",
        fill: flapGrad,
        stroke: goldGrad,
        "stroke-width": "2"
      }));
      flapG.appendChild(svgEl("path", {
        d: "M54,44 Q90,26 126,44",
        fill: "none",
        stroke: "#fde047",
        "stroke-width": "1.1",
        opacity: "0.7"
      }));
      // Dark interior pocket shadow lining
      flapG.appendChild(svgEl("rect", {
        x: 52,
        y: 44,
        width: 76,
        height: 24,
        fill: "#450a0a"
      }));
      svg.appendChild(flapG);

      // Layer 2: Strictly Centered Festive Banknote / Lucky Cash Slip Peeking Only Small Top Strip!
      // Centered symmetrically at cx=90 (x=60..120 inside pocket x=50..130); lower 75% occluded by Layer 3!
      const cardG = svgEl("g", { class: "part-envelope-card" });
      cardG.appendChild(svgEl("rect", {
        x: 60,
        y: 34,
        width: 60,
        height: 54,
        rx: 3,
        fill: billGrad,
        stroke: "#d97706",
        "stroke-width": "1.6"
      }));
      // Crisp banknote inner guilloche frame & symmetric corner ornaments
      cardG.appendChild(svgEl("rect", {
        x: 64,
        y: 37.5,
        width: 52,
        height: 46,
        rx: 2,
        fill: "none",
        stroke: "#dc2626",
        "stroke-width": "1",
        opacity: "0.8"
      }));
      cardG.appendChild(svgEl("circle", { cx: 68, cy: 42, r: 2, fill: "#dc2626", opacity: "0.75" }));
      cardG.appendChild(svgEl("circle", { cx: 112, cy: 42, r: 2, fill: "#dc2626", opacity: "0.75" }));
      cardG.appendChild(svgEl("text", {
        x: 90,
        y: 46.5,
        "text-anchor": "middle",
        fill: "#b91c1c",
        "font-size": "10.5",
        "font-weight": "bold",
        "letter-spacing": "0.8"
      }, `${zodiac.zhChar}年大吉`));
      cardG.appendChild(svgEl("text", {
        x: 90,
        y: 62,
        "text-anchor": "middle",
        fill: "#b45309",
        "font-size": "11",
        "font-weight": "bold"
      }, "NT$ 1000"));
      svg.appendChild(cardG);

      // Layer 3: Front Crimson Pocket Wall w/ Curved Opening Notch (Physically Occludes Lower Banknote!)
      const envG = svgEl("g", { class: "part-envelope-body" });
      envG.appendChild(svgEl("path", {
        d: "M50,48 Q90,57 130,48 L130,138 Q130,145 123,145 L57,145 Q50,145 50,138 Z",
        fill: envGrad,
        stroke: goldGrad,
        "stroke-width": "2.4",
        "stroke-linejoin": "round"
      }));
      // Diagonal satin highlight on front face
      envG.appendChild(svgEl("path", {
        d: "M55,51 L108,54 L55,118 Z",
        fill: "#ffffff",
        opacity: "0.06"
      }));
      // Gold trim along curved pocket opening lip + subtle inner lip shadow
      envG.appendChild(svgEl("path", {
        d: "M51,48 Q90,57 129,48",
        fill: "none",
        stroke: "#fef08a",
        "stroke-width": "2",
        "stroke-linecap": "round"
      }));
      // Decorative foil border frame + all-4-corner classic fretwork motifs
      envG.appendChild(svgEl("rect", {
        x: 56,
        y: 62,
        width: 68,
        height: 76,
        rx: 5,
        fill: "none",
        stroke: "#fde047",
        "stroke-width": "1.2",
        opacity: "0.84"
      }));
      [[60, 66, 1, 1], [120, 66, -1, 1], [60, 134, 1, -1], [120, 134, -1, -1]].forEach(([fx, fy, sx, sy]) => {
        envG.appendChild(svgEl("path", {
          d: `M${fx},${fy + 7 * sy} L${fx},${fy} L${fx + 8 * sx},${fy}`,
          fill: "none",
          stroke: "#fef08a",
          "stroke-width": "1.4",
          opacity: "0.86"
        }));
      });
      // Zodiac mini clasp medallion centered on pocket lip
      envG.appendChild(svgEl("circle", { cx: 90, cy: 55, r: 6.5, fill: goldGrad, stroke: "#92400e", "stroke-width": "1.2" }));
      envG.appendChild(svgEl("text", { x: 90, y: 58.3, "text-anchor": "middle", fill: "#991b1b", "font-size": "8.5", "font-weight": "bold" }, zodiac.zhChar));
      // Silk red knot & tassel charm below pocket
      envG.appendChild(svgEl("line", { x1: 90, y1: 145, x2: 90, y2: 152, stroke: "#ef4444", "stroke-width": "2.4" }));
      envG.appendChild(svgEl("circle", { cx: 90, cy: 146, r: 3.4, fill: "#facc15", stroke: "#b45309", "stroke-width": "1" }));
      svg.appendChild(envG);

      // Embossed gold seal in front center
      const sealG = svgEl("g", { class: "part-envelope-seal" });
      sealG.appendChild(svgEl("circle", { cx: 90, cy: 100, r: 21, fill: goldGrad, stroke: "#92400e", "stroke-width": "1.6" }));
      sealG.appendChild(svgEl("circle", { cx: 90, cy: 100, r: 16.5, fill: "#b91c1c", stroke: "#fef08a", "stroke-width": "1.2" }));
      sealG.appendChild(svgEl("text", {
        x: 90,
        y: 107,
        "text-anchor": "middle",
        fill: "#fef08a",
        "font-size": "20",
        "font-weight": "bold"
      }, "福"));
      svg.appendChild(sealG);
      return svg;
    }

    /* ============================================================
     * Card Actor 2: Gold Ingot (元寶)
     * ============================================================ */
    function buildGoldIngotActor() {
      const uid = nextUid("lny_ing");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 144, 52, 8);

      const goldGrad = addLinearGrad(defs, `${uid}_gold`, "0%", "0%", "0%", "100%", [
        ["0%", "#fef08a"],
        ["52%", "#facc15"],
        ["100%", "#b45309"]
      ]);
      const darkGold = addLinearGrad(defs, `${uid}_dgold`, "0%", "0%", "100%", "100%", [
        ["0%", "#f59e0b"],
        ["100%", "#92400e"]
      ]);

      const ingotG = svgEl("g", { class: "part-ingot-main" });
      // Base fanned antique square-hole gold fortune coins tucked beneath Sycee boat
      [[52, 124, -14], [128, 124, 14]].forEach(([cx, cy, rot]) => {
        const cg = svgEl("g", { transform: `translate(${cx}, ${cy}) rotate(${rot})` });
        cg.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 12, fill: darkGold, stroke: "#78350f", "stroke-width": "1.4" }));
        cg.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 9.2, fill: "none", stroke: "#fef08a", "stroke-width": "1" }));
        cg.appendChild(svgEl("rect", { x: -3.2, y: -3.2, width: 6.4, height: 6.4, fill: "#78350f" }));
        ingotG.appendChild(cg);
      });
      // Sculpted volumetric 3D Sycee Gold Ingot lower body & upturned boat-wing bevel
      ingotG.appendChild(svgEl("path", {
        d: "M22,82 Q90,118 158,82 Q147,131 90,135 Q33,131 22,82 Z",
        fill: darkGold,
        stroke: "#78350f",
        "stroke-width": "2.2"
      }));
      ingotG.appendChild(svgEl("path", {
        d: "M22,82 Q40,59 61,72 Q90,89 119,72 Q140,59 158,82 Q90,110 22,82 Z",
        fill: goldGrad,
        stroke: "#92400e",
        "stroke-width": "2"
      }));
      // Recessed metallic rim highlight along curved tips
      ingotG.appendChild(svgEl("path", {
        d: "M29,82 Q44,67 60,76 M151,82 Q136,67 120,76",
        fill: "none",
        stroke: "#fef9c3",
        "stroke-width": "2.2",
        "stroke-linecap": "round",
        opacity: "0.78"
      }));
      // Raised oval crown dome w/ inner specular crescent & embossed emblem
      ingotG.appendChild(svgEl("ellipse", {
        cx: 90,
        cy: 75,
        rx: 29,
        ry: 16.5,
        fill: "#fde047",
        stroke: "#b45309",
        "stroke-width": "2"
      }));
      ingotG.appendChild(svgEl("ellipse", { cx: 83, cy: 69, rx: 13, ry: 5.5, fill: "#fef9c3", opacity: "0.82" }));
      ingotG.appendChild(svgEl("circle", { cx: 90, cy: 116, r: 12, fill: "#92400e", stroke: "#fde047", "stroke-width": "1.2", opacity: "0.85" }));
      ingotG.appendChild(svgEl("text", { x: 90, y: 120.5, "text-anchor": "middle", fill: "#fef08a", "font-size": "13", "font-weight": "bold" }, "財"));
      svg.appendChild(ingotG);

      [[40, 48], [142, 46], [90, 34]].forEach(([sx, sy], i) => {
        svg.appendChild(svgEl("polygon", {
          points: `${sx},${sy - 8} ${sx + 2.5},${sy - 2.5} ${sx + 8},${sy} ${sx + 2.5},${sy + 2.5} ${sx},${sy + 8} ${sx - 2.5},${sy + 2.5} ${sx - 8},${sy} ${sx - 2.5},${sy - 2.5}`,
          fill: "#fef08a",
          class: `part-sparkle-twinkle sparkle-${i}`
        }));
      });
      return svg;
    }

    /* ============================================================
     * Card Actor 3: Sculpted Southern Lion Dance (傳統南獅)
     * Uses shared appendSouthernLion for full parity with Top Parade!
     * ============================================================ */
    function buildLionDanceActor() {
      const uid = nextUid("lny_lion");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 144, 54, 8);
      appendSouthernLion(svg, defs, uid, {
        cx: 98,
        cy: 84,
        scale: 1.12,
        rootCls: "part-lion-whole",
        bodyCls: "part-lion-body",
        headCls: "part-lion-head",
        jawCls: "part-lion-jaw",
        legFrontCls: "part-lion-foot-a",
        legBackCls: "part-lion-foot-b"
      });
      return svg;
    }

    /* ============================================================
     * Card Actor 4: Crimson Silk Palace Lantern (大紅宮燈)
     * ============================================================ */
    function buildLanternActor() {
      const uid = nextUid("lny_lan");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 144, 34, 6);

      const lanGrad = addRadialGrad(defs, `${uid}_lan`, "50%", "42%", "52%", [
        ["0%", "#fef08a"],
        ["32%", "#ef4444"],
        ["100%", "#991b1b"]
      ]);

      const lanG = svgEl("g", { class: "part-lantern-sway" });
      lanG.appendChild(svgEl("line", { x1: 90, y1: 12, x2: 90, y2: 32, stroke: "#b45309", "stroke-width": "2.4" }));
      lanG.appendChild(svgEl("ellipse", { cx: 90, cy: 70, rx: 40, ry: 34, fill: lanGrad, stroke: "#7f1d1d", "stroke-width": "2" }));
      [-20, 0, 20].forEach((dx) => {
        lanG.appendChild(svgEl("path", {
          d: `M${90 + dx * 0.45},37 Q${90 + dx},70 ${90 + dx * 0.45},103`,
          fill: "none",
          stroke: "#facc15",
          "stroke-width": "1.6",
          opacity: "0.8"
        }));
      });
      lanG.appendChild(svgEl("rect", { x: 70, y: 31, width: 40, height: 8, rx: 3, fill: "#facc15", stroke: "#92400e", "stroke-width": "1.5" }));
      lanG.appendChild(svgEl("rect", { x: 70, y: 101, width: 40, height: 8, rx: 3, fill: "#facc15", stroke: "#92400e", "stroke-width": "1.5" }));
      lanG.appendChild(svgEl("circle", { cx: 90, cy: 70, r: 12, fill: "#991b1b", stroke: "#fde047", "stroke-width": "1.4" }));
      lanG.appendChild(svgEl("text", { x: 90, y: 74, "text-anchor": "middle", fill: "#fef08a", "font-size": "13", "font-weight": "bold" }, "春"));
      [-8, -3, 2, 7].forEach((tx) => {
        lanG.appendChild(svgEl("line", { x1: 90 + tx * 0.4, y1: 109, x2: 90 + tx, y2: 136, stroke: "#dc2626", "stroke-width": "2.2", "stroke-linecap": "round" }));
      });
      svg.appendChild(lanG);
      return svg;
    }

    /* ============================================================
     * Card Actor 5: Dignified Caishen (財神爺) - Rebuilt Proportions
     * Proportional stately head (rx=20, ry=19), Premier Winged Cap,
     * Flowing 5-strand beard, wide embroidered crimson robe,
     * Gong-shou arms cradling big gleaming gold Yuanbao!
     * ============================================================ */
    function buildCaishenActor() {
      const uid = nextUid("lny_cai");
      const svg = actorSvgRoot("0 0 180 156");
      const defs = svgEl("defs");
      svg.appendChild(defs);
      appendGroundShadow(svg, 90, 147, 44, 7);

      const robeGrad = addLinearGrad(defs, `${uid}_robe`, "0%", "0%", "100%", "100%", [
        ["0%", "#ef4444"],
        ["55%", "#dc2626"],
        ["100%", "#7f1d1d"]
      ]);
      const goldGrad = addLinearGrad(defs, `${uid}_gold`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["50%", "#facc15"],
        ["100%", "#b45309"]
      ]);

      const caishenG = svgEl("g", { class: "part-caishen-whole" });

      // Boots at base
      caishenG.appendChild(svgEl("ellipse", { cx: 74, cy: 141, rx: 11, ry: 5, fill: "#1e293b", stroke: "#fde047", "stroke-width": "1.2" }));
      caishenG.appendChild(svgEl("ellipse", { cx: 106, cy: 141, rx: 11, ry: 5, fill: "#1e293b", stroke: "#fde047", "stroke-width": "1.2" }));

      // Broad dignified Ming-style official dragon robe (y=74..139)
      caishenG.appendChild(svgEl("path", {
        d: "M54,78 Q90,72 126,78 L136,139 Q90,145 44,139 Z",
        fill: robeGrad,
        stroke: goldGrad,
        "stroke-width": "2.4"
      }));
      // Green jade front apron panel + gold crane/cloud scroll
      caishenG.appendChild(svgEl("path", {
        d: "M76,94 L104,94 L109,138 L71,138 Z",
        fill: "#0f766e",
        stroke: "#fde047",
        "stroke-width": "1.5"
      }));
      caishenG.appendChild(svgEl("circle", { cx: 90, cy: 118, r: 9, fill: "none", stroke: "#fef08a", "stroke-width": "1.3" }));
      caishenG.appendChild(svgEl("text", { x: 90, y: 122, "text-anchor": "middle", fill: "#fef08a", "font-size": "10", "font-weight": "bold" }, "吉"));
      // Jade & Gold Official Belt
      caishenG.appendChild(svgEl("rect", { x: 56, y: 92, width: 68, height: 8, rx: 3, fill: goldGrad, stroke: "#92400e", "stroke-width": "1.4" }));
      caishenG.appendChild(svgEl("rect", { x: 83, y: 90, width: 14, height: 12, rx: 3, fill: "#10b981", stroke: "#fef08a", "stroke-width": "1.4" }));

      // Ceremonial wide sleeves cradling gleaming gold Yuanbao (拱手捧元寶)
      const armsG = svgEl("g", { class: "part-caishen-arm" });
      armsG.appendChild(svgEl("path", { d: "M54,78 Q40,94 64,104 L74,92 Z", fill: "#b91c1c", stroke: goldGrad, "stroke-width": "1.8" }));
      armsG.appendChild(svgEl("path", { d: "M126,78 Q140,94 116,104 L106,92 Z", fill: "#b91c1c", stroke: goldGrad, "stroke-width": "1.8" }));
      armsG.appendChild(svgEl("circle", { cx: 67, cy: 96, r: 5.5, fill: "#fed7aa", stroke: "#9a3412", "stroke-width": "1" }));
      armsG.appendChild(svgEl("circle", { cx: 113, cy: 96, r: 5.5, fill: "#fed7aa", stroke: "#9a3412", "stroke-width": "1" }));
      const ingotG = svgEl("g", { class: "part-caishen-ingot" });
      ingotG.appendChild(svgEl("path", { d: "M64,95 Q90,113 116,95 Q110,114 90,116 Q70,114 64,95 Z", fill: goldGrad, stroke: "#92400e", "stroke-width": "1.6" }));
      ingotG.appendChild(svgEl("ellipse", { cx: 90, cy: 92, rx: 14, ry: 7.5, fill: "#fef08a", stroke: "#b45309", "stroke-width": "1.4" }));
      armsG.appendChild(ingotG);
      caishenG.appendChild(armsG);

      // Large Dignified Face (rx=21, ry=19) centered around y=56
      drawStylizedHead(caishenG, {
        cx: 90,
        cy: 56,
        rx: 21,
        ry: 19,
        skin: "#fed7aa",
        stroke: "#9a3412",
        happyEyes: true,
        withNeck: true,
        withSmile: true
      });
      // Bushy white-silver auspicious mustache & 5-strand flowing beard
      caishenG.appendChild(svgEl("path", { d: "M73,63 Q81,58 90,64 Q99,58 107,63", fill: "none", stroke: "#f8fafc", "stroke-width": "3.2", "stroke-linecap": "round" }));
      caishenG.appendChild(svgEl("path", {
        d: "M74,69 Q78,89 84,91 Q87,94 90,90 Q93,94 96,91 Q102,89 106,69 Q90,74 74,69 Z",
        fill: "#f8fafc",
        stroke: "#cbd5e1",
        "stroke-width": "1.1"
      }));

      // Ornate Winged Imperial Premier Crown (相爺官帽)
      caishenG.appendChild(svgEl("path", { d: "M65,42 Q90,26 115,42 L113,24 Q90,16 67,24 Z", fill: "#b91c1c", stroke: goldGrad, "stroke-width": "2" }));
      caishenG.appendChild(svgEl("rect", { x: 64, y: 37, width: 52, height: 8, rx: 3, fill: goldGrad, stroke: "#92400e", "stroke-width": "1.3" }));
      // Left & Right gold filigree wing fins
      caishenG.appendChild(svgEl("path", { d: "M65,34 Q42,27 36,36 Q48,43 65,40 Z", fill: goldGrad, stroke: "#92400e", "stroke-width": "1.5" }));
      caishenG.appendChild(svgEl("path", { d: "M115,34 Q138,27 144,36 Q132,43 115,40 Z", fill: goldGrad, stroke: "#92400e", "stroke-width": "1.5" }));
      // Center crown jade emblem
      caishenG.appendChild(svgEl("circle", { cx: 90, cy: 29, r: 5.5, fill: "#10b981", stroke: "#fef08a", "stroke-width": "1.6" }));

      svg.appendChild(caishenG);
      return svg;
    }

    /* ============================================================
     * Top Ambient Pass 1: Detailed Ceremonial Lion Dance Parade
     * Shares appendSouthernLion with Card Lion + detailed Tamer leading
     * IN FRONT (to the RIGHT when going LTR, automatically mirrored RTL)
     * ============================================================ */
    function buildLnyLionPassSvg() {
      const uid = nextUid("pass_lny");
      const svg = svgEl("svg", { viewBox: "0 0 280 86", class: "seasonal-sleigh-svg", "aria-hidden": "true" });
      const defs = svgEl("defs");
      svg.appendChild(defs);

      const goldGrad = addLinearGrad(defs, `${uid}_g`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["100%", "#d97706"]
      ]);

      // Sculpted Southern Lion behind Tamer (facing RIGHT toward Tamer's Pearl Ball)
      appendSouthernLion(svg, defs, uid, {
        cx: 98,
        cy: 42,
        scale: 0.78,
        rootCls: "part-parade-lion",
        bodyCls: "part-lion-body",
        headCls: "part-parade-head",
        jawCls: "part-parade-jaw",
        legFrontCls: "part-parade-leg-a",
        legBackCls: "part-parade-leg-b"
      });

      // Front Guiding Performer / Lion Tamer (引獅人, x=212, striding RIGHT leading Lion)
      const tamerG = svgEl("g", { class: "part-parade-tamer" });
      // Striding festive trousers & shoes
      tamerG.appendChild(svgEl("path", { d: "M204,56 L195,75 L202,77 L211,57 Z", fill: "#1e293b", class: "part-parade-leg-a" }));
      tamerG.appendChild(svgEl("path", { d: "M214,56 L222,74 L229,73 L221,55 Z", fill: "#334155", class: "part-parade-leg-b" }));
      tamerG.appendChild(svgEl("ellipse", { cx: 197, cy: 77, rx: 6, ry: 3, fill: "#dc2626" }));
      tamerG.appendChild(svgEl("ellipse", { cx: 226, cy: 74, rx: 6, ry: 3, fill: "#dc2626" }));

      // Martial crimson tunic + diagonal gold sash & belt
      tamerG.appendChild(svgEl("path", {
        d: "M198,35 L226,35 L229,58 L196,58 Z",
        fill: "#dc2626",
        stroke: goldGrad,
        "stroke-width": "1.6"
      }));
      tamerG.appendChild(svgEl("path", { d: "M200,36 L225,56", stroke: "#fde047", "stroke-width": "2.4" }));
      tamerG.appendChild(svgEl("rect", { x: 196, y: 50, width: 32, height: 4.5, rx: 2, fill: goldGrad }));

      // Rear hand waving folding silk fan, Front hand teasing Lion with Tasseled Pearl Ball
      const ballArmG = svgEl("g", { class: "part-tamer-ball-arm" });
      ballArmG.appendChild(svgEl("path", { d: "M200,39 L174,40", stroke: "#b91c1c", "stroke-width": "4.5", "stroke-linecap": "round" }));
      ballArmG.appendChild(svgEl("circle", { cx: 173, cy: 40, r: 3.5, fill: "#fed7aa" }));
      ballArmG.appendChild(svgEl("line", { x1: 172, y1: 40, x2: 158, y2: 43, stroke: "#92400e", "stroke-width": "1.6" }));
      ballArmG.appendChild(svgEl("circle", { cx: 156, cy: 44, r: 8.5, fill: "#f43f5e", stroke: "#fde047", "stroke-width": "1.8" }));
      ballArmG.appendChild(svgEl("path", { d: "M150,41 Q156,47 162,41 M151,48 Q156,42 161,48", fill: "none", stroke: "#fef08a", "stroke-width": "1.3" }));
      ballArmG.appendChild(svgEl("line", { x1: 156, y1: 52, x2: 156, y2: 61, stroke: "#f59e0b", "stroke-width": "2" }));
      tamerG.appendChild(ballArmG);

      tamerG.appendChild(svgEl("path", { d: "M225,38 L242,30", stroke: "#b91c1c", "stroke-width": "4", "stroke-linecap": "round" }));
      tamerG.appendChild(svgEl("path", { d: "M242,30 L258,20 Q262,32 250,39 Z", fill: "#fef08a", stroke: "#d97706", "stroke-width": "1.3" }));

      // Tamer Head + Festive Bandana
      drawStylizedHead(tamerG, {
        cx: 212,
        cy: 22,
        rx: 9.5,
        ry: 9.5,
        skin: "#fed7aa",
        stroke: "#7c2d12",
        withEars: false
      });
      tamerG.appendChild(svgEl("path", { d: "M202,19 Q212,11 222,19 L221,14 Q212,9 203,14 Z", fill: "#1e293b" }));
      tamerG.appendChild(svgEl("rect", { x: 202, y: 16, width: 20, height: 3.5, rx: 1.5, fill: "#ef4444", stroke: "#fde047", "stroke-width": "0.8" }));
      svg.appendChild(tamerG);

      return svg;
    }

    /* ============================================================
     * Outer Ambient Pass 2: Standalone LNY 10-Segment Firecracker String
     * Visual hierarchy below Spring Couplet (春/福):
     *   [Spring Couplet] -> [Air Gap] -> [Enlarged Diamond Header Plaque]
     *   -> [Visible Cord Gap] -> [10 Enlarged Cylindrical Firecrackers]
     * Uses separated posG/animG and mirrored L/R flourishes.
     * ============================================================ */
    function buildFirecrackerStringSvg(helpers, side, extra) {
      const uid = nextUid(`fc_${side || "l"}`);
      const isRight = side === "right";
      const zodiacObj = extra && extra.zodiac ? extra.zodiac : null;
      const zodiacChar = (zodiacObj && (zodiacObj.zhChar || zodiacObj.zhShort)) || (extra && extra.zodiacChar) || "馬";
      const stemBranch = (extra && extra.stemBranch) || "丙午";
      const lunarYearLabel = String((extra && extra.lunarYear) || 2026);
      const svg = svgEl("svg", {
        viewBox: "0 0 156 640",
        preserveAspectRatio: "xMidYMin meet",
        class: `seasonal-firecracker-svg ${isRight ? "is-mirror-right" : "is-mirror-left"}`,
        "aria-hidden": "true"
      });
      const defs = svgEl("defs");
      svg.appendChild(defs);

      const tubeGrad = addLinearGrad(defs, `${uid}_tube`, "0%", "0%", "100%", "0%", [
        ["0%", "#b91c1c"],
        ["35%", "#ef4444"],
        ["75%", "#dc2626"],
        ["100%", "#7f1d1d"]
      ]);
      const goldBand = addLinearGrad(defs, `${uid}_band`, "0%", "0%", "100%", "0%", [
        ["0%", "#f59e0b"],
        ["50%", "#fef08a"],
        ["100%", "#b45309"]
      ]);
      const plaqueGrad = addLinearGrad(defs, `${uid}_plaque`, "0%", "0%", "100%", "100%", [
        ["0%", "#ef4444"],
        ["52%", "#b91c1c"],
        ["100%", "#7f1d1d"]
      ]);

      // 1. Top gold suspension ring & tie (y = 2..14)
      svg.appendChild(svgEl("circle", { cx: 78, cy: 7, r: 5.5, fill: "none", stroke: "#facc15", "stroke-width": "2.8" }));
      svg.appendChild(svgEl("line", { x1: 78, y1: 11, x2: 78, y2: 16, stroke: goldBand, "stroke-width": "3" }));

      // 2. ENLARGED High-Contrast Zodiac & Sexagenary Diamond Header Plaque (~2x Couplet above)
      const plaqueGroup = svgEl("g", { class: "fc-plaque-group" });
      plaqueGroup.appendChild(svgEl("polygon", {
        points: "78,12 148,82 78,152 8,82",
        fill: plaqueGrad,
        stroke: goldBand,
        "stroke-width": "5",
        "stroke-linejoin": "round",
        class: "fc-knot-header fc-plaque-main"
      }));
      plaqueGroup.appendChild(svgEl("polygon", {
        points: "78,22 138,82 78,142 18,82",
        fill: "none",
        stroke: "#fef08a",
        "stroke-width": "2",
        opacity: "0.95"
      }));
      plaqueGroup.appendChild(svgEl("polygon", {
        points: "78,31 129,82 78,133 27,82",
        fill: "#7f1d1d",
        stroke: "#f59e0b",
        "stroke-width": "1.5",
        opacity: "0.94"
      }));
      // Inner gilded circular medallion behind main character with crisp spacing above/below
      plaqueGroup.appendChild(svgEl("circle", { cx: 78, cy: 84, r: 23.5, fill: "#991b1b", stroke: "#fde047", "stroke-width": "1.5", opacity: "0.94" }));
      [
        [78, 19],
        [141, 82],
        [78, 145],
        [15, 82]
      ].forEach(([bx, by]) => {
        plaqueGroup.appendChild(svgEl("circle", { cx: bx, cy: by, r: 4, fill: "#fef08a", stroke: "#92400e", "stroke-width": "1.2" }));
      });
      // Symmetrical yet subtly distinct L/R side charms (coin knot outer vs jade ruyi bell inner)
      const outerTipX = isRight ? 148 : 8;
      const innerTipX = isRight ? 8 : 148;
      plaqueGroup.appendChild(svgEl("path", {
        d: `M${outerTipX},82 Q${isRight ? 155 : 1},96 ${isRight ? 150 : 6},122`,
        fill: "none",
        stroke: "#f59e0b",
        "stroke-width": "2.4",
        "stroke-linecap": "round"
      }));
      plaqueGroup.appendChild(svgEl("circle", { cx: isRight ? 150 : 6, cy: 124, r: 5.5, fill: isRight ? "#10b981" : "#dc2626", stroke: "#facc15", "stroke-width": "1.6" }));
      plaqueGroup.appendChild(svgEl("line", { x1: innerTipX, y1: 82, x2: innerTipX, y2: 105, stroke: "#facc15", "stroke-width": "2", opacity: "0.82" }));
      plaqueGroup.appendChild(svgEl("circle", { cx: innerTipX, cy: 108, r: 3.4, fill: "#fde047" }));

      const topMicro = svgEl("text", {
        x: 78,
        y: 52,
        "text-anchor": "middle",
        fill: "#fef08a",
        "font-size": "11.5",
        "font-weight": "bold",
        "letter-spacing": "0.8"
      });
      topMicro.textContent = isRight ? `${stemBranch}年` : lunarYearLabel;
      plaqueGroup.appendChild(topMicro);

      const mainGlyph = svgEl("text", {
        x: 78,
        y: 96,
        "text-anchor": "middle",
        fill: "#fef9c3",
        "font-size": "40",
        "font-weight": "bold",
        "font-family": "\"Noto Serif TC\", \"Noto Sans TC\", serif"
      });
      mainGlyph.textContent = isRight ? "祥" : zodiacChar;
      plaqueGroup.appendChild(mainGlyph);

      const bottomMicro = svgEl("text", {
        x: 78,
        y: 121,
        "text-anchor": "middle",
        fill: "#fde047",
        "font-size": "10.5",
        "font-weight": "bold",
        "letter-spacing": "0.9"
      });
      bottomMicro.textContent = isRight ? "納福迎春" : "賀歲臨門";
      plaqueGroup.appendChild(bottomMicro);
      svg.appendChild(plaqueGroup);

      // 3. Clear suspension cord gap between plaque (y=150) and #10 firecracker (y=198)
      svg.appendChild(svgEl("line", {
        x1: 78,
        y1: 150,
        x2: 78,
        y2: 598,
        stroke: "#d97706",
        "stroke-width": "4",
        "stroke-dasharray": "7,2.5"
      }));
      svg.appendChild(svgEl("circle", { cx: 78, cy: 164, r: 5.5, fill: goldBand, stroke: "#78350f", "stroke-width": "1.2" }));
      svg.appendChild(svgEl("circle", { cx: 78, cy: 179, r: 4, fill: "#dc2626", stroke: "#facc15", "stroke-width": "1.5" }));

      // Rising Fuse Ember dot along main cord
      svg.appendChild(svgEl("circle", {
        cx: 78,
        cy: 585,
        r: 5.8,
        fill: "#fef08a",
        stroke: "#f97316",
        "stroke-width": "2.5",
        class: "fc-fuse-ember"
      }));

      // 4. ENLARGED 10 Staggered Cylindrical Firecrackers (Index 0 = Top #10 ... Index 9 = Bottom #1)
      const count = 10;
      for (let i = 0; i < count; i++) {
        const yCenter = 198 + i * 43;
        const onRight = isRight ? (i % 2 !== 0) : (i % 2 === 0);
        const cxTube = onRight ? 105 : 51;
        const angle = onRight ? -24 : 24;
        const orderFromBottom = count - i; // 1 = bottom-most ignites FIRST, 10 = top-most!

        const seg = svgEl("g", {
          class: `fc-seg fc-order-${orderFromBottom}`,
          "data-fc-order": String(orderFromBottom),
          "data-fc-y": String(yCenter)
        });
        const tubePos = svgEl("g", { transform: `translate(${cxTube}, ${yCenter}) rotate(${angle})` });
        const tube = svgEl("g", { class: "fc-body" });
        tube.appendChild(svgEl("line", {
          x1: onRight ? -27 : 27,
          y1: 0,
          x2: 0,
          y2: 0,
          stroke: "#b45309",
          "stroke-width": "2.6"
        }));
        // Crimped End Caps + Enlarged 3D Shaded Cylinder Barrel + Gold Foil Bands
        tube.appendChild(svgEl("rect", { x: -25, y: -6, width: 3.5, height: 12, rx: 1, fill: "#78350f" }));
        tube.appendChild(svgEl("rect", { x: 21.5, y: -6, width: 3.5, height: 12, rx: 1, fill: "#78350f" }));
        tube.appendChild(svgEl("rect", {
          x: -23,
          y: -9.5,
          width: 46,
          height: 19,
          rx: 5.5,
          fill: tubeGrad,
          stroke: "#7f1d1d",
          "stroke-width": "1.5"
        }));
        tube.appendChild(svgEl("rect", { x: -17, y: -9.5, width: 5, height: 19, fill: goldBand }));
        tube.appendChild(svgEl("rect", { x: 12, y: -9.5, width: 5, height: 19, fill: goldBand }));
        tube.appendChild(svgEl("line", { x1: -10, y1: -5, x2: 10, y2: -5, stroke: "#fecaca", "stroke-width": "2.2", opacity: "0.45", "stroke-linecap": "round" }));
        tube.appendChild(svgEl("line", { x1: -8, y1: 1, x2: 8, y2: 1, stroke: "#fef08a", "stroke-width": "1.5", opacity: "0.85" }));
        tube.appendChild(svgEl("circle", { cx: 0, cy: 1, r: 2.6, fill: "#fde047", opacity: "0.9" }));
        tubePos.appendChild(tube);
        seg.appendChild(tubePos);

        // Multi-Layer Realistic Pyrotechnic Burst Group (Radial Sparks, Billowing Smoke & Shredded Red/Gold Paper)
        const burst = svgEl("g", { class: "fc-burst" });
        burst.appendChild(svgEl("circle", {
          cx: cxTube - 4,
          cy: yCenter - 2,
          r: 22,
          fill: "rgba(226, 232, 240, 0.56)",
          class: "fc-smoke"
        }));
        burst.appendChild(svgEl("circle", {
          cx: cxTube + 6,
          cy: yCenter - 5,
          r: 17,
          fill: "rgba(203, 213, 225, 0.48)",
          class: "fc-smoke"
        }));
        burst.appendChild(svgEl("polygon", {
          points: `${cxTube},${yCenter - 28} ${cxTube + 7},${yCenter - 7} ${cxTube + 28},${yCenter} ${cxTube + 7},${yCenter + 7} ${cxTube},${yCenter + 28} ${cxTube - 7},${yCenter + 7} ${cxTube - 28},${yCenter} ${cxTube - 7},${yCenter - 7}`,
          fill: "#fb923c",
          stroke: "#fef08a",
          "stroke-width": "2",
          class: "fc-flash"
        }));
        // Outer radial spark rays + ember dots
        [[-22, -16], [22, -14], [-24, 14], [24, 15]].forEach(([sx, sy]) => {
          burst.appendChild(svgEl("line", {
            x1: cxTube + sx * 0.35,
            y1: yCenter + sy * 0.35,
            x2: cxTube + sx,
            y2: yCenter + sy,
            stroke: "#fde047",
            "stroke-width": "2.1",
            "stroke-linecap": "round",
            class: "fc-flash"
          }));
        });
        burst.appendChild(svgEl("circle", { cx: cxTube, cy: yCenter, r: 9, fill: "#ffffff" }));
        [
          [-22, -14, "#ef4444", -25],
          [22, -12, "#dc2626", 30],
          [-19, 17, "#facc15", 45],
          [20, 16, "#ef4444", -40],
          [-6, -24, "#fde047", 15],
          [8, 22, "#b91c1c", -55]
        ].forEach(([dx, dy, col, rot]) => {
          burst.appendChild(svgEl("rect", {
            x: cxTube + dx - 4,
            y: yCenter + dy - 2.5,
            width: 8.5,
            height: 5,
            rx: 1,
            transform: `rotate(${rot} ${cxTube + dx} ${yCenter + dy})`,
            fill: col,
            class: "fc-confetti"
          }));
        });
        seg.appendChild(burst);
        svg.appendChild(seg);
      }

      // Red tassel knot tail at base (below y=598)
      svg.appendChild(svgEl("ellipse", { cx: 78, cy: 604, rx: 9, ry: 5.5, fill: goldBand, stroke: "#92400e", "stroke-width": "1.4" }));
      [-9, -3, 3, 9].forEach((tx) => {
        svg.appendChild(svgEl("line", { x1: 78 + tx * 0.45, y1: 609, x2: 78 + tx, y2: 636, stroke: "#dc2626", "stroke-width": "2.8", "stroke-linecap": "round" }));
      });
      return svg;
    }

    /* ============================================================
     * Complete 12 Chinese Zodiac Illustrations (鼠牛虎兔龍蛇馬羊猴雞狗豬)
     * Each rendered inside viewBox="0 0 180 156" w/ species anatomy
     * & interactive animated subgroups (.part-zodiac-body/head/limb/tail)
     * ============================================================ */
    function buildZodiacSvgById(zodiacId, ctx) {
      const id = zodiacId || "horse";
      const uid = nextUid(`zod_${id}`);
      const isCompact = Boolean(ctx && ctx.compact);
      const svg = actorSvgRoot("0 0 180 156", isCompact ? "seasonal-zodiac-mini-svg" : "scene-primary-svg");
      svg.setAttribute("data-zodiac-actor", id);
      const defs = svgEl("defs");
      svg.appendChild(defs);
      if (!isCompact) appendGroundShadow(svg, 90, 146, 48, 7);

      const goldAccent = addLinearGrad(defs, `${uid}_ga`, "0%", "0%", "100%", "100%", [
        ["0%", "#fef08a"],
        ["55%", "#facc15"],
        ["100%", "#b45309"]
      ]);

      const drawCuteEye = (parent, ex, ey, r) => {
        parent.appendChild(svgEl("circle", { cx: ex, cy: ey, r: r || 3, fill: "#0f172a" }));
        parent.appendChild(svgEl("circle", { cx: ex - (r || 3) * 0.28, cy: ey - (r || 3) * 0.28, r: (r || 3) * 0.36, fill: "#ffffff" }));
      };

      const bodyG = svgEl("g", { class: "part-zodiac-body" });

      if (id === "rat") {
        // Long curling pink tail
        bodyG.appendChild(svgEl("path", { d: "M126,122 Q156,114 148,88 Q144,76 154,72", fill: "none", stroke: "#f9a8d4", "stroke-width": "4.5", "stroke-linecap": "round", class: "part-zodiac-tail" }));
        // Plump silver-slate body + cream belly
        bodyG.appendChild(svgEl("ellipse", { cx: 92, cy: 108, rx: 32, ry: 28, fill: "#94a3b8", stroke: "#475569", "stroke-width": "1.8" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 112, rx: 20, ry: 18, fill: "#f1f5f9" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        // Big rounded pink-lined mouse ears
        headG.appendChild(svgEl("circle", { cx: 64, cy: 48, r: 17, fill: "#94a3b8", stroke: "#475569", "stroke-width": "1.6" }));
        headG.appendChild(svgEl("circle", { cx: 64, cy: 48, r: 10.5, fill: "#fbcfe8" }));
        headG.appendChild(svgEl("circle", { cx: 114, cy: 48, r: 17, fill: "#94a3b8", stroke: "#475569", "stroke-width": "1.6" }));
        headG.appendChild(svgEl("circle", { cx: 114, cy: 48, r: 10.5, fill: "#fbcfe8" }));
        headG.appendChild(svgEl("ellipse", { cx: 89, cy: 68, rx: 24, ry: 20, fill: "#cbd5e1", stroke: "#475569", "stroke-width": "1.6" }));
        drawCuteEye(headG, 79, 64, 3.2);
        drawCuteEye(headG, 99, 64, 3.2);
        headG.appendChild(svgEl("ellipse", { cx: 89, cy: 73, rx: 4, ry: 2.8, fill: "#fb7185" }));
        headG.appendChild(svgEl("path", { d: "M60,72 L74,73 M60,78 L75,76 M118,72 L104,73 M118,78 L103,76", stroke: "#475569", "stroke-width": "1.3", "stroke-linecap": "round" }));
        bodyG.appendChild(headG);
        // Holding shiny mini gold ingot
        bodyG.appendChild(svgEl("path", { d: "M73,102 Q89,115 105,102 Q100,115 89,116 Q78,115 73,102 Z", fill: goldAccent, stroke: "#92400e", "stroke-width": "1.3", class: "part-zodiac-prop" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 74, cy: 104, rx: 6, ry: 4.5, fill: "#f9a8d4" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 104, cy: 104, rx: 6, ry: 4.5, fill: "#f9a8d4" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 76, cy: 136, rx: 10, ry: 4.5, fill: "#f9a8d4" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 104, cy: 136, rx: 10, ry: 4.5, fill: "#f9a8d4" }));
      } else if (id === "ox") {
        // Golden-brown sturdy ox body, swishing tail & hooves
        bodyG.appendChild(svgEl("path", { d: "M128,108 Q146,112 142,130", fill: "none", stroke: "#78350f", "stroke-width": "3.2", "stroke-linecap": "round", class: "part-zodiac-tail" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 92, cy: 106, rx: 38, ry: 28, fill: "#b45309", stroke: "#78350f", "stroke-width": "1.8" }));
        [[70, 134], [84, 136], [104, 136], [116, 134]].forEach(([lx, ly]) => {
          bodyG.appendChild(svgEl("rect", { x: lx - 5, y: 118, width: 10, height: 19, rx: 3, fill: "#92400e" }));
          bodyG.appendChild(svgEl("ellipse", { cx: lx, cy: ly + 2, rx: 6, ry: 3, fill: "#1e293b" }));
        });
        // Red neck collar + gold bell
        bodyG.appendChild(svgEl("path", { d: "M68,84 Q90,94 112,84", fill: "none", stroke: "#dc2626", "stroke-width": "5", "stroke-linecap": "round" }));
        bodyG.appendChild(svgEl("circle", { cx: 90, cy: 93, r: 5, fill: goldAccent, stroke: "#92400e", "stroke-width": "1.1" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        // Broad sweeping cream bull horns
        headG.appendChild(svgEl("path", { d: "M64,50 Q42,40 48,22 Q56,36 72,42 Z", fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("path", { d: "M116,50 Q138,40 132,22 Q124,36 108,42 Z", fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 62, rx: 28, ry: 23, fill: "#b45309", stroke: "#78350f", "stroke-width": "1.8" }));
        drawCuteEye(headG, 76, 56, 3.2);
        drawCuteEye(headG, 104, 56, 3.2);
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 73, rx: 16, ry: 10, fill: "#fed7aa", stroke: "#c2410c", "stroke-width": "1.2" }));
        headG.appendChild(svgEl("circle", { cx: 90, cy: 82, r: 5.5, fill: "none", stroke: "#facc15", "stroke-width": "2.4" }));
        bodyG.appendChild(headG);
      } else if (id === "tiger") {
        // Striped tail
        bodyG.appendChild(svgEl("path", { d: "M124,118 Q154,108 148,80", fill: "none", stroke: "#f59e0b", "stroke-width": "6", "stroke-linecap": "round", class: "part-zodiac-tail" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 108, rx: 32, ry: 27, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.8" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 112, rx: 18, ry: 20, fill: "#fef3c7" }));
        // Chest stripes
        [-14, 14].forEach((dx) => {
          bodyG.appendChild(svgEl("line", { x1: 90 + dx * 0.7, y1: 96, x2: 90 + dx * 1.4, y2: 102, stroke: "#1e293b", "stroke-width": "3", "stroke-linecap": "round" }));
        });
        bodyG.appendChild(svgEl("ellipse", { cx: 74, cy: 136, rx: 10, ry: 6, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.3" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 106, cy: 136, rx: 10, ry: 6, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.3" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("circle", { cx: 64, cy: 40, r: 9.5, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("circle", { cx: 116, cy: 40, r: 9.5, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 62, rx: 28, ry: 24, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.8" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 71, rx: 14, ry: 10, fill: "#fefce8" }));
        // Forehead "王" Tiger markings!
        headG.appendChild(svgEl("path", { d: "M82,45 H98 M84,50 H96 M82,55 H98 M90,45 V55", stroke: "#1e293b", "stroke-width": "2.4", "stroke-linecap": "round" }));
        drawCuteEye(headG, 76, 60, 3.2);
        drawCuteEye(headG, 104, 60, 3.2);
        headG.appendChild(svgEl("polygon", { points: "86,67 94,67 90,72", fill: "#fb7185" }));
        bodyG.appendChild(headG);
      } else if (id === "rabbit") {
        bodyG.appendChild(svgEl("circle", { cx: 124, cy: 120, r: 9, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.3", class: "part-zodiac-tail" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 110, rx: 28, ry: 27, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.8" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 114, rx: 16, ry: 18, fill: "#fef2f2" }));
        // Festive red capelet collar
        bodyG.appendChild(svgEl("path", { d: "M66,88 Q90,104 114,88 L108,82 Q90,90 72,82 Z", fill: "#dc2626", stroke: "#facc15", "stroke-width": "1.4" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("ellipse", { cx: 74, cy: 30, rx: 7.5, ry: 22, transform: "rotate(-10 74 30)", fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("ellipse", { cx: 74, cy: 31, rx: 3.8, ry: 14, transform: "rotate(-10 74 31)", fill: "#fda4af" }));
        headG.appendChild(svgEl("ellipse", { cx: 106, cy: 30, rx: 7.5, ry: 22, transform: "rotate(10 106 30)", fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("ellipse", { cx: 106, cy: 31, rx: 3.8, ry: 14, transform: "rotate(10 106 31)", fill: "#fda4af" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 66, rx: 23, ry: 20, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.7" }));
        drawCuteEye(headG, 80, 63, 3.2);
        drawCuteEye(headG, 100, 63, 3.2);
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 70, rx: 3, ry: 2, fill: "#f43f5e" }));
        bodyG.appendChild(headG);
        // Holding spring plum blossom branch
        bodyG.appendChild(svgEl("path", { d: "M108,112 L134,90", stroke: "#78350f", "stroke-width": "2.6", "stroke-linecap": "round", class: "part-zodiac-prop" }));
        bodyG.appendChild(svgEl("circle", { cx: 134, cy: 89, r: 5.5, fill: "#f43f5e", class: "part-zodiac-prop" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 74, cy: 136, rx: 10, ry: 5, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.2" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 106, cy: 136, rx: 10, ry: 5, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": "1.2" }));
      } else if (id === "dragon") {
        // Swirling golden-crimson Eastern Cloud Dragon + glowing Dragon Pearl!
        bodyG.appendChild(svgEl("path", {
          d: "M138,118 Q154,96 130,84 Q102,74 114,56 Q128,44 108,34 Q68,26 52,58 Q36,96 68,124 Q98,142 134,126 Z",
          fill: "none",
          stroke: "#dc2626",
          "stroke-width": "16",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }));
        bodyG.appendChild(svgEl("path", {
          d: "M138,118 Q154,96 130,84 Q102,74 114,56 Q128,44 108,34 Q68,26 52,58 Q36,96 68,124 Q98,142 134,126",
          fill: "none",
          stroke: "#facc15",
          "stroke-width": "6",
          "stroke-dasharray": "5 7",
          "stroke-linecap": "round"
        }));
        // Glowing Floating Dragon Pearl
        bodyG.appendChild(svgEl("circle", { cx: 136, cy: 62, r: 12, fill: "#fef08a", opacity: "0.45", class: "part-zodiac-prop" }));
        bodyG.appendChild(svgEl("circle", { cx: 136, cy: 62, r: 7.5, fill: "#fde047", stroke: "#f59e0b", "stroke-width": "1.5", class: "part-zodiac-prop" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        // Dragon antlers & flared green/gold mane
        headG.appendChild(svgEl("path", { d: "M64,34 L52,16 M58,24 L48,22 M84,32 L92,14 M88,22 L98,20", stroke: "#facc15", "stroke-width": "2.8", "stroke-linecap": "round" }));
        headG.appendChild(svgEl("ellipse", { cx: 74, cy: 48, rx: 22, ry: 17, fill: "#ef4444", stroke: "#facc15", "stroke-width": "2" }));
        headG.appendChild(svgEl("ellipse", { cx: 88, cy: 52, rx: 11, ry: 8, fill: "#f59e0b", stroke: "#fde047", "stroke-width": "1.3" }));
        drawCuteEye(headG, 69, 44, 3);
        headG.appendChild(svgEl("path", { d: "M84,56 Q104,58 106,68", fill: "none", stroke: "#fef08a", "stroke-width": "2" }));
        bodyG.appendChild(headG);
      } else if (id === "snake") {
        // S-coiled emerald-jade & gold festive Snake (2025!)
        bodyG.appendChild(svgEl("path", {
          d: "M50,132 Q128,136 122,112 Q116,92 68,94 Q42,96 50,74 Q58,54 88,54",
          fill: "none",
          stroke: "#16a34a",
          "stroke-width": "20",
          "stroke-linecap": "round"
        }));
        bodyG.appendChild(svgEl("path", {
          d: "M50,132 Q128,136 122,112 Q116,92 68,94 Q42,96 50,74 Q58,54 88,54",
          fill: "none",
          stroke: "#fde047",
          "stroke-width": "6",
          "stroke-dasharray": "6 8",
          "stroke-linecap": "round"
        }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("ellipse", { cx: 96, cy: 52, rx: 22, ry: 16, fill: "#22c55e", stroke: "#15803d", "stroke-width": "1.8" }));
        // Tiny golden lucky crown
        headG.appendChild(svgEl("polygon", { points: "84,38 90,28 96,36 102,28 108,38", fill: goldAccent, stroke: "#92400e", "stroke-width": "1.2" }));
        drawCuteEye(headG, 89, 50, 3.2);
        drawCuteEye(headG, 106, 50, 3.2);
        headG.appendChild(svgEl("circle", { cx: 83, cy: 56, r: 3, fill: "#fda4af", opacity: "0.7" }));
        headG.appendChild(svgEl("path", { d: "M118,54 L128,53 L132,49 M128,53 L132,57", fill: "none", stroke: "#ef4444", "stroke-width": "1.8", "stroke-linecap": "round", class: "part-zodiac-prop" }));
        bodyG.appendChild(headG);
      } else if (id === "horse") {
        // Proud galloping chestnut-red Horse w/ flowing golden mane (2026!)
        bodyG.appendChild(svgEl("path", { d: "M42,84 Q16,74 18,104 Q24,112 38,98 Z", fill: goldAccent, stroke: "#92400e", "stroke-width": "1.4", class: "part-zodiac-tail" }));
        // Hind & front galloping articulated legs
        const hind = svgEl("g", { class: "part-zodiac-limb-b" });
        hind.appendChild(svgEl("path", { d: "M52,102 L42,138 L50,139 L62,106 Z", fill: "#991b1b" }));
        hind.appendChild(svgEl("ellipse", { cx: 46, cy: 139, rx: 5, ry: 2.8, fill: "#1e293b" }));
        hind.appendChild(svgEl("path", { d: "M64,104 L60,138 L68,138 L74,104 Z", fill: "#b91c1c" }));
        hind.appendChild(svgEl("ellipse", { cx: 64, cy: 139, rx: 5, ry: 2.8, fill: "#1e293b" }));
        bodyG.appendChild(hind);

        const front = svgEl("g", { class: "part-zodiac-limb" });
        front.appendChild(svgEl("path", { d: "M100,102 L106,138 L114,138 L110,100 Z", fill: "#991b1b" }));
        front.appendChild(svgEl("ellipse", { cx: 110, cy: 139, rx: 5, ry: 2.8, fill: "#1e293b" }));
        front.appendChild(svgEl("path", { d: "M108,96 Q128,92 138,116 L130,120 Q120,104 104,104 Z", fill: "#dc2626" }));
        front.appendChild(svgEl("ellipse", { cx: 135, cy: 118, rx: 5, ry: 2.8, fill: "#1e293b" }));
        bodyG.appendChild(front);

        // Sleek chest & golden embroidered saddle cloth
        bodyG.appendChild(svgEl("ellipse", { cx: 82, cy: 94, rx: 38, ry: 20, fill: "#b91c1c", stroke: "#7f1d1d", "stroke-width": "1.6" }));
        bodyG.appendChild(svgEl("path", { d: "M64,78 Q84,84 100,78 L96,102 Q82,106 68,102 Z", fill: "#dc2626", stroke: goldAccent, "stroke-width": "2" }));

        const headG = svgEl("g", { class: "part-zodiac-head" });
        // Flowing golden mane along arched neck
        headG.appendChild(svgEl("path", { d: "M96,76 Q86,44 108,24 Q108,42 114,52", fill: goldAccent, stroke: "#b45309", "stroke-width": "1.4" }));
        headG.appendChild(svgEl("path", { d: "M94,86 L108,42 L126,48 L114,94 Z", fill: "#b91c1c", stroke: "#7f1d1d", "stroke-width": "1.4" }));
        // Noble head facing RIGHT w/ white forehead blaze & golden bridle bell
        headG.appendChild(svgEl("ellipse", { cx: 125, cy: 44, rx: 19, ry: 12.5, transform: "rotate(18 125 44)", fill: "#dc2626", stroke: "#7f1d1d", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("polygon", { points: "110,33 116,18 122,32", fill: "#b91c1c", stroke: "#7f1d1d", "stroke-width": "1.2" }));
        headG.appendChild(svgEl("path", { d: "M122,35 Q134,42 140,48", fill: "none", stroke: "#ffffff", "stroke-width": "3", "stroke-linecap": "round" }));
        headG.appendChild(svgEl("circle", { cx: 121, cy: 40, r: 2.8, fill: "#0f172a" }));
        headG.appendChild(svgEl("circle", { cx: 121.8, cy: 39, r: 1, fill: "#ffffff" }));
        headG.appendChild(svgEl("circle", { cx: 112, cy: 70, r: 5.5, fill: goldAccent, stroke: "#92400e", "stroke-width": "1.3" }));
        bodyG.appendChild(headG);
      } else if (id === "goat") {
        // Fluffy cream-white woolen Goat w/ golden curled horns (2027!)
        bodyG.appendChild(svgEl("circle", { cx: 90, cy: 108, r: 30, fill: "#fffbeb", stroke: "#cbd5e1", "stroke-width": "1.6" }));
        bodyG.appendChild(svgEl("circle", { cx: 66, cy: 106, r: 15, fill: "#fefce8" }));
        bodyG.appendChild(svgEl("circle", { cx: 114, cy: 106, r: 15, fill: "#fefce8" }));
        bodyG.appendChild(svgEl("rect", { x: 70, y: 124, width: 9, height: 18, rx: 3, fill: "#fde68a" }));
        bodyG.appendChild(svgEl("rect", { x: 101, y: 124, width: 9, height: 18, rx: 3, fill: "#fde68a" }));
        bodyG.appendChild(svgEl("path", { d: "M70,84 Q90,94 110,84", fill: "none", stroke: "#dc2626", "stroke-width": "4.5", "stroke-linecap": "round" }));
        bodyG.appendChild(svgEl("circle", { cx: 90, cy: 92, r: 4.8, fill: goldAccent }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("path", { d: "M68,42 Q46,24 54,48", fill: "none", stroke: "#f59e0b", "stroke-width": "6.5", "stroke-linecap": "round" }));
        headG.appendChild(svgEl("path", { d: "M112,42 Q134,24 126,48", fill: "none", stroke: "#f59e0b", "stroke-width": "6.5", "stroke-linecap": "round" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 60, rx: 22, ry: 20, fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1.5" }));
        headG.appendChild(svgEl("circle", { cx: 90, cy: 38, r: 12, fill: "#ffffff" }));
        drawCuteEye(headG, 80, 58, 3);
        drawCuteEye(headG, 100, 58, 3);
        headG.appendChild(svgEl("path", { d: "M85,78 L90,88 L95,78 Z", fill: "#ffffff" }));
        bodyG.appendChild(headG);
      } else if (id === "monkey") {
        // Agile golden Monkey in crimson vest holding pink Longevity Peach (2028!)
        bodyG.appendChild(svgEl("path", { d: "M118,120 Q152,110 144,68 Q138,52 128,62", fill: "none", stroke: "#b45309", "stroke-width": "5", "stroke-linecap": "round", class: "part-zodiac-tail" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 108, rx: 26, ry: 28, fill: "#d97706", stroke: "#92400e", "stroke-width": "1.6" }));
        bodyG.appendChild(svgEl("path", { d: "M70,92 L110,92 L112,124 L68,124 Z", fill: "#dc2626", stroke: goldAccent, "stroke-width": "1.6" }));
        bodyG.appendChild(svgEl("circle", { cx: 90, cy: 108, r: 9, fill: "#991b1b", stroke: "#fde047", "stroke-width": "1.2" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 74, cy: 136, rx: 9, ry: 5, fill: "#fed7aa" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 106, cy: 136, rx: 9, ry: 5, fill: "#fed7aa" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("circle", { cx: 59, cy: 56, r: 10, fill: "#d97706", stroke: "#92400e", "stroke-width": "1.3" }));
        headG.appendChild(svgEl("circle", { cx: 59, cy: 56, r: 5.5, fill: "#fed7aa" }));
        headG.appendChild(svgEl("circle", { cx: 121, cy: 56, r: 10, fill: "#d97706", stroke: "#92400e", "stroke-width": "1.3" }));
        headG.appendChild(svgEl("circle", { cx: 121, cy: 56, r: 5.5, fill: "#fed7aa" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 58, rx: 25, ry: 22, fill: "#d97706", stroke: "#92400e", "stroke-width": "1.6" }));
        headG.appendChild(svgEl("path", { d: "M72,56 Q90,46 108,56 Q112,76 90,78 Q68,76 72,56 Z", fill: "#fed7aa" }));
        drawCuteEye(headG, 80, 56, 3);
        drawCuteEye(headG, 100, 56, 3);
        headG.appendChild(svgEl("path", { d: "M82,68 Q90,73 98,68", fill: "none", stroke: "#9a3412", "stroke-width": "1.5", "stroke-linecap": "round" }));
        bodyG.appendChild(headG);
        // Giant Longevity Peach held cheerfully
        bodyG.appendChild(svgEl("path", { d: "M90,84 Q72,72 74,94 Q80,108 90,110 Q100,108 106,94 Q108,72 90,84 Z", fill: "#fb7185", stroke: "#e11d48", "stroke-width": "1.4", class: "part-zodiac-prop" }));
      } else if (id === "rooster") {
        // Multi-plumed Dawn Rooster w/ crimson comb & fanning tail feathers
        const tail = svgEl("g", { class: "part-zodiac-tail" });
        [["#0f766e", -22], ["#0284c7", -8], ["#dc2626", 8]].forEach(([c, dy]) => {
          tail.appendChild(svgEl("path", { d: `M66,94 Q34,${62 + dy} 28,${86 + dy} Q48,${88 + dy} 68,104 Z`, fill: c, stroke: "#1e293b", "stroke-width": "1" }));
        });
        bodyG.appendChild(tail);
        bodyG.appendChild(svgEl("ellipse", { cx: 92, cy: 102, rx: 30, ry: 26, fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1.8" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 88, cy: 102, rx: 18, ry: 12, fill: "#f59e0b", class: "part-zodiac-limb" }));
        bodyG.appendChild(svgEl("path", { d: "M84,126 L84,140 M98,126 L98,140", stroke: "#d97706", "stroke-width": "3.5", "stroke-linecap": "round" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("path", { d: "M96,30 Q102,16 110,24 Q118,16 122,28 Q128,22 126,34 Z", fill: "#dc2626" }));
        headG.appendChild(svgEl("circle", { cx: 112, cy: 48, r: 18, fill: "#fef3c7", stroke: "#d97706", "stroke-width": "1.6" }));
        headG.appendChild(svgEl("polygon", { points: "128,44 142,49 128,54", fill: "#f59e0b" }));
        headG.appendChild(svgEl("ellipse", { cx: 124, cy: 59, rx: 5, ry: 7, fill: "#dc2626" }));
        drawCuteEye(headG, 117, 45, 2.8);
        bodyG.appendChild(headG);
      } else if (id === "dog") {
        // Golden loyal Shiba Inu w/ curled tail & festive red collar scarf
        bodyG.appendChild(svgEl("path", { d: "M122,118 Q148,102 138,76 Q128,72 130,86", fill: "none", stroke: "#f59e0b", "stroke-width": "9", "stroke-linecap": "round", class: "part-zodiac-tail" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 108, rx: 30, ry: 27, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.6" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 112, rx: 18, ry: 20, fill: "#fffbeb" }));
        bodyG.appendChild(svgEl("path", { d: "M64,84 Q90,96 116,84 L110,96 Q90,104 70,96 Z", fill: "#dc2626", stroke: goldAccent, "stroke-width": "1.4" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 74, cy: 135, rx: 9, ry: 5, fill: "#fffbeb", stroke: "#d97706", "stroke-width": "1.2" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 106, cy: 135, rx: 9, ry: 5, fill: "#fffbeb", stroke: "#d97706", "stroke-width": "1.2" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("polygon", { points: "63,46 69,20 82,38", fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.4" }));
        headG.appendChild(svgEl("polygon", { points: "117,46 111,20 98,38", fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.4" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 58, rx: 26, ry: 22, fill: "#f59e0b", stroke: "#b45309", "stroke-width": "1.6" }));
        headG.appendChild(svgEl("path", { d: "M66,62 Q90,52 114,62 Q112,80 90,80 Q68,80 66,62 Z", fill: "#fffbeb" }));
        drawCuteEye(headG, 78, 55, 3);
        drawCuteEye(headG, 102, 55, 3);
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 65, rx: 4.5, ry: 3, fill: "#1e293b" }));
        headG.appendChild(svgEl("path", { d: "M84,71 Q90,76 96,71", fill: "none", stroke: "#7c2d12", "stroke-width": "1.5", "stroke-linecap": "round" }));
        bodyG.appendChild(headG);
      } else {
        // Plump rosy Fortune Piggy ("pig") w/ floppy ears, snout & lucky coin collar!
        bodyG.appendChild(svgEl("path", { d: "M128,110 Q144,104 140,94 Q134,94 140,104", fill: "none", stroke: "#fb7185", "stroke-width": "3.2", "stroke-linecap": "round", class: "part-zodiac-tail" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 90, cy: 106, rx: 36, ry: 30, fill: "#fda4af", stroke: "#e11d48", "stroke-width": "1.8" }));
        bodyG.appendChild(svgEl("circle", { cx: 90, cy: 96, r: 9, fill: goldAccent, stroke: "#92400e", "stroke-width": "1.3", class: "part-zodiac-prop" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 74, cy: 136, rx: 9, ry: 5, fill: "#e11d48" }));
        bodyG.appendChild(svgEl("ellipse", { cx: 106, cy: 136, rx: 9, ry: 5, fill: "#e11d48" }));
        const headG = svgEl("g", { class: "part-zodiac-head" });
        headG.appendChild(svgEl("ellipse", { cx: 63, cy: 42, rx: 11, ry: 7, transform: "rotate(-32 63 42)", fill: "#fb7185", stroke: "#be123c", "stroke-width": "1.4" }));
        headG.appendChild(svgEl("ellipse", { cx: 117, cy: 42, rx: 11, ry: 7, transform: "rotate(32 117 42)", fill: "#fb7185", stroke: "#be123c", "stroke-width": "1.4" }));
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 60, rx: 28, ry: 24, fill: "#fecdd3", stroke: "#e11d48", "stroke-width": "1.7" }));
        drawCuteEye(headG, 76, 54, 3);
        drawCuteEye(headG, 104, 54, 3);
        headG.appendChild(svgEl("ellipse", { cx: 90, cy: 67, rx: 12, ry: 8.5, fill: "#fb7185", stroke: "#be123c", "stroke-width": "1.3" }));
        headG.appendChild(svgEl("ellipse", { cx: 86, cy: 67, rx: 2.2, ry: 3.4, fill: "#881337" }));
        headG.appendChild(svgEl("ellipse", { cx: 94, cy: 67, rx: 2.2, ry: 3.4, fill: "#881337" }));
        bodyG.appendChild(headG);
      }

      svg.appendChild(bodyG);
      return svg;
    }

    const zodiacBuilders = {};
    ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"].forEach((zid) => {
      zodiacBuilders[zid] = (ctx) => buildZodiacSvgById(zid, ctx);
    });

    return {
      actorsByTheme: {
        lunar_new_year: {
          actors: [
            {
              id: "red_envelope",
              labels: { "zh-Hant": "新春紅包", en: "Red Envelope" },
              aria: { "zh-Hant": "打開新春紅包查看當年吉祥祝賀", en: "Open the Lunar New Year red envelope" },
              bubble: { "zh-Hant": "恭喜發財・紅包打開福氣來！", en: "Wishing you prosperity & good fortune!" },
              dynamicBlessings: RED_ENVELOPE_BLESSINGS,
              animClass: "anim-envelope",
              fxType: "gold-coin-pop",
              buildSvg: (ctx) => buildRedEnvelopeActor(ctx)
            },
            {
              id: "gold_ingot",
              labels: { "zh-Hant": "招財金元寶", en: "Gold Ingot" },
              aria: { "zh-Hant": "點擊金元寶祝賀財源廣進", en: "Tap the gold ingot for celebratory wishes" },
              bubble: { "zh-Hant": "金光閃閃・富足順心迎新歲！", en: "May abundance & joy brighten your year!" },
              animClass: "anim-ingot",
              fxType: "gold-coin-pop",
              buildSvg: () => buildGoldIngotActor()
            },
            {
              id: "lion_dance",
              labels: { "zh-Hant": "祥瑞舞獅", en: "Lion Dance" },
              aria: { "zh-Hant": "點擊舞獅觀看傳統南獅賀歲演出", en: "Tap the Southern Lion to dance" },
              bubble: { "zh-Hant": "祥獅獻瑞・瑞氣盈門萬象新！", en: "Auspicious Lion Dance brings joyful energy!" },
              animClass: "anim-lion",
              fxType: "confetti-pop",
              buildSvg: () => buildLionDanceActor()
            },
            {
              id: "lantern",
              labels: { "zh-Hant": "喜慶燈籠", en: "Red Lantern" },
              aria: { "zh-Hant": "點擊燈籠點亮新春紅光", en: "Light the festive crimson lantern" },
              bubble: { "zh-Hant": "張燈結綵・萬家燈火迎新年！", en: "Warm crimson lantern glow fills the night!" },
              animClass: "anim-lantern",
              fxType: "spark-star",
              buildSvg: () => buildLanternActor()
            },
            {
              id: "caishen",
              labels: { "zh-Hant": "財神送喜", en: "Caishen Blessing" },
              aria: { "zh-Hant": "點擊財神爺領取新年吉語", en: "Tap Caishen for auspicious New Year wishes" },
              bubble: { "zh-Hant": "恭喜發財・新春財源廣進！", en: "Prosperity & joyous blessings ahead!" },
              dynamicBlessings: CAISHEN_BLESSINGS,
              animClass: "anim-caishen",
              fxType: "gold-shower",
              buildSvg: () => buildCaishenActor()
            },
            {
              id: "annual_zodiac",
              labels: { "zh-Hant": "當年生肖守護星", en: "Annual Zodiac Spirit" },
              aria: { "zh-Hant": "點擊互動欣賞當年度生肖祝福", en: "Tap to interact with this year's Zodiac character" },
              bubble: { "zh-Hant": "吉祥生肖伴您迎接豐盛新年！", en: "Auspicious Zodiac blessings for a thriving year!" },
              animClass: "anim-zodiac-gallop",
              fxType: "gold-coin-pop",
              resolveDynamic(ctx) {
                const z = (ctx && ctx.zodiac) || getZodiacForYear((ctx && ctx.lunarYear) || 2026);
                return {
                  labels: { "zh-Hant": `${z.zhActor}（${z.zhTitle}）`, en: `${z.enActor} (${z.enTitle})` },
                  aria: { "zh-Hant": z.zhAria, en: z.enAria },
                  bubble: { "zh-Hant": z.zhWish, en: z.enWish },
                  animClass: z.animClass || "anim-zodiac-hop",
                  fxType: z.fxType || "gold-coin-pop"
                };
              },
              buildSvg: (ctx) => {
                const z = (ctx && ctx.zodiac) || getZodiacForYear((ctx && ctx.lunarYear) || 2026);
                return buildZodiacSvgById(z.id, ctx);
              }
            }
          ]
        }
      },
      ambientPasses: {
        lny_lion: buildLnyLionPassSvg,
        lny_firecracker: buildFirecrackerStringSvg
      },
      zodiacBuilders
    };
  }

  const mod = { id: "lunar", buildContent };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = mod;
  }
  if (globalScope) {
    globalScope.SEASONAL_ART_SUBMODULES = globalScope.SEASONAL_ART_SUBMODULES || [];
    globalScope.SEASONAL_ART_SUBMODULES.push(mod);
  }
})(typeof window !== "undefined" ? window : globalThis);

/* ==========================================================================
   agent-skills-sec-arch — Isometric Showcase Diagrams (3 Interactive Views)
   ========================================================================== */

(function (global) {
  "use strict";

  const TONES = {
    neutral: { top: "var(--slabT)", left: "var(--slabS)", right: "var(--line)" },
    green: { top: "var(--green-soft)", left: "var(--green)", right: "var(--green-border)" },
    vio: { top: "var(--vio)", left: "var(--vioL)", right: "var(--vioL)" },
    org: { top: "var(--org)", left: "var(--org-border)", right: "var(--org-border)" },
    yel: { top: "var(--yel)", left: "var(--yel-border)", right: "var(--yel-border)" },
    red: { top: "var(--red)", left: "var(--redL)", right: "var(--redL)" },
    blue: { top: "var(--brand-soft)", left: "var(--brand-hi)", right: "var(--brand-hi)" }
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isoSlab(cx, cy, rx, ry, depth, tone, label, labelSide) {
    const t = TONES[tone] || TONES.neutral;
    const d = depth || 11;
    const topPts = `${cx},${cy - ry} ${cx + rx},${cy} ${cx},${cy + ry} ${cx - rx},${cy}`;
    const leftSide = `${cx - rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + d} ${cx - rx},${cy + d}`;
    const rightSide = `${cx + rx},${cy} ${cx},${cy + ry} ${cx},${cy + ry + d} ${cx + rx},${cy + d}`;
    let pill = "";
    if (label) {
      const w = Math.max(54, label.length * 6.8 + 16);
      const px = labelSide === "right" ? cx + rx * 0.45 - w / 2 : cx - rx * 0.45 - w / 2;
      const py = cy + ry * 0.65 + d - 6;
      pill = `
        <g>
          <rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${w.toFixed(1)}" height="19" rx="9.5" class="iso-label-pill"/>
          <text x="${(px + w / 2).toFixed(1)}" y="${(py + 12.8).toFixed(1)}" text-anchor="middle" font-size="9.5" class="iso-text">${esc(label)}</text>
        </g>`;
    }
    return `
      <g>
        <polygon points="${leftSide}" fill="${t.left}" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/>
        <polygon points="${rightSide}" fill="${t.right}" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/>
        <polygon points="${topPts}" fill="${t.top}" stroke="var(--ink)" stroke-width="1.5" stroke-linejoin="round"/>
        ${pill}
      </g>`;
  }

  function isoBlock(cx, cy, rx, ry, h, tone, label, sub, floatAnim) {
    const t = TONES[tone] || TONES.neutral;
    const ty = cy - h;
    const topPts = `${cx},${ty - ry} ${cx + rx},${ty} ${cx},${ty + ry} ${cx - rx},${ty}`;
    const leftPts = `${cx - rx},${ty} ${cx},${ty + ry} ${cx},${cy + ry} ${cx - rx},${cy}`;
    const rightPts = `${cx + rx},${ty} ${cx},${ty + ry} ${cx},${cy + ry} ${cx + rx},${cy}`;
    const cls = floatAnim ? ' class="anim-float"' : "";
    const textY = sub ? ty - 0.5 : ty + 3;
    const lblSize = label && label.length > 9 ? "7.8" : "8.8";
    return `
      <g${cls}>
        <polygon points="${leftPts}" fill="${t.left}" stroke="var(--ink)" stroke-width="1.45" stroke-linejoin="round"/>
        <polygon points="${rightPts}" fill="${t.right}" stroke="var(--ink)" stroke-width="1.45" stroke-linejoin="round"/>
        <polygon points="${topPts}" fill="${t.top}" stroke="var(--ink)" stroke-width="1.45" stroke-linejoin="round"/>
        ${label ? `<text x="${cx}" y="${textY}" text-anchor="middle" font-size="${lblSize}" class="iso-text">${esc(label)}</text>` : ""}
        ${sub ? `<text x="${cx}" y="${ty + 8.8}" text-anchor="middle" font-size="7.2" class="iso-muted">${esc(sub)}</text>` : ""}
      </g>`;
  }

  function isoTag(cx, cy, text, tone) {
    const w = Math.max(54, text.length * 6.4 + 16);
    const x = cx - w / 2;
    const y = cy - 10;
    const clsMap = { red: "iso-tag-red", green: "iso-tag-green", yel: "iso-tag-yel", vio: "iso-tag-vio" };
    const rectCls = clsMap[tone] || "iso-label-pill";
    const textFill = tone === "red" ? "var(--redink)" : "var(--ink)";
    return `
      <g>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="20" rx="10" class="${rectCls}"/>
        <text x="${cx}" y="${(y + 13.5).toFixed(1)}" text-anchor="middle" font-size="9.2" font-family="var(--font-mono)" font-weight="800" fill="${textFill}">${esc(text)}</text>
      </g>`;
  }

  function isoPipe(id, d, style, dotColor, dur, count) {
    const cls = style === "red" ? "iso-pipe-red anim-flow" : style === "green" ? "iso-pipe-green" : "iso-pipe anim-flow";
    let dots = "";
    const n = count || 1;
    const duration = dur || 2.4;
    if (dotColor) {
      for (let i = 0; i < n; i++) {
        const begin = (-((duration / n) * i)).toFixed(2);
        dots += `
          <circle r="4" fill="${dotColor}" stroke="var(--ink)" stroke-width="1.3">
            <animateMotion dur="${duration}s" begin="${begin}s" repeatCount="indefinite" path="${d}"/>
          </circle>`;
      }
    }
    return `<g><path id="${id}" d="${d}" class="${cls}"/>${dots}</g>`;
  }

  function isoShield(cx, cy) {
    return `
      <g class="anim-float">
        <path d="M${cx},${cy - 22} L${cx + 18},${cy - 14} V${cy + 1} C${cx + 18},${cy + 13} ${cx + 10},${cy + 20} ${cx},${cy + 24} C${cx - 10},${cy + 20} ${cx - 18},${cy + 13} ${cx - 18},${cy + 1} V${cy - 14} Z"
          fill="var(--green)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/>
        <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink)">✓</text>
      </g>`;
  }

  function renderShowcaseScene(mode, lang) {
    const t = (pt, en) => (lang === "en" ? en : pt);
    let body = "";

    if (mode === "audit") {
      body = `
        ${isoSlab(125, 188, 76, 38, 10, "blue", t("repositório", "repository"))}
        ${isoBlock(125, 174, 34, 16, 16, "blue", "src/ + CI", "18 files")}

        ${isoSlab(335, 188, 96, 48, 11, "red", "auditoria-seguranca")}
        ${isoBlock(304, 174, 32, 15, 18, "red", "SKILL.md", "read-only")}
        ${isoBlock(368, 186, 32, 15, 16, "yel", "AST10", "assess.py")}

        ${isoSlab(545, 188, 86, 44, 11, "green", t("relatório", "report"), "right")}
        ${isoBlock(545, 174, 38, 18, 18, "green", "file:line", t("evidências", "evidence"), true)}

        ${isoPipe("p1", "M 196 188 L 244 188", "green", "#5fae57", 2.0, 2)}
        ${isoPipe("p2", "M 426 188 L 464 188", "green", "#5fae57", 2.0, 2)}
        ${isoTag(335, 116, t("somente leitura · zero alterações", "read-only · zero file edits"), "green")}
        ${isoTag(335, 266, t("fatos ≠ hipóteses · sem prompt injection", "facts ≠ hypotheses · anti-injection"), "vio")}
      `;
    } else if (mode === "adr") {
      body = `
        ${isoSlab(125, 190, 76, 38, 10, "vio", "new_adr.py")}
        ${isoBlock(125, 176, 34, 16, 16, "vio", "proposto", "001-*.md")}

        ${isoShield(335, 184)}
        ${isoTag(335, 134, t("aprovação humana", "human approval"), "yel")}

        ${isoSlab(545, 190, 92, 46, 11, "green", "docs/adrs/", "right")}
        ${isoBlock(516, 176, 32, 15, 18, "green", "aceito", "validado", true)}
        ${isoBlock(574, 194, 32, 15, 15, "yel", "index.md", "histórico")}

        ${isoPipe("p1", "M 196 188 L 310 188", "dash", "#d9971f", 2.0, 2)}
        ${isoPipe("p2", "M 360 188 L 456 188", "green", "#5fae57", 2.0, 2)}
        ${isoTag(335, 250, t("validate_adr.py · histórico preservado (supersedido)", "validate_adr.py · history preserved (superseded)"), "vio")}
      `;
    } else {
      // Default: portability / package architecture
      body = `
        ${isoSlab(335, 106, 134, 54, 11, "vio", ".agents/skills/")}
        ${isoBlock(288, 96, 38, 17, 17, "red", "auditoria", "AST10")}
        ${isoBlock(382, 96, 38, 17, 17, "vio", "decisoes", "ADRs")}

        ${isoSlab(125, 268, 78, 36, 9, "green", ".agent/")}
        ${isoBlock(125, 256, 34, 16, 14, "green", "Antigravity", "symlink")}

        ${isoSlab(335, 286, 78, 36, 9, "green", ".claude/")}
        ${isoBlock(335, 274, 34, 16, 14, "green", "Claude Code", "symlink")}

        ${isoSlab(545, 268, 78, 36, 9, "green", ".github/", "right")}
        ${isoBlock(545, 256, 34, 16, 14, "green", "Copilot", "symlink")}

        ${isoPipe("p1", "M 268 144 L 145 232", "green", "#5fae57", 2.0, 1)}
        ${isoPipe("p2", "M 335 162 L 335 245", "green", "#5fae57", 2.0, 1)}
        ${isoPipe("p3", "M 402 144 L 525 232", "green", "#5fae57", 2.0, 1)}
        ${isoTag(188, 196, "../../.agents", "green")}
        ${isoTag(482, 196, "../../.agents", "green")}
      `;
    }

    return `<svg class="dia-svg" viewBox="0 0 670 345" role="img" aria-label="Diagrama isométrico ${esc(mode)}">${body}</svg>`;
  }

  global.SKILLS_DIAGRAMS = { renderShowcaseScene };
})(window);

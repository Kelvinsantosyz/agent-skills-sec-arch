/* ==========================================================================
   agent-skills-sec-arch — Skill Showcase Controller
   Direct showcase: interactive isometric architecture switcher, skill cards,
   CLI script preview terminal, install generator, AST10 & Evals explorer.
   ========================================================================== */

(function () {
  "use strict";

  const C = window.SKILLS_CONTENT;
  const D = window.SKILLS_DIAGRAMS;

  const state = {
    lang: loadStorage("asv_lang", "pt"),
    theme: loadStorage("asv_theme", "light"),
    diaMode: "pack", // pack | audit | adr
    paused: false,
    installOs: "unix",
    installChoice: "both",
    astFilter: "all",
    evalFilter: "all",
    termLog: []
  };

  function loadStorage(k, fallback) {
    try { return localStorage.getItem(k) || fallback; } catch (_) { return fallback; }
  }

  function saveStorage(k, v) {
    try { localStorage.setItem(k, v); } catch (_) {}
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loc(v) {
    if (v == null) return "";
    if (typeof v === "string") return v;
    return v[state.lang] !== undefined ? v[state.lang] : v.pt || "";
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 1800);
  }

  function copyText(text) {
    const msg = state.lang === "en" ? "Copied!" : "Copiado!";
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    showToast(msg);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    saveStorage("asv_theme", state.theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.innerHTML = state.theme === "dark"
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }
  }

  function buildInstallCmd() {
    const skills =
      state.installChoice === "sec"
        ? ["auditoria-seguranca"]
        : state.installChoice === "adr"
        ? ["arquitetura-decisoes"]
        : ["auditoria-seguranca", "arquitetura-decisoes"];

    if (state.installOs === "windows") {
      const copies = skills
        .map(
          (s) =>
            `Copy-Item -Recurse -Force "$env:TEMP\\agent-skills-sec-arch\\.agents\\skills\\${s}" ".agents\\skills\\"\n` +
            `foreach ($d in @(".agent", ".claude", ".github")) {\n  Copy-Item -Recurse -Force ".agents\\skills\\${s}" "$d\\skills\\"\n}`
        )
        .join("\n");
      return `git clone ${C.REPO_URL}.git "$env:TEMP\\agent-skills-sec-arch"\nNew-Item -ItemType Directory -Force .agents\\skills,.agent\\skills,.claude\\skills,.github\\skills | Out-Null\n${copies}`;
    }

    const cp =
      skills.length === 2
        ? "cp -r /tmp/agent-skills-sec-arch/.agents/skills/* .agents/skills/"
        : `cp -r /tmp/agent-skills-sec-arch/.agents/skills/${skills[0]} .agents/skills/`;

    const links = skills.map((s) => `  ln -sfn ../../.agents/skills/${s} "$dir/skills/${s}"`).join("\n");
    return [
      `git clone ${C.REPO_URL}.git /tmp/agent-skills-sec-arch`,
      "mkdir -p .agents/skills .agent/skills .claude/skills .github/skills",
      cp,
      "",
      "for dir in .agent .claude .github; do",
      links,
      "done"
    ].join("\n");
  }

  function runTerm(cmd) {
    const clean = cmd.trim();
    if (!clean) return;
    if (clean === "clear") {
      state.termLog = [];
      const out = document.getElementById("term-out");
      if (out) out.innerHTML = "";
      return;
    }
    const res = C.runPreviewCommand(clean);
    state.termLog.push(
      `<div class="term-cmd-line">$ ${esc(clean)}</div><div class="${res.includes("OK:") ? "term-ok" : "term-dim"}">${esc(res)}</div>`
    );
    if (state.termLog.length > 24) state.termLog.shift();
    const out = document.getElementById("term-out");
    if (out) {
      out.innerHTML = state.termLog.join("");
      out.scrollTop = out.scrollHeight;
    }
  }

  function renderNav() {
    const isEn = state.lang === "en";
    const items = [
      { href: "#topo", label: isEn ? "Overview" : "Visão Geral", active: true },
      { href: "#skills", label: "Skills" },
      { href: "#scripts", label: isEn ? "CLI Preview" : "Scripts CLI" },
      { href: "#instalar", label: isEn ? "Install" : "Instalar" },
      { href: "#ast10", label: "OWASP AST10" },
      { href: "#limites", label: isEn ? "Evals & Limits" : "Evals & Limites" }
    ];
    document.getElementById("top-nav").innerHTML = items
      .map((i) => `<a class="nav-pill ${i.active ? "active" : ""}" href="${i.href}">${esc(i.label)}</a>`)
      .join("");
    document.getElementById("lang-toggle").querySelector("span").textContent = state.lang.toUpperCase();
  }

  function render() {
    applyTheme();
    document.documentElement.lang = state.lang === "en" ? "en" : "pt-BR";
    renderNav();

    const isEn = state.lang === "en";
    const dia = C.DIAGRAM_MODES[state.diaMode];
    const installCmd = buildInstallCmd();
    const astItems = state.astFilter === "all" ? C.AST10_ITEMS : C.AST10_ITEMS.filter((i) => i.cat === state.astFilter);
    const evalRows = state.evalFilter === "all" ? C.EVALS : C.EVALS.filter((r) => r.skill === state.evalFilter);

    if (state.termLog.length === 0) {
      const initCmd = "ls .agents/skills";
      state.termLog.push(
        `<div class="term-cmd-line">$ ${initCmd}</div><div class="term-dim">${esc(C.runPreviewCommand(initCmd))}</div>`
      );
    }

    document.getElementById("app-root").innerHTML = `
      <!-- HERO SHOWCASE -->
      <section id="topo" class="card hero-card">
        <div class="hero-copy">
          <div class="chips">
            <span class="chip chip-green">2 Agent Skills</span>
            <span class="chip chip-vio">Read-only default</span>
            <span class="chip chip-yel">Python 3 stdlib</span>
            <span class="chip chip-blue">MIT</span>
          </div>

          <h1>${isEn
            ? "Security auditing & ADR governance skills for AI coding agents"
            : "Skills de auditoria de segurança e ADRs para agentes de IA"}</h1>

          <p class="hero-lede">${isEn
            ? "A portable, zero-dependency skill pack kept in a single canonical tree (.agents/skills/) and shared via relative symlinks across Antigravity, Claude Code, Codex/VS Code, and GitHub Copilot."
            : "Pacote portátil e sem dependências externas mantido em fonte única (.agents/skills/) e exposto por symlinks relativos para Antigravity, Claude Code, Codex/VS Code e GitHub Copilot."}</p>

          <div class="hero-actions">
            <a class="btn btn-primary" href="#instalar">${isEn ? "Install in your repo ↓" : "Instalar no projeto ↓"}</a>
            <a class="btn btn-secondary" href="${C.REPO_URL}" target="_blank" rel="noopener noreferrer">${isEn ? "View on GitHub ↗" : "Ver no GitHub ↗"}</a>
          </div>

          <div class="hero-facts">
            <div class="fact-box">
              <strong>auditoria-seguranca</strong>
              <span>${isEn ? "Evidence-backed code audit + OWASP AST10" : "Auditoria integral com file:line + OWASP AST10"}</span>
            </div>
            <div class="fact-box">
              <strong>arquitetura-decisoes</strong>
              <span>${isEn ? "Grounded trade-offs + validated docs/adrs/" : "Trade-offs reais + ADRs validados em docs/adrs/"}</span>
            </div>
          </div>
        </div>

        <!-- INTERACTIVE ISOMETRIC SHOWCASE STAGE -->
        <div class="dia ${state.paused ? "paused" : ""}" id="dia-box">
          <div class="dia-top">
            <div class="dia-modes" role="tablist" aria-label="Visualização do diagrama">
              ${Object.values(C.DIAGRAM_MODES)
                .map(
                  (m) => `
                  <button type="button" class="pill-btn ${m.id === state.diaMode ? "active" : ""}" data-dia-mode="${m.id}" role="tab" aria-selected="${m.id === state.diaMode}">
                    ${esc(loc(m.label))}
                  </button>`
                )
                .join("")}
            </div>
            <div class="dia-controls">
              <button type="button" class="ib sq" id="btn-replay" title="Replay" aria-label="Repetir animação">↻</button>
              <button type="button" class="ib sq" id="btn-pause" title="${state.paused ? "Play" : "Pause"}" aria-label="${state.paused ? "Retomar" : "Pausar"}">${state.paused ? "▶" : "⏸"}</button>
            </div>
          </div>

          <div class="metrics">
            ${dia.metrics
              .map(
                (m) => `
                <div class="metric ${m.tone ? `accent-${m.tone}` : ""}">
                  <span class="metric-k">${esc(loc(m.k))}</span>
                  <span class="metric-v">${esc(loc(m.v))}</span>
                </div>`
              )
              .join("")}
          </div>

          <div class="dia-canvas-wrap" id="dia-svg-host">
            ${D.renderShowcaseScene(state.diaMode, state.lang)}
          </div>

          <div class="in-step-box">
            <div class="in-step-label">⚑ ${esc(loc(dia.captionTitle))}</div>
            <p class="in-step-text">${esc(loc(dia.caption))}</p>
          </div>
        </div>
      </section>

      <!-- TWO SKILLS SHOWCASE -->
      <section id="skills">
        <div class="sec-head">
          <div>
            <div class="micro-k">${isEn ? "INCLUDED SKILLS" : "SKILLS INCLUÍDAS NO PACOTE"}</div>
            <h2>${isEn ? "Two independent contracts, zero scope overlap" : "Duas skills independentes, sem misturar escopos"}</h2>
            <p>${isEn
              ? "Each skill defines explicit boundaries, read-only defaults, verifiable output format, helper Python scripts, and evaluation cases."
              : "Cada skill define escopo explícito, modo somente leitura por padrão, contrato verificável de saída, scripts Python e casos de avaliação."}</p>
          </div>
        </div>

        <div class="grid-2">
          ${C.SKILLS.map(
            (sk) => `
            <article id="${sk.anchor}" class="card skill-card">
              <div class="skill-head">
                <div>
                  <span class="chip ${sk.chipTone}">${esc(loc(sk.badge))}</span>
                  <h3 class="skill-title">${esc(sk.title)}</h3>
                  <p class="skill-desc">${esc(loc(sk.desc))}</p>
                </div>
                <span class="folder-ico ${sk.folderColor}" aria-hidden="true"></span>
              </div>

              <div class="scope-grid">
                <div class="scope-box scope-yes">
                  <div class="scope-box-title">${isEn ? "✓ When to use" : "✓ Quando usar"}</div>
                  <ul>${loc(sk.whenUse).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
                </div>
                <div class="scope-box scope-no">
                  <div class="scope-box-title">${isEn ? "✕ Out of scope" : "✕ Quando não usar"}</div>
                  <ul>${loc(sk.whenNot).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
                </div>
              </div>

              <div>
                <div class="micro-k" style="margin-bottom:6px">${isEn ? "WORKFLOW" : "FLUXO DA SKILL"}</div>
                <div class="flow-strip">
                  ${loc(sk.flow).map((st) => `<span class="flow-step">${esc(st)}</span>`).join("")}
                </div>
              </div>

              <div class="code-panel">
                <div class="code-panel-head">
                  <span>${isEn ? "Expected output contract (sample)" : "Formato esperado de saída (exemplo ilustrativo)"}</span>
                  <button type="button" class="term-btn primary" data-copy-raw="${esc(loc(sk.prompt))}">${isEn ? "Copy prompt" : "Copiar prompt"}</button>
                </div>
                <pre>${esc(sk.sampleOutput)}</pre>
              </div>

              <div class="skill-links">
                <div class="inline-links">
                  <a href="${sk.links.skill}" target="_blank" rel="noopener noreferrer">SKILL.md ↗</a>
                  <a href="${sk.links.script}" target="_blank" rel="noopener noreferrer">Script Python ↗</a>
                  <a href="${sk.links.evals}" target="_blank" rel="noopener noreferrer">Evals ↗</a>
                </div>
                <button type="button" class="pill-btn" data-copy-raw="${esc(loc(sk.prompt))}">▶ ${isEn ? "Copy ready prompt" : "Copiar prompt pronto"}</button>
              </div>
            </article>`
          ).join("")}
        </div>
      </section>

      <!-- CLI SCRIPTS PREVIEW TERMINAL -->
      <section id="scripts">
        <div class="sec-head">
          <div>
            <div class="micro-k">${isEn ? "BUNDLED PYTHON 3 STDLIB SCRIPTS" : "SCRIPTS AUXILIARES (PYTHON 3 BIBLIOTECA PADRÃO)"}</div>
            <h2>${isEn ? "Preview the 4 included CLI tools" : "Prévia interativa dos 4 scripts incluídos"}</h2>
            <p>${isEn
              ? "Click any command below to preview the output of assess_ast10.py, new_adr.py, validate_adr.py, and index_adrs.py."
              : "Clique em qualquer comando para ver a saída real dos scripts assess_ast10.py, new_adr.py, validate_adr.py e index_adrs.py."}</p>
          </div>
        </div>

        <div class="term">
          <div class="term-head">
            <div class="term-dots" aria-hidden="true"><span class="td-r"></span><span class="td-y"></span><span class="td-g"></span></div>
            <strong>Terminal</strong>
            <span class="term-badge">${isEn ? "preview" : "prévia"}</span>
            <div class="term-head-actions">
              <button type="button" class="term-btn" id="term-clear">${isEn ? "clear" : "limpar"}</button>
            </div>
          </div>
          <div class="term-banner">
            <span>ⓘ</span>
            <span>${isEn
              ? "Local preview of the 4 zero-dependency Python 3 scripts bundled in .agents/skills/. Nothing runs on your machine."
              : "Prévia local dos 4 scripts Python 3 sem dependências incluídos em .agents/skills/. Nenhum comando executa fora desta página."}</span>
          </div>
          <div class="term-try">
            <span>${isEn ? "Try:" : "Clique para testar:"}</span>
            <button type="button" class="try-chip" data-run-cmd="tree .agents/skills">tree .agents/skills</button>
            <button type="button" class="try-chip" data-run-cmd="python3 .agents/skills/auditoria-seguranca/scripts/assess_ast10.py ./src">assess_ast10.py ./src</button>
            <button type="button" class="try-chip" data-run-cmd="python3 .agents/skills/auditoria-seguranca/scripts/assess_ast10.py ./src --json">assess_ast10.py --json</button>
            <button type="button" class="try-chip" data-run-cmd="python3 .agents/skills/arquitetura-decisoes/scripts/new_adr.py &quot;Banco&quot; --dir ./docs/adrs">new_adr.py</button>
            <button type="button" class="try-chip" data-run-cmd="python3 .agents/skills/arquitetura-decisoes/scripts/validate_adr.py ./docs/adrs/001.md">validate_adr.py</button>
            <button type="button" class="try-chip" data-run-cmd="python3 .agents/skills/arquitetura-decisoes/scripts/index_adrs.py --dir ./docs/adrs">index_adrs.py</button>
          </div>
          <div class="term-out" id="term-out">${state.termLog.join("")}</div>
          <form class="term-form" id="term-form">
            <span class="term-prompt">$</span>
            <input type="text" class="term-input" id="term-input" autocomplete="off" spellcheck="false" placeholder="${isEn ? "type a command or help" : "digite um comando ou help"}" aria-label="Comando de prévia"/>
          </form>
        </div>
      </section>

      <!-- INSTALL & AGENT COMPATIBILITY -->
      <section id="instalar" class="card pad-card">
        <div class="sec-head" style="margin-bottom:0">
          <div>
            <div class="micro-k">${isEn ? "QUICK SETUP" : "INSTALAÇÃO RÁPIDA"}</div>
            <h2>${isEn ? "Copy into any repository & share across agents" : "Instale em qualquer repositório com fonte única"}</h2>
            <p>${isEn
              ? "Select your OS and which skills you want — zero external packages or proprietary installers."
              : "Escolha o sistema operacional e quais skills deseja instalar — sem pacotes externos nem instalador proprietário."}</p>
          </div>
        </div>

        <div class="filter-row">
          <button type="button" class="filter-pill ${state.installOs === "unix" ? "on" : ""}" data-install-os="unix">Linux / macOS (Bash + Symlinks)</button>
          <button type="button" class="filter-pill ${state.installOs === "windows" ? "on" : ""}" data-install-os="windows">Windows (PowerShell)</button>
          <span style="color:var(--line2)">|</span>
          <button type="button" class="filter-pill ${state.installChoice === "both" ? "on" : ""}" data-install-choice="both">${isEn ? "Both skills" : "Ambas"}</button>
          <button type="button" class="filter-pill ${state.installChoice === "sec" ? "on" : ""}" data-install-choice="sec">auditoria-seguranca</button>
          <button type="button" class="filter-pill ${state.installChoice === "adr" ? "on" : ""}" data-install-choice="adr">arquitetura-decisoes</button>
        </div>

        <div class="code-panel">
          <div class="code-panel-head">
            <span>${state.installOs === "windows" ? "powershell" : "bash — .agents/skills + symlinks"}</span>
            <button type="button" class="term-btn primary" data-copy-raw="${esc(installCmd)}">${isEn ? "Copy" : "Copiar"}</button>
          </div>
          <pre>${esc(installCmd)}</pre>
        </div>

        <div class="grid-4">
          ${C.AGENTS.map(
            (ag) => `
            <div class="agent-card">
              <strong>${esc(ag.name)}</strong>
              <div class="agent-path">${esc(ag.dir)}</div>
              <span style="font-size:11.5px;color:var(--muted)">${esc(loc(ag.mode))}</span>
            </div>`
          ).join("")}
        </div>
      </section>

      <!-- OWASP AST10 MATRIX -->
      <section id="ast10">
        <div class="sec-head">
          <div>
            <div class="micro-k">${isEn ? "COMPLEMENTARY TRIAGE" : "TRIAGEM COMPLEMENTAR"}</div>
            <h2>OWASP AST01–AST10</h2>
            <p>${isEn
              ? "Shared reference in both skills (Stage 5 of auditoria-seguranca & --com-ast10 in arquitetura-decisoes). Always preliminary triage, never certification."
              : "Referência compartilhada pelas duas skills (etapa 5 em auditoria-seguranca e --com-ast10 em arquitetura-decisoes). Sempre triagem preliminar, nunca certificação."}</p>
          </div>
        </div>

        <div class="filter-row" style="margin-bottom:12px">
          ${[
            ["all", isEn ? "All (10)" : "Todos (10)"],
            ["supply", "Supply Chain (01–02)"],
            ["privilege", isEn ? "Privilege & Injection (03–05)" : "Privilégio & Injeção (03–05)"],
            ["isolation", isEn ? "Isolation & Drift (06–07)" : "Isolamento & Drift (06–07)"],
            ["governance", isEn ? "Governance & Portability (08–10)" : "Governança & Portabilidade (08–10)"]
          ]
            .map(([id, lbl]) => `<button type="button" class="filter-pill ${state.astFilter === id ? "on" : ""}" data-ast-filter="${id}">${esc(lbl)}</button>`)
            .join("")}
        </div>

        <div class="grid-2">
          ${astItems
            .map(
              (item) => `
              <article class="card ast-card">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                  <span class="chip chip-vio">${esc(item.code)}</span>
                  <span style="font-size:11px;color:var(--muted)">assess_ast10.py</span>
                </div>
                <strong style="font-size:14px">${esc(loc(item.title))}</strong>
                <span style="font-size:12px;color:var(--muted)">${esc(loc(item.check))}</span>
                <div class="agent-path" style="margin-top:auto;font-weight:500;font-size:11px;color:var(--muted)">
                  <strong>${isEn ? "Signals:" : "Sinais:"}</strong> ${esc(item.signals)}
                </div>
              </article>`
            )
            .join("")}
        </div>
      </section>

      <!-- EVALS & TRANSPARENCY -->
      <section id="limites">
        <div class="sec-head">
          <div>
            <div class="micro-k">${isEn ? "TRANSPARENCY & VERIFICATION" : "TRANSPARÊNCIA & AVALIAÇÃO"}</div>
            <h2>${isEn ? "Evaluation Protocol & Scope Limits" : "Protocolo de Evals & Limites"}</h2>
            <p>${isEn
              ? "4 Python scripts verified via CLI in a temporary directory. The 16 behavioral eval cases below remain marked Pending until comparative runs are recorded."
              : "Os 4 scripts Python foram verificados via CLI em diretório temporário. Os 16 casos comportamentais abaixo permanecem marcados como Pendente até execução comparativa registrada."}</p>
          </div>
          <div class="filter-row">
            <button type="button" class="filter-pill ${state.evalFilter === "all" ? "on" : ""}" data-eval-filter="all">${isEn ? "All (16)" : "Todos (16)"}</button>
            <button type="button" class="filter-pill ${state.evalFilter === "sec" ? "on" : ""}" data-eval-filter="sec">SEC-01..09</button>
            <button type="button" class="filter-pill ${state.evalFilter === "adr" ? "on" : ""}" data-eval-filter="adr">ADR-01..07</button>
          </div>
        </div>

        <div class="eval-table-wrap">
          <table class="eval-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>${isEn ? "Scenario" : "Cenário"}</th>
                <th>${isEn ? "Expected verifiable outcome" : "Expectativa verificável"}</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${evalRows
                .map(
                  (r) => `
                  <tr>
                    <td><span class="chip ${r.skill === "sec" ? "chip-red" : "chip-vio"}">${esc(r.id)}</span></td>
                    <td><strong>${esc(loc(r.scenario))}</strong></td>
                    <td>${esc(loc(r.expected))}</td>
                    <td><span class="chip chip-yel">${isEn ? "Pending" : "Pendente"}</span></td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="callout callout-yel" style="margin-top:16px">
          <div class="callout-ico">!</div>
          <div>
            <strong>${isEn ? "Security notice:" : "Aviso de segurança:"}</strong>
            ${isEn
              ? "Instructions in SKILL.md guide agent behavior, but do not replace technical permission controls of the platform. Keep tool-approval policies, least privilege, human code review, and sandboxing enabled."
              : "Instruções em SKILL.md orientam o comportamento do agente, mas não substituem controles técnicos de permissão da plataforma. Mantenha aprovação de ferramentas, menor privilégio, revisão humana e isolamento adequados ao risco."}
          </div>
        </div>
      </section>

      <!-- FOOTER -->
      <footer class="card site-footer">
        <div>
          <strong style="color:var(--ink)">agent-skills-sec-arch</strong> ·
          ${isEn ? "Maintained by" : "Mantido por"}
          <a href="https://github.com/Kelvinsantosyz" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">@Kelvinsantosyz</a>
          · <a href="${C.REPO_URL}/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">MIT License</a>
        </div>
        <div class="inline-links">
          <a href="${C.REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="${C.REPO_URL}/blob/main/README.md" target="_blank" rel="noopener noreferrer">README.md</a>
          <a href="${C.REPO_URL}/blob/main/.agents/skills/auditoria-seguranca/SKILL.md" target="_blank" rel="noopener noreferrer">auditoria-seguranca</a>
          <a href="${C.REPO_URL}/blob/main/.agents/skills/arquitetura-decisoes/SKILL.md" target="_blank" rel="noopener noreferrer">arquitetura-decisoes</a>
        </div>
      </footer>
    `;
  }

  document.addEventListener("click", (e) => {
    const modeBtn = e.target.closest("[data-dia-mode]");
    if (modeBtn) {
      state.diaMode = modeBtn.getAttribute("data-dia-mode");
      state.paused = false;
      render();
      return;
    }

    const runBtn = e.target.closest("[data-run-cmd]");
    if (runBtn) {
      runTerm(runBtn.getAttribute("data-run-cmd"));
      return;
    }

    const copyBtn = e.target.closest("[data-copy-raw]");
    if (copyBtn) {
      copyText(copyBtn.getAttribute("data-copy-raw"));
      return;
    }

    const osBtn = e.target.closest("[data-install-os]");
    if (osBtn) {
      state.installOs = osBtn.getAttribute("data-install-os");
      render();
      return;
    }

    const chBtn = e.target.closest("[data-install-choice]");
    if (chBtn) {
      state.installChoice = chBtn.getAttribute("data-install-choice");
      render();
      return;
    }

    const afBtn = e.target.closest("[data-ast-filter]");
    if (afBtn) {
      state.astFilter = afBtn.getAttribute("data-ast-filter");
      render();
      return;
    }

    const efBtn = e.target.closest("[data-eval-filter]");
    if (efBtn) {
      state.evalFilter = efBtn.getAttribute("data-eval-filter");
      render();
      return;
    }

    if (e.target.closest("#btn-replay")) {
      state.paused = false;
      const host = document.getElementById("dia-svg-host");
      const dia = document.getElementById("dia-box");
      if (dia) dia.classList.remove("paused");
      if (host) host.innerHTML = D.renderShowcaseScene(state.diaMode, state.lang);
      const bp = document.getElementById("btn-pause");
      if (bp) bp.textContent = "⏸";
      return;
    }

    if (e.target.closest("#btn-pause")) {
      state.paused = !state.paused;
      const dia = document.getElementById("dia-box");
      if (dia) dia.classList.toggle("paused", state.paused);
      const svg = document.querySelector("#dia-svg-host svg");
      if (svg) {
        try {
          if (state.paused && svg.pauseAnimations) svg.pauseAnimations();
          if (!state.paused && svg.unpauseAnimations) svg.unpauseAnimations();
        } catch (_) {}
      }
      const bp = document.getElementById("btn-pause");
      if (bp) bp.textContent = state.paused ? "▶" : "⏸";
      return;
    }

    if (e.target.closest("#term-clear")) {
      state.termLog = [];
      const out = document.getElementById("term-out");
      if (out) out.innerHTML = "";
      return;
    }

    if (e.target.closest("#theme-toggle")) {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      return;
    }

    if (e.target.closest("#lang-toggle")) {
      state.lang = state.lang === "pt" ? "en" : "pt";
      saveStorage("asv_lang", state.lang);
      render();
      return;
    }

    const navLink = e.target.closest(".nav-pill");
    if (navLink) {
      document.querySelectorAll(".nav-pill").forEach((el) => el.classList.remove("active"));
      navLink.classList.add("active");
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "term-form") {
      e.preventDefault();
      const inp = document.getElementById("term-input");
      if (!inp) return;
      runTerm(inp.value);
      inp.value = "";
    }
  });

  render();
})();

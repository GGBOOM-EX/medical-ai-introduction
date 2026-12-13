(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Reveal content once, with no scroll listeners.
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  // Mobile navigation.
  const menuToggle = $(".menu-toggle");
  const mobileMenu = $("#mobile-menu");
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开菜单");
    mobileMenu.hidden = true;
    document.body.classList.remove("menu-open");
  };
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    mobileMenu.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  });
  $$("a, button", mobileMenu).forEach((item) => item.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => { if (window.innerWidth > 800) closeMenu(); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.hidden) {
      closeMenu();
      menuToggle.focus();
    }
  });

  // Keep navigation in sync with the section currently being read.
  const navLinks = $$(".desktop-nav a, .mobile-nav a").filter((link) =>
    (link.getAttribute("href") || "").startsWith("#")
  );
  const navSections = navLinks.map((link) => $(link.getAttribute("href"))).filter(Boolean);
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveNav(entry.target.id); });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }
  navLinks.forEach((link) => link.addEventListener("click", () => setActiveNav(link.hash.slice(1))));

  // Reading progress on the sticky header.
  const progressBar = $("#scroll-progress-bar");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // Shared accessible tab behavior: arrows, Home and End.
  const setupTabs = (tablist, onSelect) => {
    const tabs = $$('[role="tab"]', tablist);
    const select = (tab, focus = false) => {
      if (!tab || tab.disabled) return;
      tabs.forEach((item, index) => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
        item.tabIndex = active ? 0 : -1;
        if (active) tablist.style.setProperty("--i", String(index));
      });
      onSelect(tab);
      if (focus) tab.focus();
    };
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (event) => {
        const current = tabs.indexOf(tab);
        let next = null;
        if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
        if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next !== null) {
          event.preventDefault();
          select(tabs[next], true);
        }
      });
    });
  };

  // Molecular state-space canvas.
  const canvas = $("#molecular-canvas");
  const ctx = canvas.getContext("2d");
  const specimen = $(".specimen");
  const motionToggle = $(".motion-toggle");
  const motionLabel = $("#motion-label");
  const coordinate = $("#canvas-coordinate");
  let width = 0, height = 0, dpr = 1, frame = 0, elapsed = 0, lastTime = 0;
  let paused = reducedMotion.matches;
  let inView = true;
  let pointer = { x: 0, y: 0 };

  const resizeCanvas = () => {
    const rect = specimen.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawMolecule();
  };

  const project = (angle, y, radius, depth = 0) => {
    const perspective = 1 + Math.cos(angle) * 0.12;
    return {
      x: width * 0.51 + Math.sin(angle) * radius * perspective + pointer.x * depth,
      y: y + pointer.y * depth,
      scale: perspective
    };
  };

  const drawMolecule = () => {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width, height) * 0.205;
    const top = height * 0.15;
    const span = height * 0.68;
    const count = 56;
    const strands = [[], []];

    for (let i = 0; i < count; i++) {
      const progress = i / (count - 1);
      const angle = progress * Math.PI * 6.2 + elapsed * 0.24;
      const y = top + progress * span;
      const envelope = 0.72 + Math.sin(progress * Math.PI) * 0.28;
      strands[0].push({ ...project(angle, y, radius * envelope, 0.16), depth: Math.cos(angle), progress });
      strands[1].push({ ...project(angle + Math.PI, y, radius * envelope, 0.16), depth: Math.cos(angle + Math.PI), progress });
    }

    // Measurement axes.
    ctx.strokeStyle = "rgba(120,128,110,.18)";
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.moveTo(width * 0.51, height * 0.1);
    ctx.lineTo(width * 0.51, height * 0.88);
    ctx.moveTo(width * 0.12, height * 0.49);
    ctx.lineTo(width * 0.9, height * 0.49);
    ctx.stroke();
    ctx.setLineDash([]);

    // Base-pair bridges.
    for (let i = 0; i < count; i += 2) {
      const a = strands[0][i], b = strands[1][i];
      const depth = (a.depth + b.depth + 2) / 4;
      ctx.strokeStyle = `rgba(94,111,72,${0.15 + depth * 0.24})`;
      ctx.lineWidth = 0.7 + depth * 0.6;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = `rgba(156,201,68,${0.35 + depth * 0.45})`;
      ctx.beginPath();
      ctx.arc((a.x + b.x) / 2, (a.y + b.y) / 2, 1.4 + depth, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two backbones, drawn back-to-front for depth.
    [0, 1].forEach((strandIndex) => {
      const points = [...strands[strandIndex]].sort((a, b) => a.depth - b.depth);
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const depth = (a.depth + b.depth + 2) / 4;
        ctx.strokeStyle = `rgba(35,43,30,${0.25 + depth * 0.62})`;
        ctx.lineWidth = 0.8 + depth * 1.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      points.forEach((point, index) => {
        const depth = (point.depth + 1) / 2;
        const active = point.progress > 0.43 && point.progress < 0.59;
        ctx.fillStyle = active ? "#9cc944" : `rgba(34,42,29,${0.35 + depth * 0.65})`;
        ctx.beginPath();
        ctx.arc(point.x, point.y, (active ? 4.3 : 2.3) * point.scale, 0, Math.PI * 2);
        ctx.fill();
        if (active) {
          ctx.strokeStyle = "rgba(156,201,68,.35)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(point.x, point.y, 8 * point.scale, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (index % 9 === 0) {
          ctx.fillStyle = "rgba(75,84,65,.55)";
          ctx.font = "7px 'IBM Plex Mono', monospace";
          ctx.fillText(`${strandIndex + 1}.${String(index).padStart(2, "0")}`, point.x + 8, point.y + 2);
        }
      });
    });

    // Orbital annotation.
    const orbitY = height * 0.49;
    ctx.strokeStyle = "rgba(120,128,110,.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(width * 0.51, orbitY, radius * 1.28, radius * 0.36, -0.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(75,84,65,.65)";
    ctx.font = "7px 'IBM Plex Mono', monospace";
    ctx.fillText("ΔG −42.8 kcal/mol", width * 0.69, orbitY - radius * 0.39);
    ctx.fillText("ω 0.24 rad/s", width * 0.14, orbitY + radius * 0.42);
  };

  const animate = (time) => {
    if (!lastTime) lastTime = time;
    const delta = Math.min(time - lastTime, 50);
    lastTime = time;
    if (!paused && inView) {
      elapsed += delta / 1000;
      drawMolecule();
    }
    frame = requestAnimationFrame(animate);
  };

  const updateMotionButton = () => {
    motionToggle.setAttribute("aria-pressed", String(paused));
    $("#motion-description").textContent = paused ? "播放分子动画" : "暂停分子动画";
    $(".pause-icon", motionToggle).textContent = paused ? "▶" : "Ⅱ";
    motionLabel.textContent = paused ? "PLAY" : "PAUSE";
  };
  motionToggle.addEventListener("click", () => { paused = !paused; updateMotionButton(); });
  reducedMotion.addEventListener?.("change", (event) => { paused = event.matches; updateMotionButton(); });
  specimen.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || reducedMotion.matches) return;
    const rect = specimen.getBoundingClientRect();
    pointer = { x: ((event.clientX - rect.left) / rect.width - 0.5) * 12, y: ((event.clientY - rect.top) / rect.height - 0.5) * 8 };
    coordinate.textContent = `X ${(pointer.x * 2.4).toFixed(2)} / Y ${(pointer.y * 2.4).toFixed(2)}`;
    if (paused) drawMolecule();
  });
  specimen.addEventListener("pointerleave", () => { pointer = { x: 0, y: 0 }; coordinate.textContent = "X 00.00 / Y 00.00"; if (paused) drawMolecule(); });
  if ("ResizeObserver" in window) new ResizeObserver(resizeCanvas).observe(specimen);
  else window.addEventListener("resize", resizeCanvas);
  if ("IntersectionObserver" in window) new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }).observe(specimen);
  resizeCanvas();
  updateMotionButton();
  requestAnimationFrame(animate);

  // Module accordion with a measured open/close transition.
  const moduleTriggers = $$(".module-trigger");
  const setModule = (trigger, open) => {
    const content = document.getElementById(trigger.getAttribute("aria-controls"));
    trigger.setAttribute("aria-expanded", String(open));
    content.classList.toggle("is-closed", !open);
    content.setAttribute("aria-hidden", String(!open));
  };
  moduleTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const wasOpen = trigger.getAttribute("aria-expanded") === "true";
      moduleTriggers.forEach((item) => setModule(item, false));
      if (!wasOpen) setModule(trigger, true);
    });
  });

  // Workbench demo.
  const samples = {
    dna: { value: "ATGCGTACGTTAGCTAGCTAGGATCCGATGCTTAGCGATCGATCGTACGATGCTAGCTAGGCTAGCATCGGATCCGTAGCTAGCATGCTAG", label: "bp" },
    protein: { value: "MKTAYIAKQRQISFVKSHFSRQDILDLWIYHTQGYFP", label: "aa" },
    molecule: { value: "CCOc1ccc2nc(S(N)(=O)=O)sc2c1", label: "atoms" }
  };
  const sequenceInput = $("#sequence-input");
  const sequenceCount = $("#sequence-count");
  const runButton = $("#run-analysis");
  const consoleOutput = $("#console-output");
  const resultPlaceholder = $("#result-placeholder");
  const resultCard = $("#result-card");
  const runtimeOutput = $("#runtime");
  let activeType = "dna";
  let running = false;
  let runTimer = null;

  // Engine selector: a sliding segmented control with roving focus.
  const engineGroup = $("#engine-group");
  const engineButtons = $$('[role="radio"]', engineGroup);
  let engine = engineButtons[0].dataset.engine;
  const selectEngine = (button, focus = false) => {
    if (!button || button.disabled) return;
    engine = button.dataset.engine;
    engineButtons.forEach((item, index) => {
      const active = item === button;
      item.setAttribute("aria-checked", String(active));
      item.tabIndex = active ? 0 : -1;
      if (active) engineGroup.style.setProperty("--i", String(index));
    });
    if (focus) button.focus();
  };
  engineButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-checked") === "true") return;
      selectEngine(button);
      showToast(`引擎已切换至 ${engine}`);
    });
    button.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % engineButtons.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + engineButtons.length) % engineButtons.length;
      if (next !== null) {
        event.preventDefault();
        selectEngine(engineButtons[next], true);
      }
    });
  });

  const countInput = () => {
    const value = sequenceInput.value.replace(/\s/g, "");
    const count = activeType === "molecule" ? (value.match(/[A-Z][a-z]?/g) || []).length : value.length;
    sequenceCount.textContent = `${count} ${samples[activeType].label}`;
    sequenceInput.classList.remove("invalid");
    sequenceInput.removeAttribute("aria-invalid");
    return { value, count };
  };
  sequenceInput.addEventListener("input", countInput);
  countInput();

  setupTabs($(".pane-tabs"), (tab) => {
    if (running) return;
    activeType = tab.dataset.sample;
    $("#input-panel").setAttribute("aria-labelledby", tab.id);
    sequenceInput.value = samples[activeType].value;
    countInput();
    resultCard.hidden = true;
    resultPlaceholder.hidden = false;
    consoleOutput.innerHTML = '<div class="console-line muted"><span class="line-no">01</span><span>$ input buffer replaced_</span></div><div class="console-line muted"><span class="line-no">02</span><span>ready.</span></div>';
    runtimeOutput.textContent = "0.00s";
  });

  const addConsoleLine = (number, text, className = "muted") => {
    const line = document.createElement("div");
    line.className = `console-line ${className}`;
    const no = document.createElement("span");
    no.className = "line-no";
    no.textContent = String(number).padStart(2, "0");
    const content = document.createElement("span");
    content.textContent = text;
    line.append(no, content);
    consoleOutput.appendChild(line);
  };

  const runAnalysis = () => {
    if (running) return;
    const { value, count } = countInput();
    if (!value) {
      showToast("请先输入一段序列", "error");
      sequenceInput.classList.add("invalid");
      sequenceInput.setAttribute("aria-invalid", "true");
      sequenceInput.focus();
      return;
    }
    if (activeType === "dna" && !/^[ATGCN]+$/i.test(value)) {
      showToast("DNA 序列仅支持 A、T、G、C、N", "error");
      sequenceInput.classList.add("invalid");
      sequenceInput.setAttribute("aria-invalid", "true");
      sequenceInput.focus();
      return;
    }
    running = true;
    runButton.disabled = true;
    runButton.setAttribute("aria-busy", "true");
    runButton.style.setProperty("--run-progress", "0");
    $$(".pane-tabs button").forEach((tab) => { tab.disabled = true; });
    engineButtons.forEach((button) => { button.disabled = true; });
    $("#run-label").textContent = "正在计算… 0%";
    resultCard.hidden = true;
    resultPlaceholder.hidden = false;
    runtimeOutput.textContent = "0.00s";
    consoleOutput.innerHTML = "";
    const startedAt = performance.now();
    const gc = activeType === "dna" ? ((value.match(/[GC]/gi) || []).length / value.length * 100).toFixed(1) : "—";
    const score = (0.88 + ((count * 17) % 11) / 100).toFixed(2);
    const steps = [
      "validating input format…",
      `indexing ${count} ${samples[activeType].label} · checksum ok`,
      `running ${engine}…`,
      "building compute graph · 4 nodes",
      "scoring candidates · batch complete",
      "analysis complete ✓"
    ];
    let step = 0;
    runTimer = window.setInterval(() => {
      addConsoleLine(step + 1, `$ ${steps[step]}`, step === steps.length - 1 ? "success" : "active");
      runtimeOutput.textContent = `${((performance.now() - startedAt) / 1000).toFixed(2)}s`;
      step += 1;
      const progress = step / steps.length;
      runButton.style.setProperty("--run-progress", String(progress));
      $("#run-label").textContent = `正在计算… ${Math.round(progress * 100)}%`;
      if (step >= steps.length) {
        clearInterval(runTimer);
        running = false;
        runButton.disabled = false;
        runButton.setAttribute("aria-busy", "false");
        $$(".pane-tabs button").forEach((tab) => { tab.disabled = false; });
        engineButtons.forEach((button) => { button.disabled = false; });
        $("#run-label").textContent = "再次运行";
        $("#result-gc").textContent = activeType === "dna" ? `${gc}%` : "N/A";
        $("#result-length").textContent = String(count);
        $("#result-score").textContent = score;
        $("#result-note").textContent = activeType === "dna"
          ? (Number(gc) >= 40 && Number(gc) <= 60 ? "GC 含量处于常见范围，序列通过基础质量检查。" : "GC 含量偏离常见范围，建议结合实验目的进一步评估。")
          : "输入格式有效，候选结构已完成本地演示评分。";
        resultPlaceholder.hidden = true;
        resultCard.hidden = false;
        showToast("分析完成 · 结果已在本地生成", "success");
      }
    }, 420);
  };
  runButton.addEventListener("click", runAnalysis);
  sequenceInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      runAnalysis();
    }
  });

  // Code examples.
  const codeExamples = {
    python: '<span class="code-purple">from</span> codon <span class="code-purple">import</span> Sequence, analyze\n\nsequence = Sequence(<span class="code-green">"ATGCGTACGTTAGCTAG"</span>)\nresult = analyze(sequence, engine=<span class="code-green">"sequence.scan"</span>)\n\n<span class="code-muted"># Open, structured, reproducible.</span>\n<span class="code-blue">print</span>(result.summary)',
    cli: '<span class="code-muted"># Install the open-source runtime</span>\n$ pip install codon-bio\n\n<span class="code-muted"># Run your first analysis</span>\n$ codon run sequence.fasta \\\n    --engine sequence.scan \\\n    --format json',
    js: '<span class="code-purple">import</span> { Sequence } <span class="code-purple">from</span> <span class="code-green">"@codon/bio"</span>;\n\n<span class="code-purple">const</span> sequence = <span class="code-purple">new</span> Sequence(<span class="code-green">"ATGCGTACGTTAGCTAG"</span>);\n<span class="code-purple">const</span> result = <span class="code-purple">await</span> sequence.analyze({\n  engine: <span class="code-green">"sequence.scan"</span>,\n  format: <span class="code-green">"json"</span>\n});\n\nconsole.log(result.summary);'
  };
  const plainCode = {
    python: 'from codon import Sequence, analyze\n\nsequence = Sequence("ATGCGTACGTTAGCTAG")\nresult = analyze(sequence, engine="sequence.scan")\n\n# Open, structured, reproducible.\nprint(result.summary)',
    cli: '# Install the open-source runtime\n$ pip install codon-bio\n\n# Run your first analysis\n$ codon run sequence.fasta \\\n    --engine sequence.scan \\\n    --format json',
    js: 'import { Sequence } from "@codon/bio";\n\nconst sequence = new Sequence("ATGCGTACGTTAGCTAG");\nconst result = await sequence.analyze({\n  engine: "sequence.scan",\n  format: "json"\n});\n\nconsole.log(result.summary);'
  };
  let activeCode = "python";
  setupTabs($(".code-tab-list"), (tab) => {
    activeCode = tab.dataset.code;
    $("#code-block").setAttribute("aria-labelledby", tab.id);
    $("#code-block").innerHTML = `<code>${codeExamples[activeCode]}</code>`;
  });
  $("#copy-code").addEventListener("click", async () => {
    const copyButton = $("#copy-code");
    try {
      await navigator.clipboard.writeText(plainCode[activeCode]);
      copyButton.textContent = "COPIED";
      copyButton.dataset.state = "copied";
      showToast("代码已复制到剪贴板", "success");
      window.setTimeout(() => { copyButton.textContent = "COPY"; delete copyButton.dataset.state; }, 1800);
    } catch {
      showToast("复制失败，请手动选择代码", "error");
    }
  });

  // Release dialog and honest prototype feedback.
  const releaseDialog = $("#release-dialog");
  const openRelease = () => {
    closeMenu();
    if (typeof releaseDialog.showModal === "function") releaseDialog.showModal();
    else releaseDialog.setAttribute("open", "");
  };
  $$("[data-open-release]").forEach((button) => button.addEventListener("click", openRelease));
  $(".dialog-close").addEventListener("click", () => releaseDialog.close());
  $("#release-dialog .btn").addEventListener("click", () => releaseDialog.close());
  releaseDialog.addEventListener("click", (event) => {
    if (event.target === releaseDialog) {
      const rect = releaseDialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) releaseDialog.close();
    }
  });
  $("#signup-form").addEventListener("submit", (event) => {
    event.preventDefault();
    openRelease();
  });

  let toastTimer;
  function showToast(message, type = "info") {
    const toast = $("#toast");
    toast.textContent = message;
    toast.dataset.type = type;
    toast.classList.remove("show");
    void toast.offsetWidth;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }
})();

(() => {
  "use strict";

  const STORAGE_KEY = "es6-array-methods-progress-v1";

  const LESSONS = [
    ["overview", "Five ways to use an array"],
    ["find", "Search with .find()"],
    ["forEach", "Loop with .forEach()"],
    ["filter", "Keep matches with .filter()"],
    ["map", "Transform with .map()"],
    ["reduce", "Total with .reduce()"],
    ["lab", "Final lab — Shopping cart"],
    ["cheatsheet", "Cheat sheet & quiz"],
  ];
  const ids = LESSONS.map((l) => l[0]);
  const titles = Object.fromEntries(LESSONS);

  const $ = (id) => document.getElementById(id);
  const sections = Array.from(document.querySelectorAll("section.lesson[data-lesson]"));
  const navItems = Array.from(document.querySelectorAll(".nav-item"));

  const sidebar = $("sidebar");
  const overlay = $("overlay");
  const topLesson = $("topLesson");
  const sideBar = $("sideBar");
  const topBar = $("topBar");
  const mobileBar = $("mobileBar");
  const sidePct = $("sidePct");
  const topPct = $("topPct");
  const sideCount = $("sideCount");
  const prevBtn = $("prevBtn");
  const nextBtn = $("nextBtn");
  const prevLabel = $("prevLabel");
  const nextLabel = $("nextLabel");
  const completeBtn = $("completeBtn");
  const completeLabel = $("completeLabel");
  const toastEl = $("toast");
  const toastText = $("toastText");

  let current = "overview";
  let completed = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      completed = new Set(saved.filter((id) => ids.includes(id)));
    }
  } catch (err) {
    completed = new Set();
  }

  /* ------------------------------ progress ------------------------------ */

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    } catch (err) {
      /* storage unavailable — ignore */
    }
  }

  function renderProgress() {
    const total = ids.length;
    const done = completed.size;
    const pct = Math.round((done / total) * 100);

    sideBar.style.width = pct + "%";
    topBar.style.width = pct + "%";
    mobileBar.style.width = pct + "%";
    sidePct.textContent = pct + "%";
    topPct.textContent = pct + "%";
    sideCount.textContent = `${done} of ${total} lessons complete`;

    navItems.forEach((item) => {
      const id = item.dataset.lesson;
      item.classList.toggle("active", id === current);
      item.classList.toggle("done", completed.has(id));
      if (id === current) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });
  }

  function renderFooter() {
    const idx = ids.indexOf(current);
    const isFirst = idx === 0;
    const isLast = idx === ids.length - 1;

    prevBtn.disabled = isFirst;
    nextBtn.disabled = isLast;
    prevLabel.textContent = isFirst ? "Start" : titles[ids[idx - 1]];
    nextLabel.textContent = isLast ? "Finish" : titles[ids[idx + 1]];

    const done = completed.has(current);
    completeBtn.classList.toggle("is-done", done);
    completeLabel.textContent = done ? "Completed" : "Mark as complete";

    topLesson.textContent = titles[current] || "";
  }

  function render() {
    renderProgress();
    renderFooter();
  }

  /* ----------------------------- navigation ----------------------------- */

  function navigate(id, updateHash = true) {
    if (!ids.includes(id)) id = "overview";
    current = id;

    sections.forEach((section) => {
      const show = section.dataset.lesson === id;
      section.classList.toggle("hidden", !show);
      if (show) {
        section.classList.remove("animate-rise");
        void section.offsetWidth;
        section.classList.add("animate-rise");
      }
    });

    if (updateHash) {
      try {
        history.replaceState(null, "", "#" + id);
      } catch (err) {
        /* file protocol — ignore */
      }
    }

    render();
    window.scrollTo({ top: 0, behavior: "auto" });
    closeSidebar();
  }

  function openSidebar() {
    sidebar.classList.remove("-translate-x-full");
    overlay.classList.remove("hidden");
  }

  function closeSidebar() {
    if (window.innerWidth < 1024) {
      sidebar.classList.add("-translate-x-full");
      overlay.classList.add("hidden");
    }
  }

  /* ------------------------------- toast -------------------------------- */

  let toastTimer;
  function toast(message) {
    toastText.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2300);
  }

  /* ---------------------------- code runner ----------------------------- */

  function fmtInner(value) {
    if (typeof value === "string") return JSON.stringify(value);
    if (value === undefined) return "undefined";
    if (typeof value === "number" || typeof value === "boolean" || value === null) return String(value);
    if (Array.isArray(value)) return "[" + value.map(fmtInner).join(", ") + "]";
    if (typeof value === "function") return "ƒ " + (value.name || "anonymous") + "()";
    try {
      const json = JSON.stringify(value);
      return json === undefined ? String(value) : json;
    } catch (err) {
      return String(value);
    }
  }

  function fmt(value) {
    if (typeof value === "string") return value;
    return fmtInner(value);
  }

  function execute(code, context) {
    const logs = [];
    let error = null;
    let result;

    const capture = (...args) => logs.push(args.map(fmt).join(" "));
    const originalLog = console.log;
    console.log = capture;

    try {
      const body = (context ? context + "\n" : "") + code;
      result = eval(body);
    } catch (err) {
      error = err && err.message ? err.message : String(err);
    } finally {
      console.log = originalLog;
    }

    return { logs, result, error };
  }

  function runCard(card) {
    const codeEl = card.querySelector("pre code");
    const out = card.querySelector(".code-output");
    if (!codeEl || !out) return;

    const code = codeEl.textContent;
    const context = card.dataset.context || "";
    const { logs, result, error } = execute(code, context);

    let text = logs.join("\n");
    if (error) {
      text += (text ? "\n" : "") + "Error: " + error;
    } else if (!text && result !== undefined) {
      text = "Returned: " + fmt(result);
    }
    if (!text) text = "(no output)";

    out.innerHTML = '<div class="output-head"><span class="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>Console</div>';
    const pre = document.createElement("pre");
    pre.textContent = text;
    if (error) pre.classList.add("error");
    out.appendChild(pre);

    out.classList.remove("hidden", "animate-rise");
    void out.offsetWidth;
    out.classList.add("animate-rise");
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        return true;
      } catch (err2) {
        return false;
      }
    }
  }

  /* ------------------------------- quiz --------------------------------- */

  const QUIZ = [
    { q: "You need the first item that matches a condition.", a: "find" },
    { q: "You need to log every item, without building a new array.", a: "forEach" },
    { q: "You need a new array with only the items that match.", a: "filter" },
    { q: "You need to transform every item into a new value.", a: "map" },
    { q: "You need one combined result, like a total.", a: "reduce" },
  ];
  const OPTIONS = ["find", "forEach", "filter", "map", "reduce"];

  const quizList = $("quizList");
  const quizScore = $("quizScore");
  const quizReset = $("quizReset");
  const answers = new Map();

  function updateQuizScore() {
    const score = answers.size;
    quizScore.textContent =
      score === QUIZ.length ? `${score} / ${QUIZ.length} — Perfect` : `${score} / ${QUIZ.length} correct`;
    quizScore.className =
      score === QUIZ.length
        ? "rounded-full bg-emerald-50 px-3 py-1 font-mono text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-200"
        : "rounded-full bg-slate-100 px-3 py-1 font-mono text-[11px] font-bold text-slate-600";
  }

  function renderQuiz() {
    quizList.innerHTML = QUIZ.map((item, i) => {
      const solved = answers.has(i);
      const chips = OPTIONS.map(
        (opt) =>
          `<button class="choice${solved && opt === item.a ? " correct" : ""}" data-choice="${opt}"${
            solved ? " disabled" : ""
          }>.${opt}()</button>`
      ).join("");
      return `
        <div class="quiz-q${solved ? " solved" : ""}" data-q="${i}">
          <div class="flex items-start gap-3">
            <span class="qnum">${String(i + 1).padStart(2, "0")}</span>
            <p class="flex-1 text-[13px] font-semibold leading-6 text-slate-700">${item.q}</p>
          </div>
          <div class="mt-3 flex flex-wrap gap-2 pl-9">${chips}</div>
        </div>`;
    }).join("");
    updateQuizScore();
  }

  quizList.addEventListener("click", (event) => {
    const btn = event.target.closest(".choice");
    if (!btn || btn.disabled) return;

    const qEl = btn.closest(".quiz-q");
    const qi = Number(qEl.dataset.q);
    if (answers.has(qi)) return;

    if (btn.dataset.choice === QUIZ[qi].a) {
      answers.set(qi, true);
      qEl.classList.add("solved");
      qEl.querySelectorAll(".choice").forEach((chip) => {
        chip.disabled = true;
        if (chip === btn) chip.classList.add("correct");
      });
      updateQuizScore();
      if (answers.size === QUIZ.length) toast("Quiz perfect — 5 / 5");
    } else {
      btn.classList.add("wrong");
      btn.disabled = true;
    }
  });

  quizReset.addEventListener("click", () => {
    answers.clear();
    renderQuiz();
  });

  /* -------------------------------- lab --------------------------------- */

  const labPrices = $("labPrices");
  const runLab = $("runLab");
  const labResults = $("labResults");

  function parsePrices(raw) {
    return (raw || "")
      .split(/[,\s]+/)
      .map((token) => Number(token))
      .filter((n) => Number.isFinite(n));
  }

  function runLabTasks() {
    const prices = parsePrices(labPrices.value);

    if (!prices.length) {
      labResults.innerHTML =
        '<p class="rounded-xl border border-dashed border-line bg-slate-50 px-4 py-6 text-center text-xs font-medium text-slate-500 sm:col-span-2">Enter at least one number, for example <span class="font-mono">30, 120, 50, 80</span>.</p>';
      return;
    }

    const eligible = prices.filter((price) => price >= 50);
    const discounted = eligible.map((price) => price - 10);
    const total = prices.reduce((sum, price) => sum + price, 0);
    const first = prices.find((price) => price >= 50);
    const discountedTotal = discounted.reduce((sum, price) => sum + price, 0);

    const rows = [
      ['Every price + " MAD"', prices.map((p) => p + " MAD").join("\n")],
      ["First price ≥ 50 MAD", first === undefined ? "undefined" : String(first)],
      ["Eligible prices (≥ 50)", fmt(eligible)],
      ["Original total", String(total)],
      ["Eligible minus 10 MAD", fmt(discounted)],
      ["Discounted total", String(discountedTotal)],
    ];

    labResults.innerHTML = rows
      .map(
        ([label, out], i) => `
        <div class="lab-row animate-rise" style="animation-delay:${i * 45}ms">
          <div class="flex items-center gap-2">
            <span class="task-num">${i + 1}</span>
            <span class="text-[11px] font-bold text-slate-500">${label}</span>
          </div>
          <pre>${out}</pre>
        </div>`
      )
      .join("");
  }

  runLab.addEventListener("click", runLabTasks);
  labPrices.addEventListener("keydown", (event) => {
    if (event.key === "Enter") runLabTasks();
  });

  /* --------------------------- global handlers -------------------------- */

  document.addEventListener("click", (event) => {
    const navItem = event.target.closest(".nav-item");
    if (navItem) {
      navigate(navItem.dataset.lesson);
      return;
    }

    const jump = event.target.closest("[data-jump]");
    if (jump) {
      navigate(jump.dataset.jump);
      return;
    }

    const copyBtn = event.target.closest(".copy-btn");
    if (copyBtn) {
      const card = copyBtn.closest(".code-card");
      const codeEl = card && card.querySelector("pre code");
      if (!codeEl) return;
      const original = copyBtn.textContent;
      copyText(codeEl.textContent).then((ok) => {
        copyBtn.textContent = ok ? "Copied" : "Failed";
        setTimeout(() => {
          copyBtn.textContent = original;
        }, 1200);
      });
      return;
    }

    const runBtn = event.target.closest(".run-btn");
    if (runBtn) {
      const card = runBtn.closest(".code-card");
      if (card) runCard(card);
      return;
    }

    const solutionBtn = event.target.closest(".solution-toggle");
    if (solutionBtn) {
      const exercise = solutionBtn.closest(".exercise");
      const solution = exercise && exercise.querySelector(".solution");
      if (!solution) return;
      const isOpen = solution.classList.toggle("hidden") === false;
      solutionBtn.classList.toggle("open", isOpen);
      const label = solutionBtn.querySelector(".sol-label");
      if (label) label.textContent = isOpen ? "Hide solution" : "Show solution";
    }
  });

  prevBtn.addEventListener("click", () => {
    const idx = ids.indexOf(current);
    if (idx > 0) navigate(ids[idx - 1]);
  });

  nextBtn.addEventListener("click", () => {
    const idx = ids.indexOf(current);
    if (idx < ids.length - 1) navigate(ids[idx + 1]);
  });

  completeBtn.addEventListener("click", () => {
    if (completed.has(current)) {
      completed.delete(current);
    } else {
      completed.add(current);
      if (completed.size === ids.length) {
        toast("Course complete — well done");
      } else {
        toast("Lesson complete");
      }
    }
    save();
    render();
  });

  $("menuBtn").addEventListener("click", openSidebar);
  $("closeSidebar").addEventListener("click", closeSidebar);
  overlay.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSidebar();
  });

  $("resetProgress").addEventListener("click", () => {
    if (!window.confirm("Reset all lesson progress and quiz answers?")) return;
    completed.clear();
    answers.clear();
    save();
    renderQuiz();
    render();
    toast("Progress reset");
  });

  /* -------------------------------- init -------------------------------- */

  renderQuiz();
  runLabTasks();

  const initial = (location.hash || "").replace("#", "");
  navigate(ids.includes(initial) ? initial : "overview", false);

  if (window.Prism && typeof window.Prism.highlightAll === "function") {
    window.Prism.highlightAll();
  }
})();

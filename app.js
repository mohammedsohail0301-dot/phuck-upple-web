(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
  }

  // Interactive Guide Tabs
  const tabs = document.querySelectorAll(".guide-tab");
  const panels = {
    mac: document.getElementById("tab-mac"),
    android: document.getElementById("tab-android"),
    verify: document.getElementById("tab-verify"),
  };

  function switchTab(target) {
    tabs.forEach((btn) => {
      const active = btn.dataset.tab === target;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    Object.entries(panels).forEach(([key, panel]) => {
      if (panel) panel.classList.toggle("active", key === target);
    });
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Jump straight to Verify tab from navbar link
  document.querySelectorAll('a[href="#verify-panel"]').forEach((link) => {
    link.addEventListener("click", () => {
      switchTab("verify");
    });
  });

  // One-click Copy Buttons
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetEl = document.getElementById(btn.dataset.copy);
      if (!targetEl) return;
      const text = targetEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = "COPIED ✓";
      showToast("COPIED TO CLIPBOARD ✓");
      setTimeout(() => {
        btn.textContent = prev;
      }, 1400);
    });
  });

  // Interactive Step Checkboxes + Tactical Progress Bar (localStorage)
  const STORAGE_KEY = "phuck_upple_guide_v1";
  const checks = document.querySelectorAll(".step-check");
  const progressFill = document.getElementById("progress-fill");
  const progressPct = document.getElementById("progress-pct");
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch (_) {
    saved = {};
  }

  function updateProgress() {
    let done = 0;
    checks.forEach((cb) => {
      const card = cb.closest(".step-card");
      if (cb.checked) {
        done += 1;
        if (card) card.classList.add("is-done");
      } else if (card) {
        card.classList.remove("is-done");
      }
    });
    const pct = checks.length ? Math.round((done / checks.length) * 100) : 0;
    progressFill.style.width = `${pct}%`;
    progressPct.textContent = `${pct}%`;
  }

  checks.forEach((cb) => {
    const id = cb.dataset.stepId;
    if (saved[id]) cb.checked = true;
    cb.addEventListener("change", () => {
      saved[id] = cb.checked;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch (_) {}
      updateProgress();
      if (cb.checked) showToast("STEP LOCKED IN ✓");
    });
  });
  updateProgress();

  // Video Controls
  const heroVideo = document.getElementById("hero-video");
  const btnVideoToggle = document.getElementById("btn-video-toggle");
  const btnVideoRestart = document.getElementById("btn-video-restart");

  if (heroVideo && btnVideoToggle) {
    btnVideoToggle.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        btnVideoToggle.textContent = "PAUSE";
      } else {
        heroVideo.pause();
        btnVideoToggle.textContent = "PLAY";
      }
    });
  }
  if (heroVideo && btnVideoRestart) {
    btnVideoRestart.addEventListener("click", () => {
      heroVideo.currentTime = 0;
      heroVideo.play().catch(() => {});
      if (btnVideoToggle) btnVideoToggle.textContent = "PAUSE";
    });
  }

  // 2.5D Cursor-Reactive Tilt Cards + Green Specular Glare
  if (!prefersReducedMotion) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      const strength = Number(card.dataset.tilt || 6);
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - ny) * strength;
        const ry = (nx - 0.5) * strength;
        card.style.setProperty("--gx", `${(nx * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(ny * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Scroll Reveal Animations
  const revealTargets = document.querySelectorAll(".step-card, .loadout-card");
  revealTargets.forEach((el) => el.classList.add("reveal"));
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("visible"));
  }

  // Live GitHub Star Count (graceful fallback if offline / rate-limited)
  const navStarCount = document.getElementById("nav-star-count");
  const modalStarCount = document.getElementById("modal-star-count");
  fetch("https://api.github.com/repos/mohammedsohail0301-dot/phuck-upple", {
    headers: { Accept: "application/vnd.github+json" },
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (!data || typeof data.stargazers_count !== "number") return;
      const count = data.stargazers_count.toLocaleString();
      if (navStarCount) navStarCount.textContent = count;
      if (modalStarCount) modalStarCount.textContent = count;
    })
    .catch(() => {});

  // Post-Download "LOOT SECURED" Modal (prompts 1-click GitHub star + next setup step)
  const lootModal = document.getElementById("loot-modal");
  const btnCloseLoot = document.getElementById("btn-close-loot");
  const lootMacBox = document.getElementById("loot-mac-box");
  const lootAndroidBox = document.getElementById("loot-android-box");

  function openLootModal(kind) {
    if (!lootModal) return;
    if (lootMacBox) lootMacBox.classList.toggle("hidden", kind !== "mac");
    if (lootAndroidBox) lootAndroidBox.classList.toggle("hidden", kind !== "android");
    lootModal.classList.remove("hidden");
  }

  function closeLootModal() {
    if (lootModal) lootModal.classList.add("hidden");
  }

  document.querySelectorAll('a[href$="phuck-upple.dmg"]').forEach((link) => {
    link.addEventListener("click", () => {
      setTimeout(() => openLootModal("mac"), 180);
    });
  });

  document.querySelectorAll('a[href$="app-release.apk"]').forEach((link) => {
    link.addEventListener("click", () => {
      setTimeout(() => openLootModal("android"), 180);
    });
  });

  if (btnCloseLoot) btnCloseLoot.addEventListener("click", closeLootModal);
  if (lootModal) {
    lootModal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeLootModal);
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLootModal();
  });

  // Ambient Tactical Floating Shards (Canvas)
  const canvas = document.getElementById("fx-canvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const shards = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 2 + Math.random() * 4.5,
      speed: 0.00018 + Math.random() * 0.00045,
      drift: (Math.random() - 0.5) * 0.00025,
      alpha: 0.12 + Math.random() * 0.35,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.025,
      color: Math.random() > 0.2 ? "#3DDC84" : "#F4F7F5",
    }));

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function frame() {
      ctx.clearRect(0, 0, width, height);
      for (const s of shards) {
        s.y -= s.speed;
        s.x += s.drift;
        s.rot += s.vr;
        if (s.y < -0.04) {
          s.y = 1.04;
          s.x = Math.random();
        }
        if (s.x < -0.04) s.x = 1.04;
        if (s.x > 1.04) s.x = -0.04;
        ctx.save();
        ctx.translate(s.x * width, s.y * height);
        ctx.rotate(s.rot);
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.8, s.size);
        ctx.lineTo(-s.size * 0.8, s.size * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
})();

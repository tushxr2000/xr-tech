(function () {
  const canvas = document.getElementById("ambientCanvas");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canvas && !prefersReduced) {
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, particles = [];
    const mouse = { x: -9999, y: -9999 };
    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(58, Math.max(24, Math.floor((width * height) / 26000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42, vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 2.1 + 1.0, hue: Math.random() > 0.3 ? "192, 132, 252" : "236, 72, 153"
      }));
    }
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    resize();
    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, 0.65)`; ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j], dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 130) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - dist / 130) * 0.22})`; ctx.lineWidth = 1; ctx.stroke();
          }
        }
        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 150) {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(233, 213, 255, ${(1 - md / 150) * 0.3})`; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("visible"); obs.unobserve(en.target); } });
    }, { threshold: 0.14 });
    revealEls.forEach(el => obs.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("visible"));
  }
  if (!prefersReduced) {
    document.querySelectorAll(".tilt-card").forEach(card => {
      card.addEventListener("mousemove", e => {
        const rect = card.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
        card.style.setProperty("--mx", `${x}px`); card.style.setProperty("--my", `${y}px`);
        card.style.transform = `perspective(900px) rotateX(${((y / rect.height) - 0.5) * -7}deg) rotateY(${((x / rect.width) - 0.5) * 7}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)"; });
    });
  }
  const menuToggle = document.getElementById("menuToggle"), navLinks = document.getElementById("navLinks");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach(l => l.addEventListener("click", () => navLinks.classList.remove("open")));
  }
  const form = document.getElementById("notifyForm"), emailInput = document.getElementById("notifyEmail"), statusEl = document.getElementById("notifyStatus");
  if (form && emailInput && statusEl) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const val = emailInput.value.trim();
      if (!val || !val.includes("@")) { statusEl.style.color = "#fca5a5"; statusEl.textContent = "Please enter a valid email address."; return; }
      statusEl.style.color = "#34d399"; statusEl.textContent = `Saved locally for ${val} — connect a form backend anytime before launch.`; emailInput.value = "";
    });
  }
})();

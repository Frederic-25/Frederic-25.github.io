/* ==========================================================================
   FREDERIC S — INTERACTIVE PORTFOLIO ENGINE
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  // Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  // Year stamp
  const yearNow = $('#yearNow');
  if (yearNow) yearNow.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     1. THEME TOGGLE (Dark Obsidian / Light Clinical Paper)
     ------------------------------------------------------------------------ */
  const html = document.documentElement;
  const savedTheme = localStorage.getItem('fs-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    html.setAttribute('data-theme', savedTheme);
  }

  function toggleTheme() {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('fs-theme', next);
    showToast(`Switched to ${next === 'dark' ? 'Obsidian Dark' : 'Clinical Light'} theme`);
  }

  $('#themeToggle')?.addEventListener('click', toggleTheme);

  /* ------------------------------------------------------------------------
     2. MOBILE MENU DRAWER
     ------------------------------------------------------------------------ */
  const menuToggle = $('#menuToggle');
  const mobileDrawer = $('#mobileDrawer');

  function setDrawer(open) {
    menuToggle?.classList.toggle('open', open);
    menuToggle?.setAttribute('aria-expanded', String(open));
    mobileDrawer?.classList.toggle('open', open);
    mobileDrawer?.setAttribute('aria-hidden', String(!open));
  }

  menuToggle?.addEventListener('click', () => {
    setDrawer(!mobileDrawer?.classList.contains('open'));
  });
  mobileDrawer?.addEventListener('click', (e) => {
    if (e.target === mobileDrawer) setDrawer(false);
  });
  $$('.mobile-link').forEach((link) => link.addEventListener('click', () => setDrawer(false)));

  /* ------------------------------------------------------------------------
     3. NEURAL CONSTELLATION CANVAS + PULSE WAVES
     ------------------------------------------------------------------------ */
  const canvas = $('#neuralCanvas');
  const ctx = canvas?.getContext('2d');
  const pulses = [];

  function emitPulse(x, y) {
    if (!canvas) return;
    pulses.push({
      x: x ?? canvas.width / 2,
      y: y ?? canvas.height / 2,
      r: 8,
      maxR: Math.max(canvas.width, canvas.height) * 0.45,
      alpha: 0.6,
    });
  }

  if (canvas && ctx && !prefersReducedMotion) {
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999 };
    const nodes = [];
    const nodeCount = window.innerWidth < 768 ? 34 : 62;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 1.1,
      });
    }

    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });

    window.addEventListener('click', (e) => {
      // Avoid emitting pulse on form input clicks
      if (e.target.closest('input, textarea, button, a')) return;
      emitPulse(e.clientX, e.clientY);
    });

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const isDark = html.getAttribute('data-theme') !== 'light';
      const nodeColor = isDark ? 'rgba(0, 229, 163, 0.55)' : 'rgba(5, 150, 105, 0.35)';
      const lineRGB = isDark ? '56, 189, 248' : '2, 132, 199';
      const pulseRGB = isDark ? '0, 229, 163' : '5, 150, 105';

      // Update & draw pulse rings
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        p.r += 6.5;
        p.alpha = Math.max(0, 0.55 * (1 - p.r / p.maxR));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${pulseRGB}, ${p.alpha})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        if (p.r >= p.maxR) pulses.splice(i, 1);
      }

      // Move & draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        // Subtle pointer attraction/drift
        const dxp = pointer.x - n.x;
        const dyp = pointer.y - n.y;
        const distP = Math.hypot(dxp, dyp);
        if (distP < 150 && distP > 1) {
          n.x -= (dxp / distP) * 0.45;
          n.y -= (dyp / distP) * 0.45;
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 130) {
            const alpha = (1 - d / 130) * (isDark ? 0.2 : 0.14);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRGB}, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(drawFrame);
    }

    drawFrame();
  }

  $('#signalPulseBtn')?.addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    emitPulse(rect.left + rect.width / 2, rect.top + rect.height / 2);
    showToast('Neural signal pulse transmitted ⚡');
  });

  /* ------------------------------------------------------------------------
     4. CURSOR GLOW, SPOTLIGHT & 3D TILT CARDS
     ------------------------------------------------------------------------ */
  const cursorGlow = $('#cursorGlow');
  if (cursorGlow && !prefersReducedMotion) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
      cursorGlow.classList.add('active');
    }, { passive: true });
    document.addEventListener('mouseleave', () => cursorGlow.classList.remove('active'));
  }

  $$('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    $$('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-2px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });

    $$('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.16;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. SCROLL PROGRESS, REVEAL OBSERVER & ACTIVE NAV SPY
     ------------------------------------------------------------------------ */
  const scrollBar = $('#scrollProgress');
  const navLinks = $$('.nav-link');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (scrollBar) scrollBar.style.width = `${pct.toFixed(1)}%`;

    let current = '';
    for (const sec of sections) {
      if (window.scrollY >= sec.offsetTop - 160) current = sec.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.02, rootMargin: '0px 0px -10px 0px' }
  );

  $$('.reveal:not(.is-visible)').forEach((el) => revealObserver.observe(el));

  // Ensure anchor jumps immediately reveal the target section
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', () => {
      const id = link.getAttribute('href');
      if (!id || id === '#') return;
      const target = $(id);
      if (target) {
        $$('.reveal', target).forEach((el) => el.classList.add('is-visible'));
        target.classList.add('is-visible');
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. ANIMATED COUNTERS & TYPING ROLE ROTATOR
     ------------------------------------------------------------------------ */
  function animateCounters() {
    $$('.counter').forEach((el) => {
      const target = parseFloat(el.dataset.target || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      if (prefersReducedMotion) {
        el.textContent = target.toFixed(decimals);
        return;
      }
      const start = performance.now();
      const duration = 1200;
      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = (target * eased).toFixed(decimals);
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  animateCounters();

  const roles = [
    'AI & Data Science Student',
    'ML Chatbot Developer',
    'IoT & ESP32 Prototyper',
    'CCNA Networking Certified',
    'Python · Java · C · SQL',
  ];
  const typedEl = $('#typedRole');
  if (typedEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tick() {
      const word = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        typedEl.textContent = word.slice(0, charIdx);
        if (charIdx === word.length) {
          deleting = true;
          return setTimeout(tick, 1800);
        }
        return setTimeout(tick, 62);
      } else {
        charIdx--;
        typedEl.textContent = word.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          return setTimeout(tick, 260);
        }
        return setTimeout(tick, 34);
      }
    }
    setTimeout(tick, 1600);
  }

  /* ------------------------------------------------------------------------
     7. BILINGUAL GREETING TOGGLE (English / Tamil)
     ------------------------------------------------------------------------ */
  let isTamil = false;
  $('#langToggle')?.addEventListener('click', () => {
    isTamil = !isTamil;
    const bubble = $('#greetingBubble');
    const btnText = $('#langGreeting');
    if (bubble) bubble.textContent = isTamil ? 'வணக்கம்! 👋' : 'Hello! 👋';
    if (btnText) btnText.textContent = isTamil ? 'தமிழ் · EN' : 'EN · தமிழ்';
    showToast(isTamil ? 'வணக்கம்! Spoken: Tamil & English' : 'Hello! Spoken: English & Tamil');
  });

  /* ------------------------------------------------------------------------
     8. INTERACTIVE SKILL EXPLORER
     ------------------------------------------------------------------------ */
  const skillDetailText = $('#skillDetailText');
  $$('#skillFilters .pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      $$('#skillFilters .pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.skillFilter;
      $$('#skillCloud .skill-chip').forEach((chip) => {
        const show = filter === 'all' || chip.dataset.cat === filter;
        chip.classList.toggle('dimmed', !show);
      });
    });
  });

  $$('#skillCloud .skill-chip').forEach((chip) => {
    const showDetail = () => {
      $$('#skillCloud .skill-chip').forEach((c) => c.classList.remove('selected'));
      chip.classList.add('selected');
      if (skillDetailText) skillDetailText.textContent = chip.dataset.detail || chip.textContent;
    };
    chip.addEventListener('mouseenter', showDetail);
    chip.addEventListener('click', showDetail);
  });

  /* ------------------------------------------------------------------------
     9. LAB 1: SMART IV BAG MONITORING SYSTEM SIMULATOR
     ------------------------------------------------------------------------ */
  const ivLab = $('#ivLab');
  const ivFluidRect = $('#ivFluidRect');
  const ivWavePath = $('#ivWavePath');
  const ivPercent = $('#ivPercent');
  const ivVolume = $('#ivVolume');
  const ivStatusBadge = $('#ivStatusBadge');
  const ivStatusText = $('#ivStatusText');
  const ivDrop = $('#ivDrop');
  const espLed = $('#espLed');
  const flowSlider = $('#flowRateSlider');
  const flowVal = $('#flowRateVal');
  const ivToggleBtn = $('#ivToggleBtn');
  const ivRefillBtn = $('#ivRefillBtn');
  const ivCriticalBtn = $('#ivCriticalBtn');
  const ivAckBtn = $('#ivAckBtn');
  const ivLog = $('#ivLog');

  let saline = 78; // percentage
  let flowRate = 1.5;
  let paused = false;
  let ivActive = false;
  let wavePhase = 0;
  let lastState = 'NORMAL';
  let alertAcked = false;

  if (ivLab) {
    const ivObs = new IntersectionObserver((entries) => {
      ivActive = entries[0]?.isIntersecting || false;
    }, { threshold: 0.1 });
    ivObs.observe(ivLab);
  }

  function timeStamp() {
    return new Date().toLocaleTimeString([], { hour12: false });
  }

  function pushLog(msg, level = 'ok') {
    if (!ivLog) return;
    const li = document.createElement('li');
    li.className = level;
    li.textContent = `[${timeStamp()}] ${msg}`;
    ivLog.prepend(li);
    while (ivLog.children.length > 7) ivLog.lastElementChild.remove();
  }

  function renderIV() {
    const clamped = Math.max(0, Math.min(100, saline));
    const rounded = Math.round(clamped);
    const ml = Math.round((clamped / 100) * 500);

    // Map 0-100% to bag interior Y (bottom=190, top=46)
    const fluidTop = 190 - (clamped / 100) * 144;
    if (ivFluidRect) {
      ivFluidRect.setAttribute('y', fluidTop.toFixed(1));
      ivFluidRect.setAttribute('height', (198 - fluidTop).toFixed(1));
    }

    // Gentle animated wave crest
    wavePhase += paused || flowRate === 0 ? 0.04 : 0.14;
    const amp = clamped <= 1 ? 0 : 3.2;
    const y1 = fluidTop + Math.sin(wavePhase) * amp;
    const y2 = fluidTop + Math.cos(wavePhase) * amp;
    if (ivWavePath) {
      ivWavePath.setAttribute(
        'd',
        `M30,${y1.toFixed(1)} Q60,${(y1 - amp * 1.4).toFixed(1)} 90,${y2.toFixed(1)} T150,${y1.toFixed(1)} L150,${(fluidTop + 16).toFixed(1)} L30,${(fluidTop + 16).toFixed(1)} Z`
      );
    }

    if (ivPercent) ivPercent.textContent = `${rounded}%`;
    if (ivVolume) ivVolume.textContent = String(ml);

    // Status determination
    let state = 'NORMAL';
    let colorTop = '#00E5A3';
    let colorBot = '#0891B2';
    if (clamped <= 15) {
      state = 'CRITICAL';
      colorTop = '#FF5C5C';
      colorBot = '#B91C1C';
    } else if (clamped <= 35) {
      state = 'WARNING';
      colorTop = '#FBBF24';
      colorBot = '#D97706';
    }

    if (ivLab) {
      ivLab.style.setProperty('--iv-color-top', colorTop);
      ivLab.style.setProperty('--iv-color-bot', colorBot);
    }
    if (espLed) espLed.setAttribute('fill', colorTop);

    if (ivStatusBadge && ivStatusText) {
      ivStatusBadge.className = `status-pill ${state === 'CRITICAL' ? 'status-critical' : state === 'WARNING' ? 'status-warning' : 'status-normal'}`;
      ivStatusText.textContent = state === 'CRITICAL' ? (alertAcked ? 'ALERT ACKED' : 'CRITICAL ALERT') : state;
    }

    if (ivAckBtn) {
      ivAckBtn.disabled = state !== 'CRITICAL' || alertAcked;
    }

    if (state !== lastState) {
      if (state === 'CRITICAL') {
        alertAcked = false;
        pushLog(`LOW SALINE (${rounded}%)! Blynk Wi-Fi alert sent to nurse.`, 'crit');
      } else if (state === 'WARNING') {
        pushLog(`Saline dropping (${rounded}%). Prepare replacement bag.`, 'warn');
      } else {
        alertAcked = false;
        pushLog(`Saline level nominal (${rounded}%). Monitoring active.`, 'ok');
      }
      lastState = state;
    }

    if (ivDrop) {
      const stopped = paused || flowRate === 0 || clamped <= 0;
      ivDrop.classList.toggle('paused', stopped);
      ivDrop.style.animationDuration = `${Math.max(0.35, 2.2 - flowRate * 0.35).toFixed(2)}s`;
    }
  }

  pushLog('ESP32 online · Ultrasonic sensor calibrated.', 'ok');
  pushLog('Saline 78% (390 mL) · Blynk dashboard synced.', 'ok');
  renderIV();

  setInterval(() => {
    if (ivActive && !paused && flowRate > 0 && saline > 0) {
      saline = Math.max(0, saline - flowRate * 0.18);
    }
    renderIV();
  }, 180);

  flowSlider?.addEventListener('input', () => {
    flowRate = parseFloat(flowSlider.value);
    if (flowVal) flowVal.textContent = `${flowRate.toFixed(1)}x`;
  });

  ivToggleBtn?.addEventListener('click', () => {
    paused = !paused;
    ivToggleBtn.textContent = paused ? 'Resume Drip' : 'Pause Drip';
    pushLog(paused ? 'Drip simulation paused.' : 'Drip simulation resumed.', 'ok');
  });

  ivRefillBtn?.addEventListener('click', () => {
    saline = 100;
    alertAcked = false;
    pushLog('New 500 mL saline bag mounted (100%).', 'ok');
    renderIV();
  });

  function triggerCriticalIV() {
    saline = 12;
    alertAcked = false;
    renderIV();
    showToast('Critical saline threshold simulated (12%)!');
  }

  ivCriticalBtn?.addEventListener('click', triggerCriticalIV);

  ivAckBtn?.addEventListener('click', () => {
    alertAcked = true;
    pushLog('Nurse acknowledged low-saline alert via Blynk.', 'warn');
    renderIV();
    showToast('Alert acknowledged · Standby for bag refill');
  });

  /* ------------------------------------------------------------------------
     10. LAB 2: AI CUSTOMER SUPPORT & PORTFOLIO CHATBOT DEMO
     ------------------------------------------------------------------------ */
  const chatMessages = $('#chatMessages');
  const chatForm = $('#chatForm');
  const chatInput = $('#chatInput');

  const intents = [
    {
      name: 'internship_experience',
      conf: '0.96',
      keywords: ['intern', 'rd infro', 'experience', 'work', 'company', 'dec', 'jan', 'chatbot'],
      reply:
        "Frederic completed an offline AI & Machine Learning internship at RD INFRO TECHNOLOGY (Dec 2025 – Jan 2026). He built an AI-Based Customer Support Chatbot, contributing to design, testing, performance tuning, and team collaboration.",
    },
    {
      name: 'smart_iv_project',
      conf: '0.97',
      keywords: ['iv', 'bag', 'saline', 'hospital', 'esp32', 'arduino', 'iot', 'sensor', 'blynk', 'project', 'ultrasonic'],
      reply:
        "His flagship hardware project is the Smart IV Bag Monitoring System! Using Arduino/ESP32, an ultrasonic sensor or load cell, Embedded C, Wi-Fi, and Blynk, it monitors saline levels in real time and alerts healthcare staff before a bag runs dry.",
    },
    {
      name: 'technical_skills',
      conf: '0.95',
      keywords: ['skill', 'stack', 'language', 'python', 'java', 'sql', 'html', 'git', 'github', 'bitbucket', 'tool', 'eclipse', 'vscode', 'canva'],
      reply:
        "Core languages: Python, Java, C, HTML, and SQL. Tools & VCS: VS Code, Eclipse, Canva, Git, GitHub, and Bitbucket. Applied tech: Machine Learning, Arduino/ESP32, IoT, Embedded C, and Prompt Engineering.",
    },
    {
      name: 'certifications_query',
      conf: '0.94',
      keywords: ['cert', 'ibm', 'cisco', 'ccna', 'infosys', 'springboard', 'prompt', 'netacad', 'credential'],
      reply:
        "Frederic holds 5 certifications: IBM SkillsBuild (Getting Started with AI), Cisco Netacad Online (CCNA: Intro to Networks), Infosys Springboard (Prompt Engineering), Cisco Netacad Offline (CCNA Certified), and RD INFRO TECHNOLOGY (AI & ML Internship).",
    },
    {
      name: 'education_profile',
      conf: '0.95',
      keywords: ['cgpa', 'college', 'ifet', 'education', 'school', 'degree', 'btech', 'score', 'hsc', 'mary', 'year', 'grade'],
      reply:
        "He is a 3rd-year B.Tech. Artificial Intelligence & Data Science student at IFET College of Engineering with an 8.08 CGPA (up to 6th sem, pursuing). Earlier, he completed HSC Computer Science at St. Mary's Matric Hr. Sec. School with 81%.",
    },
    {
      name: 'achievements_sports',
      conf: '0.93',
      keywords: ['achieve', 'award', 'handball', 'sport', 'ideaforge', 'jemech', 'technovation', 'event', 'symposium', 'runner'],
      reply:
        "Highlights: Runner-Up in Handball (28th Sports Day, IFET), plus participant at IDEAFORGE 2K26 (Vel Tech University), JEMECH_CIVCON'25 (St. Joseph's), and TECHNOVATION 2K25 (Mailam Engineering College).",
    },
    {
      name: 'contact_info',
      conf: '0.98',
      keywords: ['contact', 'email', 'phone', 'call', 'reach', 'linkedin', 'hire', 'location', 'villupuram', 'tamil'],
      reply:
        "You can reach Frederic at frederic4007@gmail.com or +91 6381134732 (Villupuram, Tamil Nadu). Also connect on GitHub (Frederic-25) and LinkedIn (/in/frederics). Speaks English & Tamil!",
    },
    {
      name: 'greeting',
      conf: '0.92',
      keywords: ['hi', 'hello', 'hey', 'vanakkam', 'greetings', 'namaste'],
      reply:
        "Hello / வணக்கம்! I'm Frederic's resume assistant. Ask me about his Smart IV Bag project, RD INFRO internship, skills, certifications, CGPA, or contact details.",
    },
  ];

  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]));
  }

  function addChatMessage(text, sender = 'bot', meta = '') {
    if (!chatMessages) return;
    const div = document.createElement('div');
    div.className = `chat-msg ${sender}`;
    div.innerHTML = `${escapeHTML(text)}${meta ? `<div class="intent-badge">${escapeHTML(meta)}</div>` : ''}`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function matchIntent(query) {
    const q = query.toLowerCase();
    let best = null;
    let bestScore = 0;

    for (const intent of intents) {
      let score = 0;
      for (const kw of intent.keywords) {
        if (q.includes(kw)) score += kw.length > 3 ? 2 : 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = intent;
      }
    }

    if (best) return best;
    return {
      name: 'fallback_guide',
      conf: '0.48',
      reply:
        "I'm scoped strictly to Frederic's verified resume! Try asking about his Smart IV Bag project, AI internship at RD INFRO, skills, CGPA, certifications, handball achievement, or contact info.",
    };
  }

  function handleUserQuery(text) {
    const clean = text.trim();
    if (!clean) return;
    addChatMessage(clean, 'user');
    const matched = matchIntent(clean);
    setTimeout(() => {
      addChatMessage(matched.reply, 'bot', `intent: ${matched.name} · conf: ${matched.conf}`);
    }, 320);
  }

  function resetChat() {
    if (!chatMessages) return;
    chatMessages.innerHTML = '';
    addChatMessage(
      "Hi! I'm an interactive intent-matching demo inspired by Frederic's AI Customer Support Chatbot internship. Pick a quick prompt below or type a question!",
      'bot',
      'intent: system_welcome · conf: 1.00'
    );
  }

  resetChat();
  $('#chatResetBtn')?.addEventListener('click', resetChat);

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!chatInput) return;
    handleUserQuery(chatInput.value);
    chatInput.value = '';
  });

  $$('.chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleUserQuery(btn.dataset.prompt || btn.textContent));
  });

  /* ------------------------------------------------------------------------
     11. LIVE GITHUB PUBLIC REPOS FETCHER (github.com/Frederic-25)
     ------------------------------------------------------------------------ */
  const reposContainer = $('#githubRepos');

  async function loadGitHubRepos() {
    if (!reposContainer) return;
    try {
      const res = await fetch('https://api.github.com/users/Frederic-25/repos?sort=updated&per_page=6', {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const repos = await res.json();

      if (!Array.isArray(repos) || repos.length === 0) {
        reposContainer.innerHTML = `
          <div class="gh-placeholder">
            <span>Connected to <code>github.com/Frederic-25</code> — no public repositories listed yet. New builds dropping soon!</span>
            <a href="https://github.com/Frederic-25" target="_blank" rel="noopener noreferrer" class="mini-btn">Follow on GitHub ↗</a>
          </div>`;
        return;
      }

      reposContainer.innerHTML = repos
        .map((repo) => `
          <a class="gh-repo-card" href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer">
            <h4>${escapeHTML(repo.name)}</h4>
            <p>${escapeHTML(repo.description || 'Explore source code and implementation details on GitHub.')}</p>
            <div class="gh-meta">
              <span>${escapeHTML(repo.language || 'Code')}</span>
              <span>★ ${Number(repo.stargazers_count || 0)}</span>
              <span>Forks: ${Number(repo.forks_count || 0)}</span>
            </div>
          </a>
        `)
        .join('');
    } catch {
      reposContainer.innerHTML = `
        <div class="gh-placeholder">
          <span>Unable to reach GitHub API live right now (offline or rate-limited). Visit Frederic's profile directly to browse repositories.</span>
          <a href="https://github.com/Frederic-25" target="_blank" rel="noopener noreferrer" class="mini-btn">Open github.com/Frederic-25 ↗</a>
        </div>`;
    }
  }
  loadGitHubRepos();

  /* ------------------------------------------------------------------------
     12. EXPERIENCE IMPACT TABS
     ------------------------------------------------------------------------ */
  $$('.impact-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      $$('.impact-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const target = tab.dataset.impact;
      $$('[data-impact-content]').forEach((list) => {
        list.classList.toggle('hidden', list.dataset.impactContent !== target);
      });
    });
  });

  /* ------------------------------------------------------------------------
     13. CERTIFICATIONS FILTER
     ------------------------------------------------------------------------ */
  $$('#certFilters .pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      $$('#certFilters .pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.certFilter;
      $$('#certGrid .cert-card').forEach((card) => {
        const show = filter === 'all' || card.dataset.certCat === filter;
        card.classList.toggle('hidden-card', !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     14. CONTACT COPY BUTTONS & MESSAGE COMPOSER
     ------------------------------------------------------------------------ */
  async function copyText(val, label) {
    try {
      await navigator.clipboard.writeText(val);
      showToast(`Copied ${label || val} ✓`);
    } catch {
      showToast(`Copy failed — ${val}`);
    }
  }

  $$('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy, btn.dataset.copy));
  });

  function buildMailDraft() {
    const name = ($('#senderName')?.value || '').trim() || 'Visitor';
    const email = ($('#senderEmail')?.value || '').trim();
    const message = ($('#senderMsg')?.value || '').trim();
    const subject = `Portfolio Inquiry from ${name}`;
    const body = `Hi Frederic,\n\n${message}\n\n— ${name}${email ? `\nReply to: ${email}` : ''}`;
    return { subject, body };
  }

  $('#contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const { subject, body } = buildMailDraft();
    window.location.href = `mailto:frederic4007@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast('Opening email composer draft…');
  });

  $('#copyDraftBtn')?.addEventListener('click', () => {
    const { subject, body } = buildMailDraft();
    copyText(`To: frederic4007@gmail.com\nSubject: ${subject}\n\n${body}`, 'message draft');
  });

  /* ------------------------------------------------------------------------
     15. RESUME QUICK VIEW MODAL
     ------------------------------------------------------------------------ */
  const resumeModal = $('#resumeModal');
  function setResumeModal(open) {
    resumeModal?.classList.toggle('open', open);
    resumeModal?.setAttribute('aria-hidden', String(!open));
    setDrawer(false);
  }

  $$('[data-open-resume]').forEach((btn) => btn.addEventListener('click', () => setResumeModal(true)));
  $('#closeResumeBtn')?.addEventListener('click', () => setResumeModal(false));
  $('#printResumeBtn')?.addEventListener('click', () => window.print());
  resumeModal?.addEventListener('click', (e) => {
    if (e.target === resumeModal) setResumeModal(false);
  });

  /* ------------------------------------------------------------------------
     16. COMMAND PALETTE (Ctrl+K / Cmd+K)
     ------------------------------------------------------------------------ */
  const cmdModal = $('#cmdModal');
  const cmdInput = $('#cmdInput');
  const cmdList = $('#cmdList');

  const commands = [
    { label: 'Jump to About & Skills', hint: 'Section 01', action: () => location.assign('#about') },
    { label: 'Jump to Interactive Labs', hint: 'Section 02', action: () => location.assign('#labs') },
    { label: 'Simulate Critical IV Alert (12%)', hint: 'Demo', action: () => { location.assign('#labs'); triggerCriticalIV(); } },
    { label: 'Ask Chatbot about Internship', hint: 'Demo', action: () => { location.assign('#labs'); handleUserQuery('Tell me about your internship'); } },
    { label: 'Jump to Experience', hint: 'Section 03', action: () => location.assign('#experience') },
    { label: 'Jump to Certifications', hint: 'Section 04', action: () => location.assign('#certifications') },
    { label: 'Jump to Achievements', hint: 'Section 05', action: () => location.assign('#achievements') },
    { label: 'Jump to Contact', hint: 'Section 06', action: () => location.assign('#contact') },
    { label: 'Open Printable Resume Sheet', hint: 'Modal', action: () => setResumeModal(true) },
    { label: 'Copy Email (frederic4007@gmail.com)', hint: 'Clipboard', action: () => copyText('frederic4007@gmail.com', 'email') },
    { label: 'Copy Phone (+91 6381134732)', hint: 'Clipboard', action: () => copyText('+91 6381134732', 'phone') },
    { label: 'Toggle Dark / Light Theme', hint: 'Appearance', action: toggleTheme },
    { label: 'Emit Neural Signal Pulse', hint: 'Visual', action: () => { emitPulse(); showToast('Neural signal pulse transmitted ⚡'); } },
    { label: 'Open GitHub (Frederic-25)', hint: 'External', action: () => window.open('https://github.com/Frederic-25', '_blank', 'noopener,noreferrer') },
    { label: 'Open LinkedIn (/in/frederics)', hint: 'External', action: () => window.open('https://www.linkedin.com/in/frederics/', '_blank', 'noopener,noreferrer') },
  ];

  let filteredCmds = [...commands];
  let selectedIdx = 0;

  function renderCmds() {
    if (!cmdList) return;
    cmdList.innerHTML = filteredCmds
      .map(
        (cmd, i) => `
        <button type="button" class="cmd-item ${i === selectedIdx ? 'selected' : ''}" data-idx="${i}">
          <span>${escapeHTML(cmd.label)}</span>
          <small>${escapeHTML(cmd.hint)}</small>
        </button>`
      )
      .join('');
    $$('.cmd-item', cmdList).forEach((btn) => {
      btn.addEventListener('click', () => runCmd(Number(btn.dataset.idx)));
    });
  }

  function runCmd(idx) {
    const cmd = filteredCmds[idx];
    if (!cmd) return;
    setCmdModal(false);
    cmd.action();
  }

  function setCmdModal(open) {
    cmdModal?.classList.toggle('open', open);
    cmdModal?.setAttribute('aria-hidden', String(!open));
    if (open) {
      if (cmdInput) cmdInput.value = '';
      filteredCmds = [...commands];
      selectedIdx = 0;
      renderCmds();
      setTimeout(() => cmdInput?.focus(), 40);
    }
  }

  $('#cmdTrigger')?.addEventListener('click', () => setCmdModal(true));
  $('#cmdClose')?.addEventListener('click', () => setCmdModal(false));
  cmdModal?.addEventListener('click', (e) => {
    if (e.target === cmdModal) setCmdModal(false);
  });

  cmdInput?.addEventListener('input', () => {
    const q = cmdInput.value.toLowerCase().trim();
    filteredCmds = commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
    selectedIdx = 0;
    renderCmds();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setCmdModal(!cmdModal?.classList.contains('open'));
      return;
    }
    if (e.key === 'Escape') {
      setCmdModal(false);
      setResumeModal(false);
      setDrawer(false);
      return;
    }
    if (cmdModal?.classList.contains('open')) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, filteredCmds.length);
        renderCmds();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + filteredCmds.length) % Math.max(1, filteredCmds.length);
        renderCmds();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        runCmd(selectedIdx);
      }
    }
  });
})();

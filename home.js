(() => {
  const steps = [
    {
      key: "who",
      q: "Кому требуется протезирование?",
      options: [
        { value: "себе", label: "Себе" },
        { value: "близкому", label: "Близкому" },
      ],
    },
    {
      key: "stage",
      q: "На каком вы этапе?",
      options: [
        { value: "впервые", label: "Впервые после ампутации" },
        { value: "повторно", label: "Нужна замена протеза" },
        { value: "подготовка", label: "Готовимся к ампутации" },
        { value: "сво", label: "Ранение в зоне СВО" },
        { value: "реабилитация", label: "Нужна реабилитация / школа ходьбы" },
      ],
    },
    {
      key: "docs",
      q: "Какие документы уже есть?",
      options: [
        { value: "ипра-сертификат", label: "ИПРА и электронный сертификат" },
        { value: "ипра", label: "Только ИПРА" },
        { value: "ничего", label: "Ничего нет — начинаем с нуля" },
        { value: "помогите", label: "Помогите понять, что нужно" },
      ],
    },
    {
      key: "city",
      q: "Из какого вы региона?",
      options: [
        { value: "Москва", label: "Москва и МО" },
        { value: "Санкт-Петербург", label: "Санкт-Петербург и ЛО" },
        { value: "Ростов-на-Дону", label: "Ростов-на-Дону" },
        { value: "Другой регион", label: "Другой регион" },
      ],
    },
  ];

  const answers = { who: "себе", stage: "", docs: "", city: "" }; /* Figma step1: Себе selected */
  let step = 0;
  let promoIndex = 0;

  const modal = document.getElementById("modal");
  const modalLead = document.getElementById("modal-lead");
  const toast = document.getElementById("toast");
  const quizBody = document.getElementById("quiz-body");
  const quizResult = document.getElementById("quiz-result");
  const menuBtn = document.getElementById("menu-btn");
  const menuDrawer = document.getElementById("menu-drawer");
  const stickyCta = document.getElementById("sticky-cta");
  const stickyCtaBtn = document.getElementById("sticky-cta-btn");
  const STICKY_LABEL = "Получить консультацию";
  const SUBMIT_LABEL = "Отправить";

  const labelOf = (key, value) => {
    const opt = steps.find((s) => s.key === key)?.options.find((o) => o.value === value);
    return opt?.label || value;
  };

  function showToast(text) {
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = text;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      toast.hidden = true;
    }, 2200);
  }

  function submitLead() {
    if (!modalLead) return;
    if (typeof modalLead.reportValidity === "function" && !modalLead.reportValidity()) return;
    closeModal();
    showToast("Макет: заявка принята, перезвоним");
  }

  function openModal() {
    if (!modal) return;
    const useSticky = Boolean(stickyCta?.classList.contains("is-on"));

    modal.classList.toggle("is-sticky-lead", useSticky);
    modal.classList.toggle("is-page-lead", !useSticky);
    modal.classList.add("is-open");

    if (useSticky && stickyCta && stickyCtaBtn) {
      stickyCta.classList.add("is-lead", "is-on");
      stickyCtaBtn.textContent = SUBMIT_LABEL;
      stickyCtaBtn.setAttribute("data-submit-lead", "");
    }

    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open", "is-sticky-lead", "is-page-lead");
    if (stickyCta && stickyCtaBtn) {
      stickyCta.classList.remove("is-lead");
      stickyCtaBtn.textContent = STICKY_LABEL;
      stickyCtaBtn.removeAttribute("data-submit-lead");
    }
    if (!videoBox || videoBox.hidden) document.body.style.overflow = "";
    if (typeof syncStickyCta === "function") syncStickyCta();
  }

  document.querySelectorAll("[data-open]").forEach((el) => {
    el.addEventListener("click", () => {
      if (el.hasAttribute("data-submit-lead")) {
        submitLead();
        return;
      }
      openModal();
    });
  });
  document.getElementById("close")?.addEventListener("click", closeModal);
  document.getElementById("modal-scrim")?.addEventListener("click", closeModal);
  modalLead?.addEventListener("submit", (e) => {
    e.preventDefault();
    submitLead();
  });

  function setMenuOpen(open) {
    if (!menuDrawer || !menuBtn) return;
    menuDrawer.hidden = !open;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  menuBtn?.addEventListener("click", () => {
    setMenuOpen(menuDrawer?.hidden !== false);
  });
  menuDrawer?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setMenuOpen(false));
  });

  const videoBox = document.getElementById("video-lightbox");
  const videoEl = document.getElementById("founder-video");
  function openVideo() {
    if (!videoBox || !videoEl) return;
    videoBox.hidden = false;
    document.body.style.overflow = "hidden";
    videoEl.muted = false;
    videoEl.volume = 1;
    videoEl.currentTime = 0;
    videoEl.play().catch(() => {});
  }
  function closeVideo() {
    if (!videoBox || !videoEl) return;
    videoEl.pause();
    videoBox.hidden = true;
    document.body.style.overflow = "";
  }
  document.getElementById("founder-play")?.addEventListener("click", openVideo);
  document.getElementById("video-close")?.addEventListener("click", closeVideo);

  /* Sticky CTA: после about; прячется у кнопки в process / contact */
  const aboutBlock = document.getElementById("about-block");
  const processCta = document.getElementById("process-cta");
  const contactCta = document.querySelector("#contact .btn--accent");
  const isMobileArtboard = Boolean(document.querySelector(".artboard--375"));

  function ctaReplacesSticky(el) {
    if (!el || !stickyCta) return false;
    const stickyH = stickyCta.offsetHeight || 96;
    const top = el.getBoundingClientRect().top;
    return top < window.innerHeight - stickyH + 8;
  }

  function syncStickyCta() {
    if (!stickyCta || !aboutBlock || !isMobileArtboard) return;
    if (modal?.classList.contains("is-sticky-lead")) {
      stickyCta.classList.add("is-on", "is-lead");
      stickyCta.setAttribute("aria-hidden", "false");
      return;
    }
    const aboutPassed = aboutBlock.getBoundingClientRect().top <= 0;
    const hideNearPageCta =
      ctaReplacesSticky(processCta) || ctaReplacesSticky(contactCta);
    const show = aboutPassed && !hideNearPageCta;
    stickyCta.classList.toggle("is-on", show);
    stickyCta.classList.remove("is-lead");
    stickyCta.setAttribute("aria-hidden", show ? "false" : "true");
  }

  window.addEventListener("scroll", syncStickyCta, { passive: true });
  window.addEventListener("resize", syncStickyCta);
  requestAnimationFrame(syncStickyCta);
  videoBox?.addEventListener("click", (e) => {
    if (e.target === videoBox) closeVideo();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (videoBox && !videoBox.hidden) closeVideo();
      else if (document.getElementById("quiz-modal") && !document.getElementById("quiz-modal").hidden) {
        document.getElementById("quiz-modal").hidden = true;
        if (!modal?.classList.contains("is-open")) document.body.style.overflow = "";
      } else if (modal?.classList.contains("is-open")) closeModal();
      if (menuDrawer && !menuDrawer.hidden) setMenuOpen(false);
    }
  });

  function setResultMode(on) {
    document.querySelector(".hero--figma")?.classList.toggle("hero--result", on);
  }

  function planForAnswers() {
    const forRelative = answers.who === "близкому";
    const needDocsHelp = ["ничего", "помогите"].includes(answers.docs);
    const isSvo = answers.stage === "сво";
    const isReplace = answers.stage === "повторно";
    const isPrep = answers.stage === "подготовка";
    const isRehab = answers.stage === "реабилитация";
    const stepsOut = [];

    if (forRelative) {
      stepsOut.push(
        "Разберём ситуацию близкого и подскажем, как вы можете помочь на каждом шаге"
      );
    }

    if (isSvo) {
      stepsOut.push(
        "Разберём статус и доступные меры поддержки — подскажем, с каких документов начать"
      );
    } else if (isReplace) {
      stepsOut.push(
        "Сверим, что не устраивает в текущем протезе, и зафиксируем задачи для нового изделия"
      );
    } else if (isPrep) {
      stepsOut.push(
        "Подготовим план до операции: документы, сроки и что важно сообщить хирургу"
      );
    } else if (isRehab) {
      stepsOut.push(
        "Оценим текущую ходьбу и подберём курс Школы ходьбы или настройку протеза"
      );
    } else {
      stepsOut.push(
        "Посмотрим, что уже есть на руках и объясним простыми словами про МСЭ, ИПРА и сертификат"
      );
    }

    if (needDocsHelp) {
      stepsOut.push("Бесплатно подготовим полный пакет документов");
    } else if (answers.docs === "ипра-сертификат") {
      stepsOut.push("Проверим ИПРА и сертификат и подскажем следующий шаг без лишних поездок");
    } else if (answers.docs === "ипра") {
      stepsOut.push("Дособерём недостающие документы и поможем оформить электронный сертификат");
    }

    if (!isRehab) {
      stepsOut.push("Подберем тип протеза под ваш запрос");
    }

    stepsOut.push(
      answers.city === "Другой регион"
        ? "Вы приезжаете только на снятие слепков, примерку и выдачу готового протеза — с учётом приезда из другого региона"
        : "Вы приезжаете только на снятие слепков, примерку и выдачу готового протеза"
    );

    stepsOut.push("Далее реабилитация и Школа ходьбы");

    return stepsOut;
  }

  function linkifyPlanStep(text) {
    return text
      .replace(
        /пакет документов/g,
        '<span class="plan-card__link">пакет документов</span>'
      )
      .replace(
        /тип протеза/g,
        '<span class="plan-card__link">тип протеза</span>'
      )
      .replace(
        /Школы ходьбы|Школа ходьбы/g,
        (m) => `<span class="plan-card__link">${m}</span>`
      );
  }

  function renderStep() {
    if (!quizBody || !quizResult) return;
    quizBody.hidden = false;
    quizResult.hidden = true;
    setResultMode(false);

    const data = steps[step];
    document.getElementById("quiz-q").textContent = data.q;
    document.getElementById("quiz-count").textContent = `${step + 1} / ${steps.length}`;

    const options = document.getElementById("quiz-options");
    options.innerHTML = data.options
      .map((o) => {
        const on = answers[data.key] === o.value;
        const icon = on ? "ic-radio-on-light" : "ic-radio-off-light";
        return `<button type="button" class="option${on ? " is-on" : ""}" role="radio" aria-checked="${on}" data-value="${o.value}">
          <img src="assets/figma/${icon}.svg" alt="" width="24" height="24" />
          <span>${o.label}</span>
        </button>`;
      })
      .join("");

    const nav = document.getElementById("quiz-nav");
    const nextLabel = step === steps.length - 1 ? "Получить план" : "Далее";
    nav.innerHTML =
      step === 0
        ? `<button class="btn btn--ink btn--block" type="button" id="quiz-next">${nextLabel}</button>`
        : `<button class="btn btn--soft" type="button" id="quiz-back">Назад</button>
           <button class="btn btn--ink" type="button" id="quiz-next">${nextLabel}</button>`;

    options.querySelectorAll(".option").forEach((btn) => {
      btn.addEventListener("click", () => {
        answers[data.key] = btn.dataset.value;
        renderStep();
      });
    });

    document.getElementById("quiz-back")?.addEventListener("click", () => {
      step -= 1;
      renderStep();
    });

    document.getElementById("quiz-next")?.addEventListener("click", () => {
      if (!answers[data.key]) {
        showToast("Выберите вариант");
        return;
      }
      if (step < steps.length - 1) {
        step += 1;
        renderStep();
        return;
      }
      showResult();
    });
  }

  function showResult() {
    quizBody.hidden = true;
    quizResult.hidden = false;
    setResultMode(true);

    const whoShort = { себе: "для себя", близкому: "для близкого" };
    const stageShort = {
      впервые: "заболевание/травма",
      повторно: "замена протеза",
      подготовка: "подготовка к ампутации",
      сво: "ранение в зоне СВО",
      реабилитация: "реабилитация / школа ходьбы",
    };
    const docsShort = {
      "ипра-сертификат": "ИПРА и сертификат",
      ипра: "только ИПРА",
      ничего: "помощь с документами",
      помогите: "помощь с документами",
    };
    const cityShort = {
      Москва: "Москва",
      "Санкт-Петербург": "Санкт-Петербург",
      "Ростов-на-Дону": "Ростов-на-Дону",
      "Другой регион": "другой регион",
    };

    const summary = [
      whoShort[answers.who] || labelOf("who", answers.who),
      stageShort[answers.stage] || labelOf("stage", answers.stage),
      docsShort[answers.docs] || labelOf("docs", answers.docs),
      cityShort[answers.city] || answers.city,
    ]
      .filter(Boolean)
      .join(", ");

    document.getElementById("plan-summary").textContent = summary;
    document.getElementById("plan-steps").innerHTML = planForAnswers()
      .map(
        (s, i) =>
          `<li><span class="plan-card__num">${i + 1}.</span><span class="plan-card__step">${linkifyPlanStep(s)}</span></li>`
      )
      .join("");
  }

  function resetQuiz() {
    answers.who = "себе";
    answers.stage = "";
    answers.docs = "";
    answers.city = "";
    step = 0;
    renderStep();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("plan-retry")?.addEventListener("click", resetQuiz);

  document.getElementById("memo-lead")?.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("Заявка с вашими ответами · макет");
  });

  const quizModal = document.getElementById("quiz-modal");
  function openQuizModal() {
    if (!quizModal) return;
    quizModal.hidden = false;
    document.body.style.overflow = "hidden";
    resetQuiz();
  }
  function closeQuizModal() {
    if (!quizModal) return;
    quizModal.hidden = true;
    if (!modal?.classList.contains("is-open") && (!videoBox || videoBox.hidden)) {
      document.body.style.overflow = "";
    }
  }
  document.getElementById("quiz-launch")?.addEventListener("click", openQuizModal);
  document.getElementById("quiz-modal-close")?.addEventListener("click", closeQuizModal);
  document.getElementById("quiz-modal-close-result")?.addEventListener("click", closeQuizModal);
  document.getElementById("quiz-modal-scrim")?.addEventListener("click", closeQuizModal);

  document.getElementById("memo-pdf")?.addEventListener("click", () =>
    showToast("Макет: PDF после согласования текста")
  );
  document.getElementById("memo-send")?.addEventListener("click", () =>
    showToast("Макет: ссылку можно будет отправить")
  );

  /* —— Promo carousel: loop + peek L/R + drag + dots —— */
  const promoTrack = document.getElementById("promo-track");
  const promoDots = () => [...document.querySelectorAll(".promo__dot")];
  let promoRealCount = 0;
  let promoJumping = false;

  function promoAllCards() {
    return promoTrack ? [...promoTrack.querySelectorAll(".promo__card")] : [];
  }

  function promoRealCards() {
    return promoAllCards().filter((c) => !c.hasAttribute("data-promo-clone"));
  }

  function promoCenterLeft(card) {
    if (!promoTrack || !card) return 0;
    return card.offsetLeft - (promoTrack.clientWidth - card.offsetWidth) / 2;
  }

  function setupPromoLoop() {
    if (!promoTrack || promoTrack.dataset.loopReady === "1") return;
    /* Desktop corner: без клонов карусели */
    if (promoTrack.closest(".promo--corner")) {
      promoRealCount = promoRealCards().length;
      promoTrack.dataset.loopReady = "1";
      return;
    }
    const reals = promoRealCards();
    promoRealCount = reals.length;
    if (promoRealCount < 2) return;

    const cloneLast = reals[promoRealCount - 1].cloneNode(true);
    const cloneFirst = reals[0].cloneNode(true);
    cloneLast.setAttribute("data-promo-clone", "last");
    cloneFirst.setAttribute("data-promo-clone", "first");
    cloneLast.setAttribute("aria-hidden", "true");
    cloneFirst.setAttribute("aria-hidden", "true");
    cloneLast.tabIndex = -1;
    cloneFirst.tabIndex = -1;
    promoTrack.prepend(cloneLast);
    promoTrack.append(cloneFirst);
    promoTrack.dataset.loopReady = "1";
  }

  function setPromoIndex(i, { scroll = false, smooth = true } = {}) {
    if (!promoRealCount) return;
    const logical = ((i % promoRealCount) + promoRealCount) % promoRealCount;
    promoIndex = logical;
    promoDots().forEach((d, di) => d.classList.toggle("is-on", di === promoIndex));
    if (scroll && promoTrack) {
      const cards = promoAllCards();
      /* DOM: [cloneLast, ...reals, cloneFirst] → real i at index i+1 */
      const card = cards[logical + 1];
      if (!card) return;
      promoTrack.scrollTo({
        left: promoCenterLeft(card),
        behavior: smooth ? "smooth" : "auto",
      });
    }
  }

  function nearestPromoDomIndex() {
    const cards = promoAllCards();
    if (!cards.length || !promoTrack) return 1;
    const target = promoTrack.scrollLeft + promoTrack.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, i) => {
      const center = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(center - target);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  function wrapPromoIfNeeded() {
    if (!promoTrack || !promoRealCount || promoJumping) return;
    const cards = promoAllCards();
    const dom = nearestPromoDomIndex();
    /* at leading clone → jump to real last; at trailing clone → jump to real first */
    if (dom === 0) {
      promoJumping = true;
      promoTrack.scrollTo({ left: promoCenterLeft(cards[promoRealCount]), behavior: "auto" });
      promoIndex = promoRealCount - 1;
      promoDots().forEach((d, di) => d.classList.toggle("is-on", di === promoIndex));
      requestAnimationFrame(() => {
        promoJumping = false;
      });
      return;
    }
    if (dom === cards.length - 1) {
      promoJumping = true;
      promoTrack.scrollTo({ left: promoCenterLeft(cards[1]), behavior: "auto" });
      promoIndex = 0;
      promoDots().forEach((d, di) => d.classList.toggle("is-on", di === promoIndex));
      requestAnimationFrame(() => {
        promoJumping = false;
      });
      return;
    }
    const logical = dom - 1;
    if (logical !== promoIndex) {
      promoIndex = logical;
      promoDots().forEach((d, di) => d.classList.toggle("is-on", di === promoIndex));
    }
  }

  function syncPromoFromScroll() {
    if (promoJumping) return;
    wrapPromoIfNeeded();
  }

  function syncPromoCardHeight() {
    const cards = promoAllCards();
    const texts = promoTrack?.querySelectorAll(".promo__card .promo__text");
    if (!cards.length || !texts?.length) return;

    let maxText = 0;
    texts.forEach((el) => {
      maxText = Math.max(maxText, Math.ceil(el.getBoundingClientRect().height));
    });
    const maxH = Math.max(159, 16 + 40 + 24 + maxText + 16);
    cards.forEach((card) => card.style.setProperty("--promo-card-h", `${maxH}px`));
  }

  function bindPromoDrag() {
    if (!promoTrack) return;
    let pointerId = null;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    promoTrack.addEventListener("pointerdown", (e) => {
      if (e.button != null && e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startScroll = promoTrack.scrollLeft;
      moved = false;
      promoTrack.classList.add("is-dragging");
      promoTrack.setPointerCapture(pointerId);
    });

    promoTrack.addEventListener("pointermove", (e) => {
      if (pointerId == null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      promoTrack.scrollLeft = startScroll - dx;
    });

    const endDrag = (e) => {
      if (pointerId == null || (e && e.pointerId !== pointerId)) return;
      promoTrack.classList.remove("is-dragging");
      try {
        promoTrack.releasePointerCapture(pointerId);
      } catch (_) {
        /* already released */
      }
      pointerId = null;
      wrapPromoIfNeeded();
      const cards = promoAllCards();
      const dom = nearestPromoDomIndex();
      const card = cards[dom];
      if (card) {
        promoTrack.scrollTo({ left: promoCenterLeft(card), behavior: "smooth" });
      }
    };

    promoTrack.addEventListener("pointerup", endDrag);
    promoTrack.addEventListener("pointercancel", endDrag);

    promoTrack.addEventListener(
      "click",
      (e) => {
        if (!moved) return;
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      },
      true
    );
  }

  promoTrack?.addEventListener(
    "scroll",
    () => {
      if (promoJumping) return;
      window.clearTimeout(syncPromoFromScroll._t);
      syncPromoFromScroll._t = window.setTimeout(syncPromoFromScroll, 60);
    },
    { passive: true }
  );

  promoTrack?.addEventListener(
    "wheel",
    (e) => {
      if (!promoTrack) return;
      const dx = e.deltaX;
      const dy = e.deltaY;
      if (Math.abs(dx) > Math.abs(dy)) return;
      if (dy === 0) return;
      e.preventDefault();
      promoTrack.scrollLeft += dy;
      window.clearTimeout(syncPromoFromScroll._t);
      syncPromoFromScroll._t = window.setTimeout(syncPromoFromScroll, 80);
    },
    { passive: false }
  );

  document.getElementById("promo-dots")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-promo-i]");
    if (!btn) return;
    setPromoIndex(Number(btn.dataset.promoI), { scroll: true, smooth: true });
  });

  setupPromoLoop();
  bindPromoDrag();

  requestAnimationFrame(() => {
    syncPromoCardHeight();
    setPromoIndex(0, { scroll: true, smooth: false });
  });
  window.addEventListener("resize", () => {
    syncPromoCardHeight();
    setPromoIndex(promoIndex, { scroll: true, smooth: false });
  });

  /* —— Direction picker —— */
  const dirCopy = {
    legs: {
      Голень: {
        title: "Голень",
        text: "После ампутации ниже колена. Гильза, крепление и стопа под вашу активность.",
        photo: "assets/client/prostheses/shin.png",
      },
      Бедро: {
        title: "Бедро",
        text: "Гильза, коленный модуль и стопа — под ваши возможности и задачи.",
        photo: "assets/client/prostheses/thigh.png",
      },
      Таз: {
        title: "Тазобедренный сустав",
        text: "После вычленения тазобедренного сустава. Согласуем гильзу, модули и стопу.",
        photo: "assets/client/prostheses/hip.png",
      },
    },
    hands: {
      Пальцы: {
        title: "Пальцы",
        text: "Форма, оттенок и посадка под задачу — от внешнего вида до бытовых действий.",
        photo: "assets/client/prostheses/fingers.png",
      },
      Кисть: {
        title: "Кисть",
        text: "Косметика, работа или бионика — комплектацию утвердит протезист после осмотра.",
        photo: "assets/client/prostheses/hand.png",
      },
      Предплечье: {
        title: "Предплечье",
        text: "Гильза и способ управления под быт и работу.",
        photo: "assets/client/prostheses/forearm.png",
      },
      Плечо: {
        title: "Плечо",
        text: "Крепление и повседневные действия — разбираем на консультации.",
        photo: "assets/client/prostheses/shoulder.png",
      },
    },
  };
  let family = "legs";

  function applyDir(key) {
    const row = dirCopy[family][key];
    if (!row) return;
    const title = document.getElementById("dir-title");
    const text = document.getElementById("dir-text");
    const photo = document.getElementById("dir-photo");
    if (title) title.textContent = row.title;
    if (text) text.textContent = row.text;
    if (photo) photo.src = row.photo;
  }

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("is-on"));
      tab.classList.add("is-on");
      family = tab.dataset.family;
      const legs = document.getElementById("levels-legs");
      const hands = document.getElementById("levels-hands");
      if (legs) legs.hidden = family !== "legs";
      if (hands) hands.hidden = family !== "hands";
      const box = family === "legs" ? legs : hands;
      box?.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-on"));
      const first = box?.querySelector(".chip");
      if (first) {
        first.classList.add("is-on");
        applyDir(first.textContent.trim());
      }
    });
  });

  document.querySelectorAll(".levels").forEach((box) => {
    box.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip || !box.contains(chip)) return;
      box.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-on"));
      chip.classList.add("is-on");
      applyDir(chip.textContent.trim());
    });
  });

  const initialLevel = document.querySelector(".levels:not([hidden]) .chip.is-on");
  if (initialLevel) applyDir(initialLevel.textContent.trim());

  renderStep();
})();

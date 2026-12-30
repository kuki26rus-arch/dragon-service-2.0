// === КОНСТАНТЫ КОНТАКТОВ (ЗАМЕНИ НА РЕАЛЬНЫЕ ПРИ НЕОБХОДИМОСТИ) ===
const PHONE_DISPLAY = "+7 (928) 115-80-77";
const PHONE_RAW = "+79281158077";
const MAX_DIALOG_URL = "";

document.addEventListener("DOMContentLoaded", () => {
  const formOpenedAt = Date.now();

  // 1. Привязка контактов из констант
  document.querySelectorAll(".js-phone-link").forEach(el => {
    el.href = `tel:${PHONE_RAW}`;
    if (el.classList.contains("js-phone-text")) el.textContent = PHONE_DISPLAY;
  });
    document.querySelectorAll(".js-max-link").forEach(el => {
    if (MAX_DIALOG_URL) {
      el.href = MAX_DIALOG_URL;
    } else {
      el.removeAttribute("target");
      el.href = "#contacts";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        if (navigator.clipboard) navigator.clipboard.writeText(PHONE_RAW).catch(() => {});
        const toast = document.getElementById("toastNotify");
        if (toast) {
          toast.innerHTML = `<strong>Номер ${PHONE_DISPLAY} скопирован!</strong><br>Откройте мессенджер <b>MAX</b> → Контакты → «+» → <b>Найти по номеру</b> и вставьте его.`;
          toast.style.display = "block";
          clearTimeout(window._toastTimer);
          window._toastTimer = setTimeout(() => { toast.style.display = "none"; }, 6500);
        }
      });
    }
  });

  // 2. Мобильный бургер
  const burgerBtn = document.getElementById("burgerBtn");
  const nav = document.getElementById("nav");
  if (burgerBtn && nav) {
    burgerBtn.addEventListener("click", () => nav.classList.toggle("is-open"));
    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => nav.classList.remove("is-open"));
    });
  }

  // 3. Генерация 18 зубьев и 8 заклёпок для SVG-шестерни (без стрелок)
    const teethGroup = document.getElementById("gearTeeth");
  const rivetsGroup = document.getElementById("gearRivets");
  const spokesGroup = document.getElementById("gearSpokes");
  const svgNS = "http://" + "www.w3.org/2000/svg";
  if (teethGroup && rivetsGroup) {
    teethGroup.innerHTML = "";
    rivetsGroup.innerHTML = "";
    if (spokesGroup) spokesGroup.innerHTML = "";
    for (let i = 0; i < 18; i++) {
      const angle = i * 20;
      const g = document.createElementNS(svgNS, "g");
      g.setAttribute("transform", `rotate(${angle} 210 210)`);
      const tooth = document.createElementNS(svgNS, "polygon");
      tooth.setAttribute("points", "195,12 225,12 231,52 189,52");
      tooth.setAttribute("fill", "url(#steelOuter)");
      tooth.setAttribute("stroke", "#0F172A");
      tooth.setAttribute("stroke-width", "1.5");
      const bevel = document.createElementNS(svgNS, "polygon");
      bevel.setAttribute("points", "198,15 222,15 226,48 194,48");
      bevel.setAttribute("fill", "none");
      bevel.setAttribute("stroke", "rgba(255,255,255,0.45)");
      bevel.setAttribute("stroke-width", "1");
      g.appendChild(tooth);
      g.appendChild(bevel);
      teethGroup.appendChild(g);
    }
    for (let i = 0; i < 8; i++) {
      const deg = i * 45;
      const rad = (deg * Math.PI) / 180;
      const cx = 210 + 153 * Math.cos(rad);
      const cy = 210 + 153 * Math.sin(rad);
      const bolt = document.createElementNS(svgNS, "circle");
      bolt.setAttribute("cx", cx.toFixed(1));
      bolt.setAttribute("cy", cy.toFixed(1));
      bolt.setAttribute("r", "6");
      bolt.setAttribute("fill", "url(#boltGrad)");
      bolt.setAttribute("stroke", "#090D16");
      bolt.setAttribute("stroke-width", "1.5");
      const hex = document.createElementNS(svgNS, "circle");
      hex.setAttribute("cx", cx.toFixed(1));
      hex.setAttribute("cy", cy.toFixed(1));
      hex.setAttribute("r", "2.2");
      hex.setAttribute("fill", "#0B0D11");
      rivetsGroup.appendChild(bolt);
      rivetsGroup.appendChild(hex);
    }
  }

  // 4. Умное воспроизведение фоновых видео по видимости в кадре
  const videos = document.querySelectorAll(".bg-video");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.play().catch(() => {});
        } else {
          entry.target.pause();
        }
      });
    }, { threshold: 0.15 });
    videos.forEach(v => observer.observe(v));
  }
  // 5. Кастомный мультиселект и калькулятор
  const ms = document.getElementById("serviceMultiselect");
  const msTrigger = document.getElementById("multiselectTrigger");
  const msTags = document.getElementById("multiselectTags");
  const msDone = document.getElementById("multiselectDone");
  const checkboxes = Array.from(document.querySelectorAll("#multiselectOptions input[type='checkbox']"));
  const totalPriceEl = document.getElementById("totalPrice");

  function openMs() { ms.classList.add("is-open"); msTrigger.setAttribute("aria-expanded", "true"); }
  function closeMs() { ms.classList.remove("is-open"); msTrigger.setAttribute("aria-expanded", "false"); }

  msTrigger.addEventListener("click", (e) => {
    if (e.target.closest(".ms-tag__remove")) return;
    ms.classList.contains("is-open") ? closeMs() : openMs();
  });
  msDone.addEventListener("click", closeMs);
  document.addEventListener("click", (e) => { if (!ms.contains(e.target)) closeMs(); });
  window.addEventListener("scroll", () => { if (ms.classList.contains("is-open")) closeMs(); }, { passive: true });

  function updateCalculator() {
    let total = 0;
    msTags.innerHTML = "";
    const checked = checkboxes.filter(cb => cb.checked);
    if (checked.length === 0) {
      msTags.innerHTML = '<span class="multiselect__placeholder">Нажмите, чтобы выбрать услуги...</span>';
    } else {
      checked.forEach(cb => {
        total += Number(cb.dataset.price || 0);
        const tag = document.createElement("span");
        tag.className = "ms-tag";
        tag.innerHTML = `${cb.dataset.title} <button type="button" class="ms-tag__remove" aria-label="Убрать">×</button>`;
        tag.querySelector(".ms-tag__remove").addEventListener("click", (e) => {
          e.stopPropagation();
          cb.checked = false;
          updateCalculator();
        });
        msTags.appendChild(tag);
      });
    }
    totalPriceEl.textContent = `${total.toLocaleString("ru-RU")} ₽`;
    document.getElementById("serviceError").textContent = "";
  }
  checkboxes.forEach(cb => cb.addEventListener("change", updateCalculator));

  // Автоподстановка услуги по кнопке "Записаться" из карточек
  document.querySelectorAll(".js-book-service").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetVal = btn.dataset.service;
      const cb = checkboxes.find(item => item.value === targetVal);
      if (cb && !cb.checked) { cb.checked = true; updateCalculator(); }
      document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
    });
  });

  // 6. Жёсткая маска телефона +7 (___) ___-__-__
  const phoneInput = document.getElementById("clientPhone");
  phoneInput.addEventListener("input", () => {
    let digits = phoneInput.value.replace(/\D/g, "");
    if (digits.startsWith("8")) digits = "7" + digits.slice(1);
    if (!digits.startsWith("7")) digits = "7" + digits;
    digits = digits.slice(0, 11);
    let formatted = "+7";
    if (digits.length > 1) formatted += " (" + digits.slice(1, 4);
    if (digits.length >= 4) formatted += ")";
    if (digits.length > 4) formatted += " " + digits.slice(4, 7);
    if (digits.length > 7) formatted += "-" + digits.slice(7, 9);
    if (digits.length > 9) formatted += "-" + digits.slice(9, 11);
    phoneInput.value = formatted;
  });

  // 7. Валидация формы + антиспам (honeypot + время > 2 сек)
  const form = document.getElementById("bookingForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const statusEl = document.getElementById("formStatus");
    const nameErr = document.getElementById("nameError");
    const phoneErr = document.getElementById("phoneError");
    const servErr = document.getElementById("serviceError");
    statusEl.textContent = ""; nameErr.textContent = ""; phoneErr.textContent = ""; servErr.textContent = "";

    if (document.getElementById("website").value !== "" || Date.now() - formOpenedAt < 2000) {
      statusEl.className = "form-status form-status--err";
      statusEl.textContent = "Ошибка проверки безопасности. Попробуйте ещё раз.";
      return;
    }

    let isValid = true;
    const selected = checkboxes.filter(cb => cb.checked);
    if (selected.length === 0) { servErr.textContent = "Выберите хотя бы одну услугу"; isValid = false; }

    const nameVal = document.getElementById("clientName").value.trim();
    const lettersCount = (nameVal.match(/[а-яА-ЯёЁa-zA-Z]/g) || []).length;
    if (lettersCount < 2) { nameErr.textContent = "Введите корректное имя (минимум 2 буквы)"; isValid = false; }

    const phoneDigits = phoneInput.value.replace(/\D/g, "");
    if (phoneDigits.length !== 11) { phoneErr.textContent = "Введите полный номер из 11 цифр"; isValid = false; }

    if (!isValid) return;

    statusEl.className = "form-status form-status--ok";
    statusEl.textContent = `Спасибо, ${nameVal}! Заявка на сумму ${totalPriceEl.textContent} принята. Мы скоро свяжемся с вами.`;
    form.reset();
    updateCalculator();
  });
});



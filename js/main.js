/**
 * MEN'S CHOICE BARBERSHOP - INTERACTIVE LOGIC
 * Скрипты управления интерфейсом, каруселями, модалками и анимациями
 */

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // 1. ШТОРКА НАВИГАЦИИ (Sticky & Semi-transparent on Scroll after Hero)
  // Требование: "На протяжении всего листания страницы шторка всегда висит, 
  // но становится слегка прозрачной при спуске после 1-ого блока."
  // ------------------------------------------------------------------------
  const headerWrapper = document.getElementById('headerWrapper');
  const heroSection = document.getElementById('about');

  function handleHeaderScroll() {
    if (!headerWrapper) return;
    
    // Определяем порог спуска (после завершения 1-го блока или > 150px)
    const heroThreshold = heroSection ? (heroSection.offsetHeight - 120) : 150;
    
    if (window.scrollY > heroThreshold) {
      headerWrapper.classList.add('header--scrolled');
    } else {
      headerWrapper.classList.remove('header--scrolled');
    }
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll(); // Проверка при первоначальной загрузке

  // ------------------------------------------------------------------------
  // 2. МОБИЛЬНОЕ МЕНЮ (Burger Toggle)
  // ------------------------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      mainNav.classList.toggle('active');
      document.body.classList.toggle('no-scroll', mainNav.classList.contains('active'));
    });

    // Закрываем меню при клике на навигационную ссылку
    mainNav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        mainNav.classList.remove('active');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  // ------------------------------------------------------------------------
  // 3. АКТИВНЫЕ ПУНКТЫ МЕНЮ ПРИ СКРОЛЛЕ
  // ------------------------------------------------------------------------
  const navLinks = document.querySelectorAll('.header-nav .nav-link[href^="#"]');
  const sections = document.querySelectorAll('section[id]');

  function highlightNavOnScroll() {
    const scrollY = window.pageYOffset;

    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 140;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', highlightNavOnScroll, { passive: true });

  // ------------------------------------------------------------------------
  // 4. КАРУСЕЛЬ (SERVICES & MASTERS CAROUSEL)
  // Набросок: "листание влево-вправо в виде карусели"
  // ------------------------------------------------------------------------
  function initCarousel(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const viewport = container.querySelector('.carousel-viewport');
    const track = container.querySelector('.carousel-track');
    const cards = container.querySelectorAll('.carousel-card');
    const prevBtn = container.querySelector('.carousel-btn-prev');
    const nextBtn = container.querySelector('.carousel-btn-next');
    const dotsContainer = container.querySelector('.carousel-dots');

    if (!track || cards.length === 0) return;

    let currentIndex = 0;

    function getVisibleCards() {
      if (window.innerWidth <= 640) return 1;
      if (window.innerWidth <= 1080) return 2;
      return 3;
    }

    function maxIndex() {
      return Math.max(0, cards.length - getVisibleCards());
    }

    // Создаем точки индикации
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      const dotsCount = maxIndex() + 1;
      for (let i = 0; i < dotsCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('carousel-dot');
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => {
          goToSlide(i);
        });
        dotsContainer.appendChild(dot);
      }
    }

    function updateCarousel() {
      const cardWidth = cards[0].offsetWidth;
      const gap = 24;
      const offset = currentIndex * (cardWidth + gap);
      track.style.transform = `translateX(-${offset}px)`;

      // Обновляем точки
      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll('.carousel-dot');
        dots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx === currentIndex);
        });
      }
    }

    function goToSlide(index) {
      currentIndex = Math.max(0, Math.min(index, maxIndex()));
      updateCarousel();
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
          currentIndex--;
        } else {
          currentIndex = maxIndex(); // циклический возврат в конец
        }
        updateCarousel();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (currentIndex < maxIndex()) {
          currentIndex++;
        } else {
          currentIndex = 0; // возврат в начало
        }
        updateCarousel();
      });
    }

    // Поддержка Touch / Swipe на мобильных
    let startX = 0;
    let isDragging = false;

    viewport.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      if (!isDragging) return;
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      if (Math.abs(diff) > 40) {
        if (diff > 0 && currentIndex < maxIndex()) {
          currentIndex++;
        } else if (diff < 0 && currentIndex > 0) {
          currentIndex--;
        }
        updateCarousel();
      }
      isDragging = false;
    });

    window.addEventListener('resize', () => {
      currentIndex = Math.min(currentIndex, maxIndex());
      updateCarousel();
    });
  }

  initCarousel('servicesCarousel');
  initCarousel('teamCarousel');

  // ------------------------------------------------------------------------
  // 5. ИНТЕРАКТИВНЫЙ БЛОК СЕРТИФИКАТОВ
  // Набросок: Номиналы (1000, 2000, 3000, 5000, 10000), "Купить онлайн",
  // "Также можно приобрести Подарочный сертификат на ресепшене".
  // ------------------------------------------------------------------------
  const denomButtons = document.querySelectorAll('.cert-denom-btn');
  const certDisplayAmount = document.getElementById('certDisplayAmount');
  const certModalAmount = document.getElementById('certModalAmount');

  let currentCertAmount = 3000;

  denomButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      denomButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const amount = btn.getAttribute('data-amount');
      currentCertAmount = amount;

      if (certDisplayAmount) {
        // Красивая микроанимация обновления суммы
        certDisplayAmount.style.opacity = '0';
        setTimeout(() => {
          certDisplayAmount.textContent = Number(amount).toLocaleString('ru-RU') + ' ₽';
          certDisplayAmount.style.opacity = '1';
        }, 150);
      }
    });
  });

  // Кнопка "Купить онлайн" сертификат
  const buyCertBtn = document.getElementById('buyCertBtn');
  if (buyCertBtn) {
    buyCertBtn.addEventListener('click', () => {
      openBookingModal({
        service: `Подарочный сертификат ${Number(currentCertAmount).toLocaleString('ru-RU')} ₽`,
        title: 'Оформление сертификата',
        subtitle: `Номинал: ${Number(currentCertAmount).toLocaleString('ru-RU')} ₽. Заполните данные для отправки.`
      });
    });
  }

  // ------------------------------------------------------------------------
  // 6. МОДАЛЬНОЕ ОКНО ОНЛАЙН-ЗАПИСИ
  // Кнопки: в шапке, герое, карточках услуг, у мастеров и плавающий виджет
  // ------------------------------------------------------------------------
  const bookingModal = document.getElementById('bookingModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const bookingForm = document.getElementById('bookingModalForm');
  const modalTitle = document.getElementById('modalTitle');
  const modalSubtitle = document.getElementById('modalSubtitle');
  const modalServiceSelect = document.getElementById('modalServiceSelect');
  const modalMasterSelect = document.getElementById('modalMasterSelect');

  function openBookingModal(options = {}) {
    if (!bookingModal) return;

    if (options.title && modalTitle) {
      modalTitle.textContent = options.title;
    } else if (modalTitle) {
      modalTitle.textContent = 'Онлайн-запись';
    }

    if (options.subtitle && modalSubtitle) {
      modalSubtitle.textContent = options.subtitle;
    } else if (modalSubtitle) {
      modalSubtitle.textContent = 'Выберите услугу, удобное время и мастера';
    }

    if (options.service && modalServiceSelect) {
      modalServiceSelect.value = options.service;
    }

    if (options.master && modalMasterSelect) {
      modalMasterSelect.value = options.master;
    }

    bookingModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeBookingModal() {
    if (!bookingModal) return;
    bookingModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeBookingModal);
  }

  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) {
        closeBookingModal();
      }
    });
  }

  // Назначаем открытие на все триггеры
  document.querySelectorAll('[data-open-booking]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const service = btn.getAttribute('data-service') || '';
      const master = btn.getAttribute('data-master') || '';
      openBookingModal({ service, master });
    });
  });

  // ------------------------------------------------------------------------
  // 7. МОДАЛЬНОЕ ОКНО "ПОДРОБНЕЕ ОБ УСЛУГЕ / МАСТЕРЕ"
  // ------------------------------------------------------------------------
  const detailsModal = document.getElementById('detailsModal');
  const detailsModalClose = document.getElementById('detailsModalClose');
  const detailsModalTitle = document.getElementById('detailsModalTitle');
  const detailsModalContent = document.getElementById('detailsModalContent');
  const detailsModalBookBtn = document.getElementById('detailsModalBookBtn');

  const serviceDetailsData = {
    'Мужская стрижка': {
      title: 'Мужская стрижка',
      price: '1 300 ₽',
      time: '50-60 мин',
      text: 'Классическая или трендовая стрижка ножницами и машинкой. В услугу входит: мытье головы до и после стрижки профессиональным мужским шампунем, подбор формы стрижки с учетом формы головы и структуры волос, укладка премиальной косметикой, бритье шеи шейвером.'
    },
    'Стрижка бороды': {
      title: 'Стрижка и моделирование бороды',
      price: '900 ₽',
      time: '35-45 мин',
      text: 'Создание четких контуров и идеальной формы бороды. Включает распаривание горячим полотенцем с эфирными маслами, оформление контуров бритвой, стрижку машинкой и ножницами, нанесение питательного масла или бальзама для бороды.'
    },
    'Стрижка машинкой': {
      title: 'Стрижка машинкой (1/2 насадки)',
      price: '800 ₽',
      time: '30-40 мин',
      text: 'Короткая спортивная стрижка машинкой с переходом (Fade) одной или двумя насадками. Включает мытье головы и окантовку.'
    },
    'Детская стрижка': {
      title: 'Детская стрижка (от 4 до 10 лет)',
      price: '1 000 ₽',
      time: '40-50 мин',
      text: 'Аккуратная стильная стрижка для юных джентльменов в дружелюбной и спокойной атмосфере. Включает мытье головы и укладку.'
    },
    'Стрижка на удлинённых волосах': {
      title: 'Стрижка на удлинённых волосах',
      price: '1 800 ₽',
      time: '60-80 мин',
      text: 'Работа со сложными текстурами, удлиненными формами (каре, гранж, маллет). Мытье, уходовая маска, стрижка и премиальная укладка.'
    },
    'Камуфляж седины': {
      title: 'Камуфляж седины (борода / голова)',
      price: 'от 900 ₽',
      time: '25-30 мин',
      text: 'Тонирование седых волос специальным безаммиачным красителем. Естественный результат без эффекта парика — цвет мягко смывается в течение 3-4 недель.'
    }
  };

  const masterDetailsData = {
    'Алима': {
      title: 'Барбер Алима',
      rank: 'Топ-Барбер',
      experience: 'Опыт работы: более 5 лет',
      text: 'Эксперт в филигранных переходах (Fade), стрижках любой сложности и моделировании бороды. Алима тонко чувствует стиль каждого клиента, умеет подчеркнуть статус и индивидуальность. Прошла повышение квалификации в ведущих академиях страны.'
    },
    'Андрей': {
      title: 'Барбер Андрей',
      rank: 'Старший Барбер',
      experience: 'Опыт работы: 6 лет',
      text: 'Мастер классических форм, удлиненных стрижек и королевского бритья опасной бритвой. Досконально знает геометрию стрижки и правильный уход за кожей лица и бородой.'
    },
    'Сабриддин': {
      title: 'Барбер Сабриддин',
      rank: 'Барбер-Профи',
      experience: 'Опыт работы: 4 года',
      text: 'Специализируется на современных трендовых стрижках, графичных окантовках и камуфляже седины. Всегда подберет идеальное укладочное средство под ваш тип волос.'
    }
  };

  function openDetailsModal(data, bookItemName, bookItemType) {
    if (!detailsModal) return;
    detailsModalTitle.textContent = data.title;
    
    let html = '';
    if (data.price) {
      html += `<div style="display:flex; justify-content:space-between; margin-bottom:14px; font-weight:700; color:var(--gold-primary); font-size:1.15rem;">
        <span>Стоимость: ${data.price}</span>
        <span>${data.time || ''}</span>
      </div>`;
    }
    if (data.rank) {
      html += `<div style="margin-bottom:12px; color:var(--gold-light); font-weight:700; font-size:0.95rem;">${data.rank} • ${data.experience}</div>`;
    }
    html += `<p style="color:var(--color-text-secondary); line-height:1.6; font-size:0.92rem;">${data.text}</p>`;

    detailsModalContent.innerHTML = html;

    if (detailsModalBookBtn) {
      detailsModalBookBtn.onclick = () => {
        detailsModal.classList.remove('active');
        if (bookItemType === 'master') {
          openBookingModal({ master: bookItemName });
        } else {
          openBookingModal({ service: bookItemName });
        }
      };
    }

    detailsModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  if (detailsModalClose) {
    detailsModalClose.addEventListener('click', () => {
      detailsModal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }

  if (detailsModal) {
    detailsModal.addEventListener('click', (e) => {
      if (e.target === detailsModal) {
        detailsModal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  document.querySelectorAll('[data-details-service]').forEach(btn => {
    btn.addEventListener('click', () => {
      const serviceKey = btn.getAttribute('data-details-service');
      const data = serviceDetailsData[serviceKey] || {
        title: serviceKey,
        price: 'По прайсу',
        text: 'Профессиональная услуга от мастеров барбершопа MEN\'S CHOICE. Высокое качество и внимание к деталям.'
      };
      openDetailsModal(data, serviceKey, 'service');
    });
  });

  document.querySelectorAll('[data-details-master]').forEach(btn => {
    btn.addEventListener('click', () => {
      const masterKey = btn.getAttribute('data-details-master');
      const data = masterDetailsData[masterKey] || {
        title: `Барбер ${masterKey}`,
        rank: 'Мастер',
        experience: 'Профессионал своего дела',
        text: 'Опытный мастер мужского зала MEN\'S CHOICE.'
      };
      openDetailsModal(data, masterKey, 'master');
    });
  });

  // ------------------------------------------------------------------------
  // 8. ОТПРАВКА ФОРМ (МОДАЛКА И КОНТАКТНАЯ ФОРМА) + TOAST
  // ------------------------------------------------------------------------
  const toastNotice = document.getElementById('toastNotice');
  const toastMessage = document.getElementById('toastMessage');

  function showToast(message) {
    if (!toastNotice) return;
    toastMessage.textContent = message;
    toastNotice.classList.add('show');
    setTimeout(() => {
      toastNotice.classList.remove('show');
    }, 4500);
  }

  function handleFormSubmit(form, successMsg) {
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : 'Отправить';
      if (submitBtn) {
        submitBtn.innerHTML = 'Отправка...';
        submitBtn.disabled = true;
      }

      setTimeout(() => {
        form.reset();
        if (submitBtn) {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
        closeBookingModal();
        showToast(successMsg);
      }, 700);
    });
  }

  handleFormSubmit(bookingForm, 'Ваша заявка принята! Администратор MEN\'S CHOICE свяжется с вами в течение 5 минут для подтверждения.');
  
  const contactsForm = document.getElementById('contactsForm');
  handleFormSubmit(contactsForm, 'Спасибо! Ваше обращение получено, мы перезвоним вам в ближайшее время.');

  // ------------------------------------------------------------------------
  // 9. МАСКА ТЕЛЕФОНА (ДЛЯ УДОБСТВА КЛИЕНТА)
  // ------------------------------------------------------------------------
  const phoneInputs = document.querySelectorAll('input[type="tel"]');
  phoneInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      let value = input.value.replace(/\D/g, '');
      if (value.startsWith('7') || value.startsWith('8')) {
        value = value.substring(1);
      }
      let formatted = '+7 ';
      if (value.length > 0) formatted += '(' + value.substring(0, 3);
      if (value.length >= 4) formatted += ') ' + value.substring(3, 6);
      if (value.length >= 7) formatted += '-' + value.substring(6, 8);
      if (value.length >= 9) formatted += '-' + value.substring(8, 10);
      input.value = formatted.substring(0, 18);
    });
  });

  // ------------------------------------------------------------------------
  // 10. SCROLL REVEAL (Плавное появление блоков при прокрутке)
  // ------------------------------------------------------------------------
  const revealElements = document.querySelectorAll('[data-reveal]');
  
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('revealed'));
  }
});

/* ============================================================
   山岚 · 摄影作品集  —  3D 魔幻交互脚本 v2
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 加载层 ---------- */
  window.addEventListener("load", function () {
    var loader = document.getElementById("loader");
    if (loader) setTimeout(function () { loader.classList.add("is-hidden"); }, 600);
  });

  /* ---------- 当前年份 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 全局魔法粒子背景层 ---------- */
  var bgCanvas = document.getElementById("magicBg");
  if (bgCanvas) {
    var ctx = bgCanvas.getContext("2d");
    var bgParticles = [];
    var BG_COUNT = 60;

    function resizeBg() {
      bgCanvas.width = window.innerWidth;
      bgCanvas.height = window.innerHeight;
    }
    resizeBg();
    window.addEventListener("resize", resizeBg);

    var bgColors = ["rgba(74,108,247,", "rgba(200,107,250,", "rgba(79,195,247,", "rgba(124,77,255,"];
    for (var i = 0; i < BG_COUNT; i++) {
      bgParticles.push({
        x: Math.random() * bgCanvas.width,
        y: Math.random() * bgCanvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        color: bgColors[Math.floor(Math.random() * bgColors.length)],
        alpha: Math.random() * 0.6 + 0.2,
        pulse: Math.random() * Math.PI * 2,
      });
    }

    function animateBg() {
      requestAnimationFrame(animateBg);
      ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
      var time = Date.now() * 0.001;

      // 绘制星座连线
      for (var i = 0; i < bgParticles.length; i++) {
        for (var j = i + 1; j < bgParticles.length; j++) {
          var dx = bgParticles[i].x - bgParticles[j].x;
          var dy = bgParticles[i].y - bgParticles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            var lineAlpha = (1 - dist / 120) * 0.3;
            ctx.strokeStyle = "rgba(74,108,247," + lineAlpha + ")";
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(bgParticles[i].x, bgParticles[i].y);
            ctx.lineTo(bgParticles[j].x, bgParticles[j].y);
            ctx.stroke();
          }
        }
      }

      for (var i = 0; i < bgParticles.length; i++) {
        var p = bgParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.02;

        // 边界回弹
        if (p.x < 0) p.x = bgCanvas.width;
        if (p.x > bgCanvas.width) p.x = 0;
        if (p.y < 0) p.y = bgCanvas.height;
        if (p.y > bgCanvas.height) p.y = 0;

        var pulseAlpha = p.alpha * (0.5 + Math.sin(p.pulse) * 0.5);
        var radius = Math.max(0.1, p.r * (0.8 + Math.sin(p.pulse) * 0.2));

        // 发光圆点
        var gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 6);
        gradient.addColorStop(0, p.color + pulseAlpha + ")");
        gradient.addColorStop(1, p.color + "0)");
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 6, 0, Math.PI * 2);
        ctx.fill();

        // 核心亮点
        ctx.fillStyle = p.color + (pulseAlpha * 1.5) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    animateBg();
  }

  /* ---------- 导航：滚动状态 / 进度条 / 高亮 ---------- */
  var nav = document.getElementById("nav");
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");
  var progress = document.getElementById("scrollProgress");
  var links = Array.prototype.slice.call(document.querySelectorAll("[data-link]"));
  var sections = ["home", "work", "about", "contact"].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle("is-scrolled", y > 40);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    }
    var current = sections[0] ? sections[0].id : "";
    for (var i = 0; i < sections.length; i++) {
      var rect = sections[i].getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.4 && rect.bottom >= window.innerHeight * 0.2) {
        current = sections[i].id;
        break;
      }
    }
    var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
    navLinks.forEach(function (l) {
      l.classList.toggle("is-active", l.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 移动端菜单 ---------- */
  function closeMenu() {
    if (navMenu) navMenu.classList.remove("is-open");
    if (navToggle) navToggle.classList.remove("is-open");
    document.body.style.overflow = "";
  }
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
  }
  document.querySelectorAll(".nav__link").forEach(function (l) {
    l.addEventListener("click", closeMenu);
  });

  /* ---------- 平滑滚动 ---------- */
  links.forEach(function (link) {
    link.addEventListener("click", function (e) {
      var target = link.getAttribute("href");
      if (target && target.charAt(0) === "#") {
        var el = document.querySelector(target);
        if (el) {
          e.preventDefault();
          var top = el.getBoundingClientRect().top + window.scrollY - 0;
          window.scrollTo({ top: top, behavior: "smooth" });
        }
      }
    });
  });

  /* ---------- 滚动揭示动画 ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal, .reveal-img, .reveal-3d, .section-head--3d"));

  function applyReveal(el) {
    if (el.classList.contains("is-in")) return;
    var siblings = el.parentNode ? el.parentNode.querySelectorAll(".reveal, .reveal-img, .reveal-3d") : [];
    var delay = 0;
    for (var i = 0; i < siblings.length; i++) {
      if (siblings[i] === el) { delay = i * 80; break; }
    }
    el.style.transitionDelay = delay + "ms";
    el.classList.add("is-in");
  }

  function inView(el) {
    var r = el.getBoundingClientRect();
    var trigger = window.innerHeight * 0.92;
    return r.top < trigger && r.bottom > window.innerHeight * 0.02;
  }

  function checkReveals() {
    for (var i = 0; i < revealEls.length; i++) {
      if (inView(revealEls[i])) applyReveal(revealEls[i]);
    }
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          applyReveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  var ticking = false;
  function onRevealScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      checkReveals();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onRevealScroll, { passive: true });
  window.addEventListener("resize", onRevealScroll, { passive: true });

  checkReveals();
  window.addEventListener("load", function () { setTimeout(checkReveals, 200); });
  setTimeout(checkReveals, 600);
  setTimeout(checkReveals, 1500);

  /* ---------- 魔法光标 ---------- */
  var magicCursor = document.getElementById("magicCursor");
  var magicCursorTrail = document.getElementById("magicCursorTrail");
  var isTouch = window.matchMedia("(pointer: coarse)").matches;

  if (magicCursor && magicCursorTrail && !isTouch) {
    var cursorX = 0, cursorY = 0;
    var trailX = 0, trailY = 0;

    document.addEventListener("mousemove", function (e) {
      cursorX = e.clientX;
      cursorY = e.clientY;
      magicCursor.style.left = cursorX + "px";
      magicCursor.style.top = cursorY + "px";
    });

    function animateTrail() {
      trailX += (cursorX - trailX) * 0.15;
      trailY += (cursorY - trailY) * 0.15;
      magicCursorTrail.style.left = trailX + "px";
      magicCursorTrail.style.top = trailY + "px";
      requestAnimationFrame(animateTrail);
    }
    animateTrail();

    var hoverTargets = document.querySelectorAll("a, button, .grid__item, input, textarea, .social__link");
    hoverTargets.forEach(function (el) {
      el.addEventListener("mouseenter", function () { magicCursor.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { magicCursor.classList.remove("is-hover"); });
    });
  }

  /* ---------- 3D 卡片悬浮效果 ---------- */
  var gridItems = document.querySelectorAll(".grid__item");
  gridItems.forEach(function (item) {
    var shine = document.createElement("div");
    shine.className = "shine";
    item.appendChild(shine);

    item.addEventListener("mousemove", function (e) {
      var rect = item.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var centerX = rect.width / 2;
      var centerY = rect.height / 2;
      var rotateX = ((y - centerY) / centerY) * -12;
      var rotateY = ((x - centerX) / centerX) * 12;
      item.style.setProperty("--rx", rotateX + "deg");
      item.style.setProperty("--ry", rotateY + "deg");
    });

    item.addEventListener("mouseleave", function () {
      item.style.setProperty("--rx", "0deg");
      item.style.setProperty("--ry", "0deg");
      item.style.transform = "perspective(1000px) rotateX(0) rotateY(0) translateZ(0)";
    });
  });

  /* ---------- 关于我头像 3D 跟随鼠标 ---------- */
  var portraitWrap = document.querySelector(".about__portrait-wrap");
  if (portraitWrap && !isTouch) {
    portraitWrap.addEventListener("mousemove", function (e) {
      var rect = portraitWrap.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      var portrait = portraitWrap.querySelector(".about__portrait");
      if (portrait) {
        portrait.style.transform = "perspective(1000px) rotateY(" + (x * 15) + "deg) rotateX(" + (-y * 15) + "deg) translateZ(20px)";
      }
    });
    portraitWrap.addEventListener("mouseleave", function () {
      var portrait = portraitWrap.querySelector(".about__portrait");
      if (portrait) {
        portrait.style.transform = "perspective(1000px) rotateY(-5deg) translateZ(0)";
      }
    });
  }

  /* ---------- 区块标题 3D 深度视差 ---------- */
  var sectionHeads = document.querySelectorAll(".section-head--3d");
  if (!isTouch) {
    window.addEventListener("scroll", function () {
      sectionHeads.forEach(function (head) {
        var rect = head.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          var progress = 1 - (rect.top / window.innerHeight);
          var title = head.querySelector(".section-head__title");
          var index = head.querySelector(".section-head__index");
          var sub = head.querySelector(".section-head__sub");
          if (title) title.style.transform = "translateZ(" + (40 + progress * 20) + "px)";
          if (index) index.style.transform = "translateZ(" + (20 + progress * 10) + "px)";
          if (sub) sub.style.transform = "translateZ(" + (25 + progress * 15) + "px)";
        }
      });
    }, { passive: true });
  }

  /* ---------- 视差滚动 ---------- */
  var parallaxEls = document.querySelectorAll(".hero__content");
  window.addEventListener("scroll", function () {
    var scrollY = window.scrollY || document.documentElement.scrollTop;
    parallaxEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        var offset = (window.innerHeight - rect.top) * 0.3 * 0.3;
        el.style.transform = "translateY(" + offset + "px)";
      }
    });
  }, { passive: true });

  /* ---------- 灯箱 ---------- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCaption = document.getElementById("lightboxCaption");
  var lbClose = document.getElementById("lightboxClose");
  var lbPrev = document.getElementById("lightboxPrev");
  var lbNext = document.getElementById("lightboxNext");
  var gallery = [];
  var currentIdx = 0;

  function collectGallery() {
    gallery = [];
    document.querySelectorAll(".grid__item img").forEach(function (img) {
      var fig = img.closest(".grid__item");
      gallery.push({
        src: img.src,
        caption: fig ? fig.getAttribute("data-caption") : ""
      });
    });
  }
  collectGallery();

  function openLightbox(idx) {
    currentIdx = idx;
    showImage();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function showImage() {
    var item = gallery[currentIdx];
    if (!item) return;
    lbImg.style.opacity = 0;
    setTimeout(function () {
      lbImg.src = item.src;
      lbImg.alt = item.caption;
      lbCaption.textContent = item.caption;
      lbImg.style.opacity = 1;
    }, 180);
  }
  function navImg(dir) {
    currentIdx = (currentIdx + dir + gallery.length) % gallery.length;
    showImage();
  }

  document.querySelectorAll(".grid__item").forEach(function (fig) {
    fig.addEventListener("click", function () {
      var img = fig.querySelector("img");
      var idx = gallery.findIndex(function (g) { return g.src === img.src; });
      if (idx >= 0) openLightbox(idx);
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", function () { navImg(-1); });
  if (lbNext) lbNext.addEventListener("click", function () { navImg(1); });
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox || e.target.classList.contains("lightbox__aura")) closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") navImg(-1);
    else if (e.key === "ArrowRight") navImg(1);
  });

  /* ---------- 联系表单 + 提交粒子爆发 + 3D 成功卡片 ---------- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");
  var formSuccess = document.getElementById("formSuccess");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.querySelector("#name");
      var email = form.querySelector("#email");
      var message = form.querySelector("#message");
      var valid = true;
      [name, email, message].forEach(function (f) {
        if (!f.value.trim()) { f.classList.add("invalid"); valid = false; }
        else { f.classList.remove("invalid"); }
      });
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      if (!emailOk) { email.classList.add("invalid"); valid = false; }

      if (!valid) {
        status.textContent = "请完整填写所有字段，并确认邮箱格式。";
        status.className = "form__status is-err";
        return;
      }

      // 提交按钮粒子爆发效果
      var submitBtn = form.querySelector(".form__submit");
      if (submitBtn) {
        var btnRect = submitBtn.getBoundingClientRect();
        burstParticles(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2);
      }

      status.textContent = "发送中……";
      status.className = "form__status";
      setTimeout(function () {
        status.textContent = "感谢留言，" + name.value.trim() + "。我会在 48 小时内回复你。";
        status.className = "form__status is-ok";
        form.reset();

        // 显示 3D 翻转成功卡片
        if (formSuccess) {
          formSuccess.classList.add("is-show");
          // 3秒后翻转到背面
          setTimeout(function () {
            formSuccess.classList.add("is-flip");
          }, 2500);
          // 6秒后收起
          setTimeout(function () {
            formSuccess.classList.remove("is-show");
            formSuccess.classList.remove("is-flip");
          }, 6000);
        }
      }, 900);
    });
    form.querySelectorAll("input, textarea").forEach(function (f) {
      f.addEventListener("input", function () { f.classList.remove("invalid"); });
    });
  }

  /* ---------- 粒子爆发函数 ---------- */
  function burstParticles(originX, originY) {
    var burstCanvas = document.createElement("canvas");
    burstCanvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;";
    burstCanvas.width = window.innerWidth;
    burstCanvas.height = window.innerHeight;
    document.body.appendChild(burstCanvas);
    var bctx = burstCanvas.getContext("2d");

    var burstParts = [];
    var burstColors = ["#4a6cf7", "#c86bfa", "#4fc3f7", "#7c4dff", "#ffd76b"];
    for (var i = 0; i < 40; i++) {
      var angle = (Math.PI * 2 * i) / 40 + Math.random() * 0.3;
      var speed = Math.random() * 6 + 3;
      burstParts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: Math.random() * 3 + 1,
        color: burstColors[Math.floor(Math.random() * burstColors.length)],
        life: 1,
      });
    }

    function animateBurst() {
      bctx.clearRect(0, 0, burstCanvas.width, burstCanvas.height);
      var alive = false;
      for (var i = 0; i < burstParts.length; i++) {
        var p = burstParts[i];
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.vx *= 0.98;
        p.life -= 0.02;

        bctx.globalAlpha = Math.max(0, p.life);
        bctx.fillStyle = p.color;
        bctx.shadowBlur = 10;
        bctx.shadowColor = p.color;
        bctx.beginPath();
        bctx.arc(p.x, p.y, Math.max(0.1, p.r * p.life), 0, Math.PI * 2);
        bctx.fill();
      }
      bctx.globalAlpha = 1;
      bctx.shadowBlur = 0;

      if (alive) {
        requestAnimationFrame(animateBurst);
      } else {
        burstCanvas.remove();
      }
    }
    animateBurst();
  }

  /* ---------- 社交链接占位提示 ---------- */
  document.querySelectorAll(".social__link").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var name = a.getAttribute("data-social");
      if (status) {
        status.textContent = name + " 链接为占位示例，请替换为真实地址。";
        status.className = "form__status";
        status.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });

  /* ---------- 社交链接 3D 倾斜跟随 ---------- */
  var socialLinks = document.querySelectorAll(".social__link");
  if (!isTouch) {
    socialLinks.forEach(function (link) {
      link.addEventListener("mousemove", function (e) {
        var rect = link.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        var icon = link.querySelector(".social__icon");
        if (icon) {
          icon.style.transform = "perspective(600px) rotateY(" + (x * 30) + "deg) rotateX(" + (-y * 30) + "deg) translateZ(15px) scale(1.1)";
        }
        var info = link.querySelector(".social__info");
        if (info) {
          info.style.transform = "translateZ(" + (Math.abs(x) * 10 + Math.abs(y) * 10) + "px)";
        }
      });
      link.addEventListener("mouseleave", function () {
        var icon = link.querySelector(".social__icon");
        var info = link.querySelector(".social__info");
        if (icon) icon.style.transform = "";
        if (info) info.style.transform = "";
      });
    });
  }

  /* ---------- 灯箱粒子轨道环绕 ---------- */
  var orbitCanvas = document.getElementById("lightboxOrbit");
  var orbitAnim = null;
  function startOrbit() {
    if (!orbitCanvas) return;
    var octx = orbitCanvas.getContext("2d");
    orbitCanvas.width = window.innerWidth;
    orbitCanvas.height = window.innerHeight;

    var cx = window.innerWidth / 2;
    var cy = window.innerHeight / 2;
    var orbitParticles = [];
    var orbitColors = ["#4a6cf7", "#c86bfa", "#4fc3f7", "#7c4dff"];

    for (var i = 0; i < 30; i++) {
      var angle = (Math.PI * 2 * i) / 30;
      var radius = 250 + Math.random() * 150;
      var speed = 0.003 + Math.random() * 0.005;
      orbitParticles.push({
        angle: angle,
        radius: radius,
        radiusVar: radius,
        speed: speed,
        r: Math.random() * 2 + 1,
        color: orbitColors[Math.floor(Math.random() * orbitColors.length)],
        alpha: Math.random() * 0.5 + 0.3,
        pulse: Math.random() * Math.PI * 2,
        tilt: Math.random() * 0.3 + 0.1,
      });
    }

    function animateOrbit() {
      octx.clearRect(0, 0, orbitCanvas.width, orbitCanvas.height);

      for (var i = 0; i < orbitParticles.length; i++) {
        var p = orbitParticles[i];
        p.angle += p.speed;
        p.pulse += 0.03;
        p.radiusVar = p.radius + Math.sin(p.pulse) * 20;

        var x = cx + Math.cos(p.angle) * p.radiusVar;
        var y = cy + Math.sin(p.angle) * p.radiusVar * p.tilt;

        var pulseAlpha = p.alpha * (0.6 + Math.sin(p.pulse) * 0.4);
        var rad = Math.max(0.1, p.r * (0.8 + Math.sin(p.pulse) * 0.2));

        var gradient = octx.createRadialGradient(x, y, 0, x, y, rad * 5);
        gradient.addColorStop(0, p.color);
        gradient.addColorStop(1, "transparent");
        octx.globalAlpha = pulseAlpha;
        octx.fillStyle = gradient;
        octx.beginPath();
        octx.arc(x, y, rad * 5, 0, Math.PI * 2);
        octx.fill();

        octx.fillStyle = p.color;
        octx.beginPath();
        octx.arc(x, y, rad, 0, Math.PI * 2);
        octx.fill();
      }
      octx.globalAlpha = 1;
      orbitAnim = requestAnimationFrame(animateOrbit);
    }
    animateOrbit();
  }
  function stopOrbit() {
    if (orbitAnim) {
      cancelAnimationFrame(orbitAnim);
      orbitAnim = null;
    }
    if (orbitCanvas) {
      var octx = orbitCanvas.getContext("2d");
      octx.clearRect(0, 0, orbitCanvas.width, orbitCanvas.height);
    }
  }

  // 在灯箱打开/关闭时启动/停止粒子轨道
  var origOpenLightbox = openLightbox;
  var origCloseLightbox = closeLightbox;
  // 包装已有的灯箱打开/关闭函数
  if (typeof openLightbox === "function") {
    var _openLightbox = openLightbox;
    openLightbox = function (idx) {
      _openLightbox(idx);
      startOrbit();
    };
  }
  if (typeof closeLightbox === "function") {
    var _closeLightbox = closeLightbox;
    closeLightbox = function () {
      _closeLightbox();
      stopOrbit();
    };
  }

  /* ---------- 项目标题滚动 3D 深度 ---------- */
  var projects = document.querySelectorAll(".project");
  if (!isTouch) {
    window.addEventListener("scroll", function () {
      projects.forEach(function (proj) {
        var rect = proj.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          var head = proj.querySelector(".project__head");
          var title = proj.querySelector(".project__title");
          var desc = proj.querySelector(".project__desc");
          if (head) {
            var progress = 1 - (rect.top / window.innerHeight);
            var tilt = (0.5 - progress) * 8;
            head.style.transform = "perspective(1200px) rotateX(" + tilt + "deg)";
          }
        }
      });
    }, { passive: true });
  }

  /* ---------- 鼠标移动驱动极光层 ---------- */
  var aurora = document.getElementById("aurora");
  if (aurora && !isTouch) {
    document.addEventListener("mousemove", function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 30;
      var y = (e.clientY / window.innerHeight - 0.5) * 20;
      aurora.style.transform = "translate(" + x + "px, " + y + "px)";
    });
  }

})();

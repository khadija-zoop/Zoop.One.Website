(function () {
  "use strict";

  /* ---------- Solutions mega menu ---------- */
  var trigger = document.getElementById("solutionsTrigger");
  var menu = document.getElementById("solutionsMenu");

  function closeMenu() {
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  }
  function toggleMenu() {
    var isOpen = trigger.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      menu.hidden = false;
      trigger.setAttribute("aria-expanded", "true");
    }
  }
  trigger.addEventListener("click", function (e) {
    e.stopPropagation();
    toggleMenu();
  });
  document.addEventListener("click", function (e) {
    if (!menu.hidden && !menu.contains(e.target) && e.target !== trigger) closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Generic viewport/track carousel (used for proof + module carousel) ---------- */
  function makeCarousel(viewport, track, itemSelector, opts) {
    opts = opts || {};
    var items = Array.prototype.slice.call(track.querySelectorAll(itemSelector));
    if (!items.length) return null;
    var index = 0;
    var visible = opts.visible || 1;

    function gapPx() {
      var style = getComputedStyle(track);
      return parseFloat(style.columnGap || style.gap || "0") || 0;
    }

    function maxIndex() {
      return Math.max(0, items.length - visible);
    }

    function update() {
      var itemWidth = items[0].getBoundingClientRect().width;
      var offset = index * (itemWidth + gapPx());
      track.style.transform = "translateX(-" + offset + "px)";
      if (opts.onUpdate) opts.onUpdate(index, maxIndex());
    }

    function goTo(i) {
      index = Math.max(0, Math.min(i, maxIndex()));
      update();
    }

    window.addEventListener("resize", update);

    return { goTo: goTo, next: function () { goTo(index + 1); }, prev: function () { goTo(index - 1); }, current: function () { return index; }, maxIndex: maxIndex, update: update };
  }

  /* ---------- Proof carousel (Stats/Metrics) ---------- */
  var proofViewport = document.getElementById("proofViewport");
  var proofTrack = document.getElementById("proofTrack");
  var proofDotsWrap = document.getElementById("proofDots");

  if (proofViewport && proofTrack) {
    var proofCards = proofTrack.querySelectorAll(".proof-card");
    proofCards.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.setAttribute("aria-label", "Go to story " + (i + 1));
      if (i === 0) dot.classList.add("is-active");
      dot.addEventListener("click", function () { proofCarousel.goTo(i); });
      proofDotsWrap.appendChild(dot);
    });

    var proofCarousel = makeCarousel(proofViewport, proofTrack, ".proof-card", {
      visible: 1,
      onUpdate: function (idx) {
        proofDotsWrap.querySelectorAll("button").forEach(function (d, i) {
          d.classList.toggle("is-active", i === idx);
        });
      }
    });

    var proofTimer = setInterval(function () {
      var next = proofCarousel.current() + 1;
      if (next > proofCarousel.maxIndex()) next = 0;
      proofCarousel.goTo(next);
    }, 6000);
    proofViewport.addEventListener("mouseenter", function () { clearInterval(proofTimer); });
  }

  /* ---------- Module carousel (Motor Suite — 2 visible, arrows) ---------- */
  var moduleViewport = document.querySelector(".module-carousel-area .carousel-viewport");
  var moduleTrack = document.querySelector(".module-carousel-area .carousel-track");
  if (moduleViewport && moduleTrack) {
    var prevBtn = document.querySelector('.arrow-btn[data-dir="-1"]');
    var nextBtn = document.querySelector('.arrow-btn[data-dir="1"]');

    function visibleCount() {
      var vw = moduleViewport.getBoundingClientRect().width;
      var iw = moduleTrack.querySelector(".module-product-card").getBoundingClientRect().width;
      var gap = parseFloat(getComputedStyle(moduleTrack).gap) || 20;
      return Math.max(1, Math.floor((vw + gap) / (iw + gap)));
    }

    var moduleCarousel = makeCarousel(moduleViewport, moduleTrack, ".module-product-card", {
      visible: visibleCount(),
      onUpdate: function (idx, max) {
        prevBtn.disabled = idx <= 0;
        nextBtn.disabled = idx >= max;
      }
    });
    prevBtn.addEventListener("click", function () { moduleCarousel.prev(); });
    nextBtn.addEventListener("click", function () { moduleCarousel.next(); });
    moduleCarousel.update();
  }

  /* ---------- Interactive stacked deck (Face Verification) ---------- */
  var deckStage = document.getElementById("deckStage");
  if (deckStage) {
    var strip = 64;
    var order = [0, 1, 2, 3];
    var deckCards = deckStage.querySelectorAll(".deck-card");

    function renderDeck() {
      order.forEach(function (id, pos) {
        var card = deckStage.querySelector('.deck-card[data-id="' + id + '"]');
        card.style.transform = "translateX(" + (pos * strip) + "px)";
        card.style.zIndex = String(order.length - pos);
        card.classList.toggle("is-active", pos === 0);
        card.setAttribute("aria-pressed", pos === 0 ? "true" : "false");
      });
    }
    function selectDeck(id) {
      if (order[0] === id) return;
      order = [id].concat(order.filter(function (x) { return x !== id; }));
      renderDeck();
    }
    deckCards.forEach(function (card) {
      card.addEventListener("click", function () { selectDeck(Number(card.getAttribute("data-id"))); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectDeck(Number(card.getAttribute("data-id")));
        }
      });
    });
    renderDeck();
  }
})();

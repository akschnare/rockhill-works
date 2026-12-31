(function () {
  "use strict";

  var links = Array.prototype.slice.call(document.querySelectorAll(".atc-gallery a"));
  if (!links.length || typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) {
    return;
  }

  var dialog = document.createElement("dialog");
  dialog.className = "atc-lightbox";
  dialog.setAttribute("aria-label", "Around the Cans photos");
  dialog.innerHTML =
    '<div class="atc-lightbox-top">' +
      '<p class="atc-lightbox-counter" aria-live="polite" aria-atomic="true"></p>' +
      '<button type="button" class="atc-lightbox-close" aria-label="Close full-screen view"><span aria-hidden="true">&times;</span></button>' +
    '</div>' +
    '<div class="atc-lightbox-stage"><img class="atc-lightbox-image" alt="" draggable="false"></div>' +
    '<div class="atc-lightbox-controls">' +
      '<button type="button" class="atc-lightbox-prev" aria-label="Previous image"><span aria-hidden="true">&larr;</span></button>' +
      '<button type="button" class="atc-lightbox-next" aria-label="Next image"><span aria-hidden="true">&rarr;</span></button>' +
    '</div>';
  document.body.appendChild(dialog);

  var image = dialog.querySelector(".atc-lightbox-image");
  var stage = dialog.querySelector(".atc-lightbox-stage");
  var counter = dialog.querySelector(".atc-lightbox-counter");
  var closeButton = dialog.querySelector(".atc-lightbox-close");
  var prevButton = dialog.querySelector(".atc-lightbox-prev");
  var nextButton = dialog.querySelector(".atc-lightbox-next");
  var buttons = [closeButton, prevButton, nextButton];
  var current = 0;
  var trigger = null;
  var savedStyles = null;
  var touch = null;

  function source(index) {
    return links[index].getAttribute("href");
  }

  function show(index) {
    current = (index + links.length) % links.length;
    var thumb = links[current].querySelector("img");
    image.src = source(current);
    image.alt = thumb ? thumb.alt : "";
    counter.textContent = (current + 1) + " / " + links.length;

    [current - 1, current + 1].forEach(function (n) {
      var preload = new Image();
      preload.src = source((n + links.length) % links.length);
    });
  }

  function lockScroll() {
    var root = document.documentElement;
    savedStyles = {
      rootOverflow: root.style.overflow,
      bodyOverflow: document.body.style.overflow,
      rootPadding: root.style.paddingRight
    };
    var scrollbar = window.innerWidth - root.clientWidth;
    if (scrollbar > 0) {
      var padding = parseFloat(window.getComputedStyle(root).paddingRight) || 0;
      root.style.paddingRight = (padding + scrollbar) + "px";
    }
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }

  function restore() {
    if (!savedStyles) {
      return;
    }
    document.documentElement.style.overflow = savedStyles.rootOverflow;
    document.body.style.overflow = savedStyles.bodyOverflow;
    document.documentElement.style.paddingRight = savedStyles.rootPadding;
    savedStyles = null;
    touch = null;
    image.removeAttribute("src");
    if (trigger) {
      trigger.focus({ preventScroll: true });
      trigger = null;
    }
  }

  function close() {
    if (dialog.open) {
      dialog.close();
    }
    restore();
  }

  function open(index) {
    if (dialog.open) {
      return;
    }
    trigger = links[index];
    show(index);
    lockScroll();
    dialog.showModal();
    closeButton.focus({ preventScroll: true });
  }

  links.forEach(function (link, index) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      event.preventDefault();
      open(index);
    });
  });

  closeButton.addEventListener("click", close);
  prevButton.addEventListener("click", function () { show(current - 1); });
  nextButton.addEventListener("click", function () { show(current + 1); });

  dialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    close();
  });
  dialog.addEventListener("close", function () {
    if (!dialog.open) {
      restore();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (!dialog.open) {
      return;
    }
    if (event.key === "Escape" || event.key === "Esc") {
      event.preventDefault();
      close();
    } else if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(current + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(current - 1);
    } else if (event.key === "Tab") {
      var active = buttons.indexOf(document.activeElement);
      if (event.shiftKey && active <= 0) {
        event.preventDefault();
        buttons[buttons.length - 1].focus();
      } else if (!event.shiftKey && (active === -1 || active === buttons.length - 1)) {
        event.preventDefault();
        buttons[0].focus();
      }
    }
  });

  stage.addEventListener("touchstart", function (event) {
    if (event.touches.length !== 1) {
      touch = null;
      return;
    }
    touch = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });

  stage.addEventListener("touchend", function (event) {
    if (!touch || !event.changedTouches.length) {
      return;
    }
    var dx = event.changedTouches[0].clientX - touch.x;
    var dy = event.changedTouches[0].clientY - touch.y;
    touch = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      show(current + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  stage.addEventListener("touchcancel", function () {
    touch = null;
  }, { passive: true });
})();

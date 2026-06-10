const discordHandle = "@cluelessdev";
const toast = document.querySelector(".toast");

const showToast = (message) => {
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.classList.add("is-visible");

  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
};

const fallbackCopy = (text) => {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  let didCopy = false;

  try {
    didCopy = document.execCommand("copy");
  } catch {
    didCopy = false;
  }

  textarea.remove();
  return didCopy;
};

const withTimeout = (promise, timeoutMs) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      window.setTimeout(() => reject(new Error("Clipboard timeout")), timeoutMs);
    }),
  ]);
};

const copyDiscord = async (handle) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await withTimeout(navigator.clipboard.writeText(handle), 650);
      showToast(`Copied ${handle}`);
      return;
    }
  } catch {
    // Fall through to the textarea copy path.
  }

  if (fallbackCopy(handle)) {
    showToast(`Copied ${handle}`);
    return;
  }

  showToast(`Discord: ${handle}`);
};

document.querySelectorAll("[data-copy-discord]").forEach((button) => {
  button.addEventListener("click", () => {
    copyDiscord(button.dataset.copyDiscord || discordHandle);
  });
});

const revealTargets = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });

  revealTargets.forEach((target) => revealObserver.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

const hydrateVideo = (video) => {
  const sourceUrl = video.dataset.src;

  if (!sourceUrl || video.dataset.loaded === "true") {
    return;
  }

  const source = document.createElement("source");
  source.src = sourceUrl;
  source.type = "video/mp4";
  video.appendChild(source);
  video.dataset.loaded = "true";
  video.load();
};

const videos = document.querySelectorAll(".lazy-video");

if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      hydrateVideo(entry.target);
      videoObserver.unobserve(entry.target);
    });
  }, { rootMargin: "420px 0px", threshold: 0.01 });

  videos.forEach((video) => videoObserver.observe(video));
} else {
  videos.forEach(hydrateVideo);
}

videos.forEach((video) => {
  video.addEventListener("pointerenter", () => hydrateVideo(video), { once: true });
  video.addEventListener("focus", () => hydrateVideo(video), { once: true });
});

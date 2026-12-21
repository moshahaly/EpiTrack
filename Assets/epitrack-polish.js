(() => {
  document.documentElement.classList.add("epitrack-polished");

  const offlineNotice = document.createElement("div");
  offlineNotice.className = "epitrack-offline";
  offlineNotice.setAttribute("role", "status");
  offlineNotice.setAttribute("aria-live", "polite");
  document.body.append(offlineNotice);

  let offlineTimer;
  const showConnectionStatus = () => {
    const offline = !navigator.onLine;
    offlineNotice.textContent = offline
      ? "Offline mode — saved data stays available"
      : "Connected";
    offlineNotice.classList.toggle("visible", offline);
    clearTimeout(offlineTimer);
    if (!offline) {
      offlineTimer = window.setTimeout(() => {
        offlineNotice.classList.remove("visible");
      }, 2200);
    }
  };

  window.addEventListener("offline", showConnectionStatus);
  window.addEventListener("online", showConnectionStatus);
  showConnectionStatus();

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelector(".modal-backdrop [aria-label='Close'], .modal-backdrop .close, .modal-backdrop button")?.click();
    }
  });
})();

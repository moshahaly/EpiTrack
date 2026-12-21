(() => {
  const root = document.getElementById("root");
  if (!root) return;

  const MODE_KEY = "epitrack.displayMode";
  const INITIALS_KEY = "epitrack.initials";
  const VERSION_KEY = "epitrack.githubVersion";
  const VERSION_URL = "https://api.github.com/repos/moshahaly/EpiTrack/commits/main";
  let settingsOpen = false;

  const currentMode = () => localStorage.getItem(MODE_KEY) || "full";

  function applyMode() {
    document.documentElement.classList.toggle("simple-mode", currentMode() === "simple");
  }

  function setStatus(panel, message) {
    const status = panel.querySelector(".settings-status");
    if (status) status.textContent = message;
  }

  async function loadVersion(panel) {
    const version = panel.querySelector(".settings-version");
    const savedVersion = localStorage.getItem(VERSION_KEY);
    if (version) {
      version.textContent = savedVersion
        ? `Latest GitHub version: ${savedVersion.slice(0, 7)}${navigator.onLine ? " · checking…" : " · offline"}`
        : "Latest GitHub version: not checked";
    }

    try {
      const response = await fetch(VERSION_URL, {
        cache: "no-store",
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const commit = await response.json();
      if (typeof commit.sha !== "string") throw new Error("GitHub did not return a commit version");
      localStorage.setItem(VERSION_KEY, commit.sha);
      const currentVersion = root.querySelector(".settings-panel .settings-version");
      if (currentVersion) currentVersion.textContent = `Latest GitHub version: ${commit.sha.slice(0, 7)}`;
    } catch {
      const currentVersion = root.querySelector(".settings-panel .settings-version");
      if (currentVersion) {
        currentVersion.textContent = savedVersion
          ? `Latest GitHub version: ${savedVersion.slice(0, 7)} · unable to check`
          : "GitHub version unavailable; connect to the internet to check.";
      }
    }
  }

  function makeButton(text, className, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.addEventListener("click", onClick);
    return button;
  }

  function makeSettingsPanel() {
    const panel = document.createElement("section");
    panel.className = "card settings-panel";
    panel.setAttribute("aria-labelledby", "settings-title");

    const heading = document.createElement("h2");
    heading.id = "settings-title";
    heading.textContent = "Settings";
    panel.append(heading);

    const intro = document.createElement("p");
    intro.textContent =
      "Choose a simpler board view, set the initials used for checks, manage reminders, and check for the latest app version.";
    panel.append(intro);

    const modeGroup = document.createElement("div");
    modeGroup.className = "settings-group";
    const modeHeading = document.createElement("h3");
    modeHeading.textContent = "App view";
    const modeDescription = document.createElement("p");
    modeDescription.textContent =
      "Simple keeps the case list and check timeline focused while retaining case initials, catheter insertion and loading-dose details, optional notes, and check alarms. The clinical check form remains available in both modes.";
    const modeOptions = document.createElement("div");
    modeOptions.className = "settings-mode-options";
    for (const [mode, label] of [
      ["simple", "Simple"],
      ["full", "Full"],
    ]) {
      const button = makeButton(label, "btn ghost small", () => {
        localStorage.setItem(MODE_KEY, mode);
        applyMode();
        updateModeButtons(modeOptions);
      });
      button.dataset.mode = mode;
      modeOptions.append(button);
    }
    modeGroup.append(modeHeading, modeDescription, modeOptions);
    panel.append(modeGroup);

    const initialsGroup = document.createElement("div");
    initialsGroup.className = "settings-group";
    const initialsHeading = document.createElement("h3");
    initialsHeading.textContent = "Default check initials";
    const initialsHelp = document.createElement("p");
    initialsHelp.textContent =
      "Saved on this device. Reload the app before the next check to use the new default.";
    const initialsRow = document.createElement("div");
    initialsRow.className = "settings-initials-row";
    const initialsField = document.createElement("div");
    initialsField.className = "field";
    const initialsLabel = document.createElement("label");
    initialsLabel.className = "label";
    initialsLabel.htmlFor = "settings-initials";
    initialsLabel.textContent = "Your initials";
    const initialsInput = document.createElement("input");
    initialsInput.id = "settings-initials";
    initialsInput.maxLength = 5;
    initialsInput.autocomplete = "off";
    initialsInput.value = localStorage.getItem(INITIALS_KEY) || "";
    initialsInput.placeholder = "e.g. AO";
    initialsInput.addEventListener("input", () => {
      initialsInput.value = initialsInput.value.toUpperCase();
    });
    initialsField.append(initialsLabel, initialsInput);
    const saveInitials = makeButton("Save initials", "btn primary small", () => {
      const initials = initialsInput.value.trim().toUpperCase().slice(0, 5);
      localStorage.setItem(INITIALS_KEY, initials);
      initialsInput.value = initials;
      const checkInput = root.querySelector(".initials-field input");
      if (checkInput) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(checkInput, initials);
        checkInput.dispatchEvent(new Event("input", { bubbles: true }));
      }
      setStatus(panel, "Default initials saved. Reload the app to apply them to new checks.");
    });
    const reloadInitials = makeButton("Reload to apply", "btn ghost small", () => {
      window.location.reload();
    });
    reloadInitials.title = "Save any open patient or check form before reloading.";
    initialsRow.append(initialsField, saveInitials, reloadInitials);
    initialsGroup.append(initialsHeading, initialsHelp, initialsRow);
    panel.append(initialsGroup);

    const alarmsGroup = document.createElement("div");
    alarmsGroup.className = "settings-group";
    const alarmsHeading = document.createElement("h3");
    alarmsHeading.textContent = "Check alarms";
    const alarmsDescription = document.createElement("p");
    alarmsDescription.textContent = "Review sound and desktop reminders for due checks.";
    const openAlarms = makeButton("Configure check alarms", "btn ghost small", () => {
      root.querySelector('[aria-label="Check alarms"]')?.click();
    });
    alarmsGroup.append(alarmsHeading, alarmsDescription, openAlarms);
    panel.append(alarmsGroup);

    const updateGroup = document.createElement("div");
    updateGroup.className = "settings-group";
    const updateHeading = document.createElement("h3");
    updateHeading.textContent = "App version";
    const version = document.createElement("p");
    version.className = "settings-version";
    version.setAttribute("aria-live", "polite");
    const updateHelp = document.createElement("p");
    updateHelp.textContent =
      "The version is read from the latest commit on GitHub. Checking also refreshes this app from its host.";
    const checkUpdates = makeButton("Check for updates", "btn primary small", async () => {
      checkUpdates.disabled = true;
      setStatus(panel, "Checking GitHub and refreshing the app…");
      try {
        const response = await fetch(VERSION_URL, {
          cache: "no-store",
          headers: { Accept: "application/vnd.github+json" },
        });
        if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
        const commit = await response.json();
        if (typeof commit.sha !== "string") throw new Error("GitHub did not return a commit version");
        localStorage.setItem(VERSION_KEY, commit.sha);
        version.textContent = `Latest GitHub version: ${commit.sha.slice(0, 7)}`;
        if ("serviceWorker" in navigator) {
          const registration = await navigator.serviceWorker.getRegistration();
          await registration?.update();
        }
        window.location.reload();
      } catch (error) {
        setStatus(panel, `Update check failed: ${error.message}`);
        checkUpdates.disabled = false;
      }
    });
    updateGroup.append(updateHeading, version, updateHelp, checkUpdates);
    panel.append(updateGroup);

    const status = document.createElement("div");
    status.className = "settings-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    panel.append(status);

    updateModeButtons(modeOptions);
    loadVersion(panel);
    return panel;
  }

  function updateModeButtons(container) {
    for (const button of container.querySelectorAll("[data-mode]")) {
      const selected = button.dataset.mode === currentMode();
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
  }

  function syncSettingsTab() {
    applyMode();
    const board = root.querySelector(".board");
    const tabs = root.querySelector(".board-head .tabs");
    if (!board || !tabs) return;

    let button = tabs.querySelector("[data-settings-tab]");
    if (!button) {
      button = makeButton("Settings", "settings-tab", () => {
        settingsOpen = !settingsOpen;
        syncSettingsTab();
      });
      button.dataset.settingsTab = "true";
      tabs.append(button);
    }

    let panel = board.querySelector(".settings-panel");
    if (settingsOpen && !panel) {
      panel = makeSettingsPanel();
      const boardHead = board.querySelector(".board-head");
      boardHead?.after(panel);
    }
    if (!settingsOpen) panel?.remove();

    board.classList.toggle("settings-open", settingsOpen);
    button.classList.toggle("active", settingsOpen);
    if (settingsOpen) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
    for (const tab of tabs.querySelectorAll("button:not([data-settings-tab])")) {
      if (settingsOpen) {
        if (tab.dataset.settingsWasActive === undefined) {
          tab.dataset.settingsWasActive = String(tab.classList.contains("active"));
        }
        tab.classList.remove("active");
      } else if (tab.dataset.settingsWasActive !== undefined) {
        tab.classList.toggle("active", tab.dataset.settingsWasActive === "true");
        delete tab.dataset.settingsWasActive;
      }
    }

    if (!tabs.dataset.settingsListener) {
      tabs.addEventListener(
        "click",
        (event) => {
          if (!event.target.closest("[data-settings-tab]")) {
            settingsOpen = false;
            syncSettingsTab();
          }
        },
        true,
      );
      tabs.dataset.settingsListener = "true";
    }

  }

  const observer = new MutationObserver(syncSettingsTab);
  observer.observe(root, { childList: true, subtree: true });
  syncSettingsTab();
})();

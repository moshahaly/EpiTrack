const root = document.getElementById("root");

function relocateReportActions() {
  const boardPane = root?.querySelector(".board-pane");
  const boardIntro = boardPane?.querySelector(".board-intro");
  const handover = root?.querySelector(".topbar-right .handover-btn");
  const install = root?.querySelector(".topbar-right .install-btn");
  const exportData = root?.querySelector(".topbar-right .export-btn");

  if (!boardPane || !boardIntro || !handover) return;

  exportData?.remove();

  let actions = Array.from(boardPane.children).find((child) =>
    child.classList.contains("report-actions"),
  );

  if (!actions) {
    actions = document.createElement("div");
    actions.className = "report-actions";
    actions.setAttribute("aria-label", "Quick actions");

    const label = document.createElement("span");
    label.className = "report-actions-label";
    label.textContent = "Quick actions";
    actions.append(label);
    boardPane.insertBefore(actions, boardIntro.nextSibling);
  }

  const actionsByKind = [
    ["handover", "Print handover", "Print the handover sheet or save it as a PDF", handover],
    ["install", "Install app", "Install EpiTrack on this device", install],
  ];

  for (const [kind, text, title, source] of actionsByKind) {
    let button = actions.querySelector(`[data-report-kind="${kind}"]`);

    if (!source) {
      button?.remove();
      continue;
    }

    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "btn ghost small report-action-button";
      button.dataset.reportKind = kind;

      const icon = source.querySelector("svg");
      if (icon) button.append(icon.cloneNode(true));

      const buttonText = document.createElement("span");
      buttonText.textContent = text;
      button.append(buttonText);

      button.addEventListener("click", () => {
        const selector =
          kind === "handover" ? ".topbar-right .handover-btn" : ".topbar-right .install-btn";
        root.querySelector(selector)?.click();
      });
      actions.append(button);
    }

    button.setAttribute("aria-label", text);
    button.title = title;
  }
}

if (root) {
  new MutationObserver(relocateReportActions).observe(root, {
    childList: true,
    subtree: true,
  });
  relocateReportActions();
}

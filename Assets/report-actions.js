const root = document.getElementById("root");

function relocateReportActions() {
  const boardPane = root?.querySelector(".board-pane");
  const boardIntro = boardPane?.querySelector(".board-intro");
  const handover = root?.querySelector(".topbar-right .handover-btn");
  const exportData = root?.querySelector(".topbar-right .export-btn");

  if (!boardPane || !boardIntro || !handover || !exportData) return;

  let actions = Array.from(boardPane.children).find((child) =>
    child.classList.contains("report-actions"),
  );

  if (!actions) {
    actions = document.createElement("div");
    actions.className = "report-actions";
    actions.setAttribute("aria-label", "Reports");

    const label = document.createElement("span");
    label.className = "report-actions-label";
    label.textContent = "Reports";
    actions.append(label);
    boardPane.insertBefore(actions, boardIntro.nextSibling);

    for (const [kind, text, title, source] of [
      ["handover", "Print handover", "Print the handover sheet or save it as a PDF", handover],
      ["export", "Download data", "Download all follow-up data as JSON", exportData],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn ghost small report-action-button";
      button.setAttribute("aria-label", text);
      button.title = title;

      const icon = source.querySelector("svg");
      if (icon) button.append(icon.cloneNode(true));

      const buttonText = document.createElement("span");
      buttonText.textContent = text;
      button.append(buttonText);
      button.addEventListener("click", () => {
        root.querySelector(
          kind === "handover" ? ".topbar-right .handover-btn" : ".topbar-right .export-btn",
        )?.click();
      });
      actions.append(button);
    }
  }
}

if (root) {
  new MutationObserver(relocateReportActions).observe(root, {
    childList: true,
    subtree: true,
  });
  relocateReportActions();
}

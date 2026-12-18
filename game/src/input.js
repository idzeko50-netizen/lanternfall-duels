// input.js — keyboard controls: 1-5 select, Q/W/E lanes, Space end, M mute, ? help.
export function bindKeyboard(actions) {
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key >= "1" && key <= "9") { actions.selectCard(Number(key) - 1); return; }
    if (key === "q") actions.chooseLane(0);
    else if (key === "w") actions.chooseLane(1);
    else if (key === "e") actions.chooseLane(2);
    else if (key === " " || key === "enter") {
      event.preventDefault();
      actions.confirm();
    } else if (key === "m") actions.toggleMute();
    else if (key === "?") actions.toggleHelp();
    else if (key === "escape") actions.closeOverlays();
  });
}

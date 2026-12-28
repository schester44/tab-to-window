const COMMAND = "open-in-new-window";
const isMac = navigator.platform.toUpperCase().includes("MAC");

const input = document.getElementById("shortcut");
const resetBtn = document.getElementById("reset");
const statusEl = document.getElementById("status");

function setStatus(msg, cls = "") {
  statusEl.textContent = msg;
  statusEl.className = cls;
}

async function loadShortcut() {
  const cmds = await browser.commands.getAll();
  const cmd = cmds.find((c) => c.name === COMMAND);
  input.value = cmd && cmd.shortcut ? cmd.shortcut : "";
  input.placeholder = "Not set – click, then press keys";
}

// Map KeyboardEvent.code to a key name accepted by the commands API.
function keyName(e) {
  const code = e.code;
  let m;
  if ((m = code.match(/^Key([A-Z])$/))) return m[1];
  if ((m = code.match(/^Digit([0-9])$/))) return m[1];
  if ((m = code.match(/^F([1-9]|1[0-2])$/))) return code;
  const map = {
    Comma: "Comma", Period: "Period", Space: "Space",
    Home: "Home", End: "End", PageUp: "PageUp", PageDown: "PageDown",
    Insert: "Insert", Delete: "Delete",
    ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right",
  };
  return map[code] || null;
}

function buildShortcut(e) {
  const key = keyName(e);
  if (!key) return null;
  const mods = [];
  if (e.altKey) mods.push("Alt");
  if (isMac) {
    if (e.metaKey) mods.push("Command");
    if (e.ctrlKey) mods.push("MacCtrl");
  } else if (e.ctrlKey) {
    mods.push("Ctrl");
  }
  if (e.shiftKey) mods.push("Shift");

  const isFKey = /^F\d+$/.test(key);
  const hasPrimary = mods.some((m) => m !== "Shift");
  if (!hasPrimary && !isFKey) return null;
  return [...mods, key].join("+");
}

input.addEventListener("focus", () => {
  input.classList.add("recording");
  setStatus("Press the new shortcut…");
});
input.addEventListener("blur", () => {
  input.classList.remove("recording");
  loadShortcut();
});

input.addEventListener("keydown", async (e) => {
  e.preventDefault();
  e.stopPropagation();

  if (e.key === "Escape") { setStatus(""); input.blur(); return; }

  if ((e.key === "Backspace" || e.key === "Delete") && !e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey) {
    try {
      await browser.commands.update({ name: COMMAND, shortcut: "" });
      setStatus("Shortcut cleared.", "ok");
    } catch (err) {
      setStatus(`Could not clear shortcut: ${err.message}`, "error");
    }
    input.blur();
    return;
  }

  if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return; // wait for main key

  const shortcut = buildShortcut(e);
  if (!shortcut) {
    setStatus("Invalid combination. Use Ctrl/Cmd/Alt plus a letter, digit, F-key or nav key.", "error");
    return;
  }

  try {
    await browser.commands.update({ name: COMMAND, shortcut });
    setStatus(`Shortcut set to ${shortcut}.`, "ok");
    input.blur();
  } catch (err) {
    setStatus(`Firefox rejected "${shortcut}": ${err.message}`, "error");
  }
});

resetBtn.addEventListener("click", async () => {
  await browser.commands.reset(COMMAND);
  await loadShortcut();
  setStatus("Shortcut reset to default.", "ok");
});

// Behaviour setting
async function loadMode() {
  const { mode = "move" } = await browser.storage.local.get("mode");
  document.querySelector(`input[name=mode][value=${mode}]`).checked = true;
}
document.querySelectorAll("input[name=mode]").forEach((r) =>
  r.addEventListener("change", () => browser.storage.local.set({ mode: r.value }))
);

loadShortcut();
loadMode();

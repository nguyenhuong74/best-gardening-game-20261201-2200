// Keyboard and mouse input: click beds and panels, walk with WASD or
// arrows, switch tools with 1-4, cycle seeds with Q/E, sleep with Enter.
import { CROPS } from "./crops.js";
import { COLS, ROWS } from "./garden-state.js";
import { plotAtPoint } from "./draw-garden.js";
import { buttonAtPoint } from "./draw-panels.js";

export function attachInput(canvas, state, actions) {
  const keys = new Set();

  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener("mousemove", (event) => {
    const p = toGameCoords(event);
    state.hover = plotAtPoint(p.x, p.y);
    if (state.hover >= 0) state.cursor = state.hover;
  });
  canvas.addEventListener("mouseleave", () => { state.hover = -1; });

  canvas.addEventListener("click", (event) => {
    const p = toGameCoords(event);
    const button = buttonAtPoint(p.x, p.y);
    if (button) { actions.pressButton(button); return; }
    const plot = plotAtPoint(p.x, p.y);
    if (plot >= 0) actions.usePlot(plot);
  });

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    keys.add(key);
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (key === "1") actions.setTool("seed");
    else if (key === "2") actions.setTool("can");
    else if (key === "3") actions.setTool("basket");
    else if (key === "4") actions.setTool("hoe");
    else if (key === "q" || key === "e") cycleSeed(state, key === "e" ? 1 : -1, actions);
    else if (key === " " || key === "f") actions.usePlot(state.cursor);
    else if (key === "enter" || key === "n") actions.sleep();
    else if (key === "s" && event.shiftKey) actions.pressButton("sell");
    moveCursorWithArrows(state, key);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));

  return {
    // Smooth walking while a movement key is held.
    updateWalker(dt) {
      const speed = 0.34 * dt;
      let dx = 0, dy = 0;
      if (keys.has("a") || keys.has("arrowleft")) dx -= speed;
      if (keys.has("d") || keys.has("arrowright")) dx += speed;
      if (keys.has("w") || keys.has("arrowup")) dy -= speed;
      if (keys.has("s") || keys.has("arrowdown")) dy += speed;
      if (dx || dy) {
        const g = state.gardener;
        g.x = Math.max(48, Math.min(848, g.x + dx));
        g.y = Math.max(128, Math.min(632, g.y + dy));
        g.step += dt / 90;
        g.targetPlot = -1;
        if (dx) g.face = dx > 0 ? 1 : -1;
      }
    },
  };
}

function cycleSeed(state, dir, actions) {
  const i = CROPS.findIndex((c) => c.id === state.selectedCrop);
  const next = CROPS[(i + dir + CROPS.length) % CROPS.length];
  actions.pickCrop(next.id);
}

function moveCursorWithArrows(state, key) {
  let col = state.cursor % COLS;
  let row = Math.floor(state.cursor / COLS);
  if (key === "arrowleft") col = Math.max(0, col - 1);
  else if (key === "arrowright") col = Math.min(COLS - 1, col + 1);
  else if (key === "arrowup") row = Math.max(0, row - 1);
  else if (key === "arrowdown") row = Math.min(ROWS - 1, row + 1);
  else return;
  state.cursor = row * COLS + col;
}

// The thread from the TrapKiller site: tangled is a trap, straight is the way out.
export const TANGLED =
  "M-10 40 C40 40 58 12 92 14 C132 16 126 66 90 62 C56 58 84 6 140 14 C196 22 150 74 188 64 C230 53 170 6 214 8 C262 10 238 70 276 58 C304 49 300 40 390 40";

/** Draws into an <svg class="thread">. */
export function thread(svg, shape, busy = false) {
  if (!svg.firstChild) {
    svg.setAttribute("viewBox", "0 0 380 74");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    for (const [name, d] of [["tangled", TANGLED], ["straight", "M-10 40 L390 40"]]) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", name);
      path.setAttribute("pathLength", "1");
      path.setAttribute("vector-effect", "none");
      path.setAttribute("d", d);
      svg.appendChild(path);
    }
    // Let the starting state paint once, so the line draws itself in.
    void svg.getBoundingClientRect();
  }
  svg.dataset.shape = shape;
  svg.dataset.busy = String(busy);
}

// Keyboard and mouse state. The game reads intents from here each frame;
// one-shot keys (restart, pause, start) are consumed so they fire once.
export class InputState {
  constructor(canvas) {
    this.keys = new Set();
    this.mouseX = 480;
    this.mouseY = 440;
    this.mouseDown = false;
    this.mouseSeen = false;
    this.mouseFresh = 0;
    this.pressed = new Set();
    this.attach(canvas);
  }

  attach(canvas) {
    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      if (!this.keys.has(key)) this.pressed.add(key);
      this.keys.add(key);
      if (key === ' ' || key.startsWith('arrow')) event.preventDefault();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    canvas.addEventListener('mousemove', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseY = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.mouseSeen = true;
      this.mouseFresh = 1.6;
    });
    canvas.addEventListener('mousedown', () => {
      this.mouseDown = true;
      this.pressed.add('click');
    });
    window.addEventListener('mouseup', () => {
      this.mouseDown = false;
    });
  }

  tick(dt) {
    if (this.mouseFresh > 0) this.mouseFresh -= dt;
  }

  moveVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) y -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) y += 1;
    return { x, y };
  }

  wantsFire() {
    return this.mouseDown || this.keys.has(' ');
  }

  takePressed(key) {
    if (!this.pressed.has(key)) return false;
    this.pressed.delete(key);
    return true;
  }

  clearPressed() {
    this.pressed.clear();
  }
}

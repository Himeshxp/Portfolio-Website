const canvas = document.querySelector('.server');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const orange = '#ff9069';
const ivory = '#f6f2e9';
const green = '#a8d8c6';
const mono = 'Consolas, "Courier New", monospace';

function box(x, y, w, h, radius, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function label(value, x, y, color, size = 17) {
  ctx.font = '500 ' + size + 'px ' + mono;
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

// Project a shallow window onto the screen using yaw and pitch.
function windowFace(cx, cy, yaw, pitch, title, accent, draw) {
  ctx.save();
  ctx.translate(cx, cy);
  const sin = Math.sin(yaw), cos = Math.cos(yaw);
  const tilt = Math.sin(pitch);
  for (let depth = 10; depth >= 0; depth -= 2) {
    ctx.save();
    ctx.translate(-depth * sin, depth * cos * tilt);
    ctx.transform(cos, sin * tilt, 0, Math.cos(pitch), 0, 0);
    ctx.translate(-197, -100);
    box(0, 0, 394, 200, 16, depth ? '#373a36' : '#202320', depth ? '#454942' : '#97998e');
    if (!depth) {
      for (let i = 0; i < 3; i++) box(22 + 16*i, 20, 9, 9, 5, i ? '#686d64' : accent);
      label(title, 84, 30, ivory, 16);
      box(1, 48, 392, 1, 0, '#41463f');
      draw();
    }
    ctx.restore();
  }
  ctx.restore();
}

function render(t) {
  const scale = canvas.width / 500;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 500, 420);
  const swing = Math.sin(t * .82);
  const phase = (t + 4) % 7;
  windowFace(209, 119 + 4*swing, -.35 + .11*swing, .29,
    'CampusConnect / REST API', orange, () => {
      label('POST', 23, 84, orange, 20);
      label('/api/complaint/add', 88, 84, ivory, 19);
      label('Content-Type: application/json', 23, 110, '#b9bfb6', 16);
      if (phase < 1) {
        label('Sending' + '.'.repeat(Math.floor(phase*4)), 23, 144, orange);
      } else {
        box(22, 123, 88, 32, 6, '#263e34');
        label('200 OK', 35, 145, green);
        label('Complaint saved', 125, 145, ivory);
      }
    });

  windowFace(290, 292 + 4*Math.cos(t * .82), .35 + .12*swing, .28,
    'Aura / WebSocket', green, () => {
      box(283, 14, 90, 23, 10, '#263e34');
      box(294, 22, 7, 7, 4, green);
      label('STOMP', 311, 31, green, 15);
      label('SUBSCRIBE', 23, 83, green);
      label('/topic/chat/7', 132, 83, ivory);
      const message = 'Hello, everyone!';
      const count = Math.floor(Math.max(0, phase - 1.4) * 9);
      label('{', 23, 116, ivory);
      label('"content":', 44, 143, orange);
      label('"' + message.slice(0, count) + '"', 145, 143, ivory);
      label('}', 23, 170, ivory);
      if (count >= message.length) label('Delivered', 284, 174, green, 15);
    });
}

let frame, start, visible = false;
function update() {
  cancelAnimationFrame(frame);
  const width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 3));
  if (!width) return;
  canvas.width = width;
  canvas.height = Math.round(width * .84);
  render(0);
  if (!visible || motion.matches) return;
  start = performance.now();
  function animate(now) {
    render((now - start) / 1000);
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(canvas);
new ResizeObserver(update).observe(canvas);
motion.addEventListener('change', update);

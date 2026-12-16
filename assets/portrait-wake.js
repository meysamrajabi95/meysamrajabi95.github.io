(() => {
  'use strict';

  // The data file contains a half cycle of simulated cylinder flow at Re = 165.
  // Each plane holds 16 frames of one quantity (u/U, v/U, or signed vorticity).
  // The last two arrays hold the tracer positions for a fully developed wake.
  function createWake(ctx, buffer) {
    const nx = 260, ny = 100, half = 16, cells = nx * ny;
    const plane = half * cells;
    const data = new Uint8Array(buffer, 0, plane * 3);
    for (let i = 0; i < data.length; i++) {
      if (i % nx) data[i] += data[i - 1]; // Undo horizontal delta encoding.
    }
    const field = new Float32Array(cells * 3);
    const period = 2426 / 480; // Measured shedding period in units of D/U.
    const dt = period / 240;
    let phase = 119;

    // The second half of the cycle is the first reflected about the centerline.
    // The transverse velocity and the vorticity reverse sign under reflection.
    function interpolate() {
      const time = phase * (2 * half) / 240;
      const frame = Math.floor(time);
      const a = time - frame;
      const k = frame % half, next = (k + 1) % half;
      const flip = frame >= half, flipNext = (frame + 1) % (2 * half) >= half;
      const sign = flip ? -1 : 1, signNext = flipNext ? -1 : 1;
      for (let y = 0; y < ny; y++) {
        let i = k * cells + (flip ? ny - 1 - y : y) * nx;
        let j = next * cells + (flipNext ? ny - 1 - y : y) * nx;
        for (let p = y * nx; p < (y + 1) * nx; p++, i++, j++) {
          field[p] = (data[i] * (1 - a) + data[j] * a - 80) * .01;
          field[p + cells] = (sign * (data[i + plane] - 128) * (1 - a) + signNext * (data[j + plane] - 128) * a) * .01;
          field[p + cells * 2] = sign * (data[i + 2 * plane] - 128) * (1 - a) + signNext * (data[j + 2 * plane] - 128) * a;
        }
      }
    }
    function sample(i, a, b) {
      return (field[i] * (1 - a) + field[i + 1] * a) * (1 - b)
        + (field[i + nx] * (1 - a) + field[i + nx + 1] * a) * b;
    }

    // Distances are in cylinder diameters. Shorten the downstream view
    // to keep the alternating vortices visible even on a narrow display.
    // The same projection is used for the field, streaklines and tracer tails.
    let stretch, depth;
    function screenX(x) {
      const d = Math.max(x - .29, 0);
      return x - (1 - stretch) * d * d / (d + .20);
    }
    function scaleY(x) {
      const d = Math.max(x, 0);
      return depth + (.878 - depth) / (1 + 2.55 * d * d);
    }
    function screenY(x, y) {
      return scaleY(x) * y / Math.sqrt(1 + .042 * y * y);
    }

    const wash = document.createElement('canvas');
    const paint = wash.getContext('2d');
    let paintedPhase = -1, paintedColors;
    let pixels, indices, fx, fy, diameter, right, cutoff, fade;
    const left = -1.3;
    function resize(d, x1, mobile, gap = d) {
      diameter = d;
      stretch = Math.max(.23, Math.min(.33, (x1 - .40) / 5.28));
      depth = .32 + .58 * (stretch - .27);
      right = Math.min(x1, screenX(10.5));
      fade = ctx.createLinearGradient(left, 0, right, 0);
      const span = right - left;
      // Start the inlet fade inside the available gutter, clear of the text.
      const start = mobile ? .12 : Math.max(.58, .8 - Math.max(0, gap - 5) / d);
      fade.addColorStop(start / span, 'transparent');
      fade.addColorStop((mobile ? .71 : .93) / span, '#000');
      fade.addColorStop(1 - Math.min(.85, .21 * (right - .6)) / span, '#000');
      fade.addColorStop(1, 'transparent');
      // Cache the inverse projection for the soft vorticity layer.
      paintedPhase = -1;
      const resolution = Math.min(145, d * .8);
      wash.width = Math.ceil((right - left) * resolution);
      wash.height = Math.ceil(2 * resolution);
      const count = wash.width * wash.height;
      pixels = paint.createImageData(wash.width, wash.height);
      indices = new Int32Array(count);
      fx = new Float32Array(count);
      fy = new Float32Array(count);
      for (let col = 0; col < wash.width; col++) {
        const px = left + (col + .5) * (right - left) / wash.width;
        let lo = -1.5, hi = 11;
        for (let t = 0; t < 16; t++) {
          const mid = (lo + hi) / 2;
          if (screenX(mid) < px) lo = mid;
          else hi = mid;
        }
        if (col === wash.width - 1) cutoff = Math.min(10.6, hi + .15);
        const x = (lo + 2) * 20 - .5;
        const scale = scaleY(lo);
        for (let row = 0; row < wash.height; row++) {
          const sy = ((row + .5) * 2 / wash.height - 1) / scale;
          const y = sy * 20 / Math.sqrt(Math.max(.001, 1 - .042 * sy * sy)) + 49.5;
          if (x >= nx - 1 || y < 0 || y >= ny - 1) continue;
          const p = row * wash.width + col;
          indices[p] = 2 * cells + Math.floor(y) * nx + Math.floor(x);
          fx[p] = x % 1;
          fy[p] = y % 1;
        }
      }
      return (right - left) * d;
    }

    function drawField(colors) {
      const rgba = pixels.data;
      for (let p = 0; p < indices.length; p++) {
        if (!indices[p]) continue;
        const curl = sample(indices[p], fx[p], fy[p]);
        const ink = colors[curl > 0 ? 0 : 1];
        rgba[4 * p] = ink[0];
        rgba[4 * p + 1] = ink[1];
        rgba[4 * p + 2] = ink[2];
        rgba[4 * p + 3] = Math.abs(curl) * 1.02;
      }
      paint.putImageData(pixels, 0, 0);
    }

    // Each source has 800 x positions and 800 y positions. The earlier
    // cached data has fewer sources but uses the same format.
    const length = 800;
    const count = (buffer.byteLength - 3 * plane) / (2 * Float32Array.BYTES_PER_ELEMENT);
    const lanes = count / length;
    const x = new Float32Array(buffer, 3 * plane, count);
    const y = new Float32Array(buffer, 3 * plane + count * 4, count);
    const oldX = x.slice(), oldY = y.slice();
    let head = 0;
    interpolate();

    // Keep the central sources dense enough to resolve the roll-up. The more
    // widely spaced outer sources trace the flow that bypasses the wake.
    const inlet = new Float32Array(lanes);
    for (let n = 0; n < lanes; n++) {
      const row = Math.floor(n / 2);
      const offset = row < 18
        ? .0315 + .009 * row + .000073 * row ** 3
        : .54 + .086 * (row - 17) + .0015 * (row - 17) ** 2;
      inlet[n] = (n % 2 ? 1 : -1) * offset;
    }

    function advance() {
      phase = (phase + 1) % 240;
      interpolate();
      oldX.set(x);
      oldY.set(y);
      head = (head + 1) % length;
      for (let n = 0; n < lanes; n++) {
        const id = n * length + head;
        oldX[id] = x[id] = -1.2;
        oldY[id] = y[id] = inlet[n];
      }
      // Spatial midpoint integration on a grid with 20 cells per diameter.
      for (let n = 0; n < count; n++) {
        if (x[n] > 10.8 || Math.abs(y[n]) > 2.4) continue;
        const gx = 39.5 + x[n] * 20, gy = 49.5 + y[n] * 20;
        const i = Math.floor(gx) + Math.floor(gy) * nx;
        const a = gx - Math.floor(gx), b = gy - Math.floor(gy);
        const mx = gx + 10 * dt * sample(i, a, b);
        const my = gy + 10 * dt * sample(i + cells, a, b);
        const m = Math.floor(mx) + nx * Math.floor(my);
        const u = mx - Math.floor(mx), v = my - Math.floor(my);
        x[n] += dt * sample(m, u, v);
        y[n] += dt * sample(m + cells, u, v);
      }
    }

    // Each moving highlight follows a group of neighboring dye particles.
    // Layers share projected positions, with a fine line and a tapered tip.
    const px = new Float32Array(length);
    const py = new Float32Array(length);
    const light = [[0, 143, 169], [224, 60, 75]];
    const night = [[64, 220, 199], [255, 126, 116]];
    const highlight = [39, 11, 3];
    const opacity = [.42, .26, .56];
    function render(dark, lag = 0) {
      ctx.clearRect(left, -1, right - left, 2);
      const colors = dark ? night : light;
      if (paintedPhase !== phase || paintedColors !== colors) {
        drawField(colors);
        paintedPhase = phase;
        paintedColors = colors;
      }
      ctx.drawImage(wash, left, -1, right - left, 2);
      ctx.lineCap = ctx.lineJoin = 'round';
      const inks = colors.map(rgb => 'rgb(' + rgb.join(',') + ')');
      const weight = Math.max(.7, Math.min(1.15, diameter / 200)) / diameter;
      const detail = 1.1 / diameter;

      for (let n = 0; n < lanes; n++) {
        const first = n * length;
        for (let k = 0; k < length; k++) {
          const p = first + (head - k + length) % length;
          const u = x[p] + (oldX[p] - x[p]) * lag;
          // Avoid connecting a trapped or out-of-frame tracer to the next one.
          if (u > cutoff || (k - lag) * dt > 4.1 + 2.28 * u) {
            px[k] = -100;
            continue;
          }
          const v = y[p] + (oldY[p] - y[p]) * lag;
          px[k] = screenX(u);
          py[k] = screenY(u, v);
        }
        const strength = .17 + .96 * (1 - n / lanes) ** 1.12;
        const line = Math.floor(n / 2) % 4 === 1 ? 1.15 : .82;
        const start = (head + n * 13) % 40;
        ctx.strokeStyle = inks[n % 2];
        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          let lastX = -100, lastY = 0;
          for (let k = 0; k < length; k++) {
            const sx = px[k], sy = py[k];
            if (sx === -100 || (layer && (start - k + length) % 40 > highlight[layer])) {
              lastX = -100;
              continue;
            }
            const dist = Math.abs(sx - lastX) + Math.abs(sy - lastY);
            if (dist < detail) continue;
            if (dist > .058) ctx.moveTo(sx, sy);
            else ctx.quadraticCurveTo(lastX, lastY, (lastX + sx) / 2, (lastY + sy) / 2);
            lastX = sx;
            lastY = sy;
          }
          ctx.globalAlpha = opacity[layer] * strength;
          ctx.lineWidth = weight * (layer === 0 ? line : layer === 1 ? 1.3 : 1.78);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = fade;
      ctx.fillRect(left, -1, right - left, 2);
      ctx.globalCompositeOperation = 'source-over';
    }
    return { resize, advance, render };
  }

  const portrait = document.querySelector('.portrait');
  const canvas = portrait.querySelector('.portrait-wake');
  const button = document.querySelector('.intro .wake-toggle');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.DecompressionStream) return;

  async function start() {
    const response = await fetch(new URL('cylinder-flow.bin?v=2', document.currentScript.src));
    if (!response.ok) throw new Error('Cylinder data unavailable');
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    const wake = createWake(ctx, await new Response(stream).arrayBuffer());
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduced.matches, visible = false, frame = 0, last = 0;

    let lag = 0;
    const render = () => wake.render(document.documentElement.dataset.theme === 'dark', lag);
    function resize() {
      const box = portrait.getBoundingClientRect();
      const d = box.width;
      const end = (document.documentElement.clientWidth - box.left) / d - .5;
      const gap = box.left - document.querySelector('.intro-copy').getBoundingClientRect().right;
      const width = wake.resize(d, end, matchMedia('(max-width: 760px)').matches, gap);
      const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio));
      canvas.style.width = width + 'px';
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(2 * d * ratio);
      ctx.setTransform(canvas.width * d / width, 0, 0, canvas.height / 2,
        canvas.width * 1.3 * d / width, canvas.height / 2);
      render();
    }
    // Keep the simulation at 30 steps per second. Interpolate particle
    // positions on intermediate display frames without changing the shedding rate.
    const stepMs = 1000 / 30;
    let lastDraw = 0;
    function tick(now) {
      const steps = Math.floor((now - last) / stepMs);
      if (steps > 0) {
        for (let i = 0; i < Math.min(steps, 2); i++) wake.advance();
        last += steps * stepMs;
      }
      if (now - lastDraw >= stepMs / 2 - 1 || steps > 0) {
        lag = 1 - Math.max(0, (now - last) / stepMs);
        render();
        lastDraw = now;
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = performance.now() - (1 - lag) * stepMs;
      if (visible && !document.hidden && !paused) frame = requestAnimationFrame(tick);
      button.classList.toggle('paused', paused);
      button.title = paused ? 'Play flow animation' : 'Pause flow animation';
      button.setAttribute('aria-label', button.title);
    }

    resize();
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(portrait);
    const layout = new ResizeObserver(resize);
    layout.observe(document.documentElement);
    layout.observe(portrait);
    new MutationObserver(render).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
    document.addEventListener('visibilitychange', sync);
    button.addEventListener('click', () => { paused = !paused; sync(); });
    sync();
    portrait.classList.add('has-wake');
    canvas.hidden = button.hidden = false;
  }
  start().catch(() => { /* The static streamlines remain visible. */ });
})();

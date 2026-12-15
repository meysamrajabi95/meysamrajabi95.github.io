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

    // Distances are in cylinder diameters. Use a progressively wider view
    // downstream. The tracers move in simulation coordinates before projection.
    function screenX(x) {
      const d = Math.max(x - .26, 0);
      return x - .72 * d + .285 * (1 - Math.exp(-d * .72 / .285));
    }
    function scaleY(x) {
      const d = Math.max(x - .15, 0);
      return .31 + .69 / (1 + 2.8 * d * d);
    }

    const wash = document.createElement('canvas');
    const paint = wash.getContext('2d');
    let pixels, indices, fx, fy, diameter, right, cutoff, fade;
    const left = -1.3;
    const downstream = screenX(10.5);
    function resize(d, x1, mobile) {
      diameter = d;
      right = Math.min(x1, downstream);
      fade = ctx.createLinearGradient(left, 0, downstream, 0);
      const span = downstream - left;
      fade.addColorStop((mobile ? .12 : .61) / span, 'transparent');
      fade.addColorStop((mobile ? .61 : .86) / span, '#000');
      fade.addColorStop((screenX(8) - left) / span, '#000');
      fade.addColorStop(1, 'transparent');
      // Cache the inverse projection for the soft vorticity layer.
      wash.width = Math.ceil((right - left) * d);
      wash.height = Math.ceil(2 * d);
      const count = wash.width * wash.height;
      pixels = paint.createImageData(wash.width, wash.height);
      indices = new Int32Array(count);
      fx = new Float32Array(count);
      fy = new Float32Array(count);
      for (let col = 0; col < wash.width; col++) {
        const px = left + (col + .5) / d;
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
          const y = ((row + .5) / d - 1) * 20 / scale + 49.5;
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
        rgba[4 * p + 3] = Math.abs(curl) * .68;
      }
      paint.putImageData(pixels, 0, 0);
      ctx.drawImage(wash, left, -1, right - left, 2);
    }

    const lanes = 36, length = 800, count = lanes * length;
    const x = new Float32Array(buffer, 3 * plane, count);
    const y = new Float32Array(buffer, 3 * plane + count * 4, count);
    let head = 0;
    interpolate();

    // Inject dye on either side of the upstream stagnation point. Keep the
    // history of each source in a ring buffer to draw continuous streaklines.
    function advance() {
      phase = (phase + 1) % 240;
      interpolate();
      head = (head + 1) % length;
      for (let n = 0; n < lanes; n++) {
        const id = n * length + head;
        x[id] = -1.2;
        const row = Math.floor(n / 2);
        y[id] = (n % 2 ? 1 : -1) * (.0315 + .009 * row + .000073 * row ** 3);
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

    function render(dark) {
      ctx.clearRect(left, -1, right - left, 2);
      const colors = dark ? [[64, 220, 199], [255, 126, 116]] : [[0, 151, 157], [205, 58, 63]];
      drawField(colors);
      ctx.lineCap = 'round';
      const inks = colors.map(rgb => 'rgb(' + rgb.join(',') + ')');
      const weight = Math.min(1, diameter / 210);
      const detail = .55 / diameter;
      for (let n = 0; n < lanes; n++) {
        ctx.beginPath();
        let lastX = -100, lastY = 0;
        for (let k = 0; k < length; k++) {
          const p = n * length + (head - k + length) % length;
          // Break the line where neighboring tracers have drifted far apart
          // or where an older tracer is trapped in the recirculation region.
          if (x[p] > cutoff || k * dt > 4.25 + 2.5 * x[p]) {
            lastX = -100;
            continue;
          }
          const px = screenX(x[p]), py = scaleY(x[p]) * y[p];
          const distance = Math.abs(px - lastX) + Math.abs(py - lastY);
          if (distance < detail) continue;
          if (distance < .083) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
          lastX = px;
          lastY = py;
        }
        ctx.strokeStyle = inks[n % 2];
        ctx.globalAlpha = .6 - .38 * n / lanes;
        ctx.lineWidth = weight / diameter;
        ctx.stroke();
      }
      for (let side = 0; side < 2; side++) {
        ctx.fillStyle = inks[side];
        ctx.globalAlpha = .65;
        for (let n = side; n < lanes; n += 2) {
          for (let i = (n * 7) % 25; i < length; i += 25) {
            const p = n * length + i;
            if (x[p] > cutoff || (head - i + length) % length * dt > 4.55 + 2.5 * x[p]) continue;
            const px = screenX(x[p]), py = scaleY(x[p]) * y[p];
            const r = (.55 + .42 * ((i * 31) % 17) / 17) * weight / diameter;
            ctx.fillRect(px - r, py - r, 2 * r, 2 * r);
          }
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
    const response = await fetch(new URL('cylinder-flow.bin', document.currentScript.src));
    if (!response.ok) throw new Error('Cylinder data unavailable');
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    const wake = createWake(ctx, await new Response(stream).arrayBuffer());
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduced.matches, visible = false, frame = 0, last = 0;

    const render = () => wake.render(document.documentElement.dataset.theme === 'dark');
    function resize() {
      const box = portrait.getBoundingClientRect();
      const d = box.width;
      const end = (document.documentElement.clientWidth - box.left) / d - .5;
      const width = wake.resize(d, end, matchMedia('(max-width: 760px)').matches);
      const ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio));
      canvas.style.width = width + 'px';
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(2 * d * ratio);
      ctx.setTransform(canvas.width * d / width, 0, 0, canvas.height / 2,
        canvas.width * 1.3 * d / width, canvas.height / 2);
      render();
    }
    function tick(now) {
      const interval = 1000 / 30;
      const steps = Math.floor((now - last + .5) / interval);
      if (steps > 0) {
        for (let i = 0; i < Math.min(steps, 2); i++) wake.advance();
        render();
        last += steps * interval;
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = performance.now();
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

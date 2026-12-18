function enableLogoPlay(loader, reduceMotion, game) {
  const logo = loader.querySelector('.logo');
  const hint = document.createElement('span');
  hint.className = 'logo-drag-hint';
  hint.textContent = game?.hintText ?? 'Drag me to goal';
  logo.append(hint);
  const goal = document.createElement('div');
  goal.className = 'logo-goal';
  goal.hidden = true;
  goal.setAttribute('aria-hidden', 'true');
  loader.append(goal);
  logo.classList.add('is-playable');

  const listeners = new AbortController();
  const options = {signal:listeners.signal};
  const hintTimer = game?.hintText ? undefined : setTimeout(() => { hint.hidden = true; }, 10000);
  let x = 0, y = 0, vx = 0, vy = 0;
  let drag = null, frame = 0, lastFrame = 0;
  let keeperThrow = false;
  const bound = (value, min, max) => Math.min(max, Math.max(min, value));
  const limits = () => {
    const canvas = loader.getBoundingClientRect();
    const logoBox = logo.getBoundingClientRect();
    // The bounds must include CSS centering and exclude the current drag translation.
    return {
      left: canvas.left - logoBox.left + x,
      right: canvas.right - logoBox.right + x,
      top: canvas.top - logoBox.top + y,
      floor: canvas.bottom - logoBox.bottom + y
    };
  };
  const paint = () => { logo.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; };

  function throwBall(horizontal, vertical, fromKeeper = false) {
    cancelAnimationFrame(frame);
    keeperThrow = fromKeeper;
    vx = horizontal;
    vy = vertical;
    lastFrame = 0;
    frame = requestAnimationFrame(bounce);
  }

  function bounce(time) {
    const dt = lastFrame ? Math.min(.032,(time-lastFrame)/1000) : 1/60;
    lastFrame = time;
    const {left,right,top,floor} = limits();
    vy += 2100 * dt;
    vx *= Math.pow(keeperThrow ? .70 : .58, dt);
    x += vx * dt;
    y += vy * dt;
    if (x < left || x > right) {
      x = bound(x,left,right);
      vx *= keeperThrow ? -.80 : -.65;
    }
    if (y < top) {
      y = top;
      vy = Math.abs(vy) * (keeperThrow ? .72 : .55);
    }
    if (y >= floor) {
      y = floor;
      vy = vy > 95 ? -vy * (keeperThrow ? .78 : .62) : 0;
      vx *= keeperThrow ? (vy === 0 ? .91 : .95) : .82;
    }
    paint();
    const logoBox = logo.getBoundingClientRect();
    const net = goal.getBoundingClientRect();
    const center = logoBox.left + logoBox.width / 2;
    if (center >= net.left && center <= net.right && logoBox.bottom >= net.top && logoBox.top <= net.bottom) {
      if (game) {
        const rebound = game.contact(logoBox, net);
        if (rebound) {
          keeperThrow = true;
          vx = rebound.x;
          vy = rebound.y;
        }
      } else {
        goal.classList.add('is-scored');
      }
    }
    if (y === floor && vy === 0 && Math.abs(vx) < 14) {
      frame = 0;
      game?.settle(logoBox, throwBall);
      return;
    }
    frame = requestAnimationFrame(bounce);
  }

  logo.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0) return;
    event.preventDefault();
    if (game?.hintText) hint.hidden = true;
    cancelAnimationFrame(frame);
    goal.hidden = false;
    goal.classList.remove('is-scored');
    game?.grab(goal);
    keeperThrow = false;
    vx = vy = 0;
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY, time:performance.now()};
    logo.setPointerCapture(drag.id);
    logo.classList.add('is-dragging');
  },options);

  logo.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const time = performance.now();
    const dt = Math.max(8,time-drag.time)/1000;
    const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
    const {left,right,top,floor} = limits();
    x = bound(x+dx,left,right);
    y = bound(y+dy,top,floor);
    vx = bound(.35*vx+.65*dx/dt,-1600,1600);
    vy = bound(.35*vy+.65*dy/dt,-1600,1600);
    drag = {id:drag.id,x:event.clientX,y:event.clientY,time};
    paint();
  },options);

  function release(event) {
    if (drag?.id !== event.pointerId) return;
    if (event.type !== 'pointerup' || performance.now()-drag.time > 100) vx = vy = 0;
    drag = null;
    logo.classList.remove('is-dragging');
    if (event.type === 'pointerup') game?.release();
    if (reduceMotion.matches) {
      if (event.type === 'pointerup' && game) {
        const box = logo.getBoundingClientRect();
        const net = goal.getBoundingClientRect();
        const center = box.left + box.width / 2;
        if (center >= net.left && center <= net.right && box.bottom >= net.top) game.contact(box, net);
        game.settle(box, throwBall);
      }
      return;
    }
    lastFrame = 0;
    frame = requestAnimationFrame(bounce);
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    logo.addEventListener(type,release,options);
  }
  return () => {
    clearTimeout(hintTimer);
    cancelAnimationFrame(frame);
    listeners.abort();
    game?.dispose();
  };
}

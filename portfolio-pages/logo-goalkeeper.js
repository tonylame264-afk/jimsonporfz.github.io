function createGoalkeeper(canvas, reducedMotion, {showOnDrag = false} = {}) {
  canvas.insertAdjacentHTML('beforeend', `
  <div class="play-scoreboard"${showOnDrag ? ' hidden' : ''}>
    <p>Find the trick to score past Messi</p>
    <div class="play-counts"><span>Goals <strong id="goal-count">0</strong></span><span>Saves <strong id="save-count">0</strong></span></div>
    <p class="play-instruction">Throw the logo ball to score past Messi.</p>
    <div role="status">
      <p id="play-hint" hidden><span aria-hidden="true">&#128161;</span> <strong>Hint.</strong> When Messi leaves the goal, grab the logo before he reaches it and shoot while he walks back.</p>
    </div>
  </div>
  <div class="play-feedback" role="status"></div>
  <div class="play-confetti" aria-hidden="true"></div>
  <div class="play-keeper" role="img" aria-label="Cartoon Messi goalkeeper" hidden>
    <div class="keeper-shadow"></div>
    <div class="keeper-head"><i class="keeper-hair"></i><i class="keeper-beard"></i></div>
    <div class="keeper-kit"><span>10</span></div>
    <div class="keeper-glove"></div>
    <div class="keeper-boots"></div>
  </div>
`);
  const scoreboard = canvas.querySelector('.play-scoreboard');
  const keeper = canvas.querySelector('.play-keeper');
  const goalCount = canvas.querySelector('#goal-count');
  const saveCount = canvas.querySelector('#save-count');
  const hint = canvas.querySelector('#play-hint');
  const feedback = canvas.querySelector('.play-feedback');
  const confetti = canvas.querySelector('.play-confetti');
  let failedShots = 0;
  let shotPending = false;
  let mayRetrieve = false;
  let returnTimer;
  let retrieveTimer;
  let feedbackTimer;
  let goal;
  let state = 'guard';

  function move(position, duration) {
    keeper.style.transitionDuration = reducedMotion.matches ? '0ms' : duration + 'ms';
    keeper.style.left = position + 'px';
  }

  function guard(duration) {
    const net = goal.getBoundingClientRect();
    clearTimeout(returnTimer);
    state = duration ? 'return' : 'guard';
    move(net.left + net.width / 2, duration);
    if (duration) returnTimer = setTimeout(() => { state = 'guard'; }, duration);
  }

  function throwSpeed() {
    return Math.min(2300, Math.max(780, canvas.clientWidth * 1.65));
  }

  function announce(message, isSave = false) {
    clearTimeout(feedbackTimer);
    feedback.classList.toggle('is-save', isSave);
    feedback.textContent = message;
    feedbackTimer = setTimeout(() => { feedback.textContent = ''; }, 1800);
  }

  function recordFailedShot() {
    shotPending = false;
    failedShots++;
    if (failedShots === 10) hint.hidden = false;
  }

  function celebrate() {
    if (reducedMotion.matches) return;
    for (let index = 0; index < 24; index++) {
      const icon = document.createElement('img');
      icon.src = '/jimsonporfz.github.io/favicon.png';
      icon.alt = '';
      icon.style.left = Math.random() * 100 + '%';
      icon.style.animationDelay = Math.random() * .4 + 's';
      icon.style.animationDuration = 1.4 + Math.random() + 's';
      icon.addEventListener('animationend', () => icon.remove(), {once: true});
      confetti.append(icon);
    }
  }

  return {
    hintText: showOnDrag ? 'Drag the logo to play Messi' : undefined,
    prepare(net) {
      if (!showOnDrag) return;
      goal = net;
      net.hidden = false;
      keeper.hidden = false;
      guard(0);
    },
    grab(net) {
      scoreboard.hidden = false;
      clearTimeout(retrieveTimer);
      goal = net;
      keeper.hidden = false;
      if (state === 'chase') guard(2800);
      else if (!keeper.style.left) guard(0);
      if (shotPending) recordFailedShot();
      mayRetrieve = false;
    },
    release() {
      shotPending = true;
      mayRetrieve = true;
    },
    contact(ball, net) {
      if (!shotPending) return;
      const keeperBox = keeper.getBoundingClientRect();
      const inGoal = keeperBox.left < net.right && keeperBox.right > net.left;
      const canSave = inGoal && !(reducedMotion.matches && state === 'return');
      if (canSave) {
        recordFailedShot();
        saveCount.textContent = Number(saveCount.textContent) + 1;
        announce('Saved by Messi', true);
        if (!reducedMotion.matches) return {x: throwSpeed(), y: -960};
        return;
      }
      shotPending = false;
      mayRetrieve = false;
      goalCount.textContent = Number(goalCount.textContent) + 1;
      goal.classList.add('is-scored');
      announce('Goal!');
      celebrate();
    },
    dispose() {
      clearTimeout(returnTimer);
      clearTimeout(retrieveTimer);
      clearTimeout(feedbackTimer);
    },
    settle(ball, throwBall) {
      if (shotPending) recordFailedShot();
      const net = goal.getBoundingClientRect();
      const center = ball.left + ball.width / 2;
      if (!mayRetrieve || center <= net.right) return;
      mayRetrieve = false;
      clearTimeout(returnTimer);
      state = 'chase';
      const distance = Math.abs(center - (keeper.getBoundingClientRect().left + keeper.offsetWidth / 2));
      const travel = Math.max(650, Math.min(3800, distance * 7));
      move(center, travel);
      retrieveTimer = setTimeout(() => {
        guard(2800);
        if (!reducedMotion.matches) throwBall(-throwSpeed(), -880, true);
      }, travel);
    }
  };
}

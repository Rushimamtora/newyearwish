// Brotherhood Forever — interactive experience for Harikrishna
const $ = (id) => document.getElementById(id);

// Reveal sections as they enter the viewport.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(section => revealObserver.observe(section));

// A gentle 3-2-1 intro. No countdown is shown until the button is clicked.
let surpriseRunning = false;
function startSurprise() {
  if (surpriseRunning) return;
  surpriseRunning = true;
  const button = $("surpriseButton");
  const countdown = $("countdown");
  button.disabled = true;
  let number = 3;
  countdown.textContent = number;
  const timer = setInterval(() => {
    number -= 1;
    if (number > 0) {
      countdown.textContent = number;
    } else {
      clearInterval(timer);
      countdown.textContent = "✨";
      $("surpriseOverlay").classList.add("active");
      $("surpriseOverlay").setAttribute("aria-hidden", "false");
      launchFireworks(3);
      setTimeout(() => { countdown.textContent = ""; button.disabled = false; surpriseRunning = false; }, 900);
    }
  }, 700);
}

function continueToStory() {
  $("surpriseOverlay").classList.remove("active");
  $("surpriseOverlay").setAttribute("aria-hidden", "true");
  setTimeout(() => $("story").scrollIntoView({ behavior: "smooth" }), 450);
}

// Promise cards reveal a highlighted state when tapped.
document.querySelectorAll(".promise-card").forEach(card => {
  card.addEventListener("click", () => card.classList.toggle("open"));
});

// Personal letter reveal.
$("letterButton").addEventListener("click", () => {
  const copy = $("letterCopy");
  const open = copy.classList.toggle("open");
  $("letterButton").textContent = open ? "Close my letter" : "Read my letter ✨";
});

// Keep lantern's displayed name in sync with the input.
$("brotherName").addEventListener("input", event => {
  const name = event.target.value.trim() || "HARIKRISHNA";
  $("lanternName").textContent = name.toLocaleUpperCase().slice(0, 22);
});

let lanternReleased = false;
function launchLantern() {
  if (lanternReleased) return;
  lanternReleased = true;
  $("lanternObject").classList.add("rising");
  $("wishRockets").classList.add("show");
  $("lanternMessage").classList.add("show");
  $("lanternButton").disabled = true;
  launchFireworks(4);
}

// Canvas fireworks: multiple bursts with gravity and fading gold sparks.
const canvas = $("fireworks");
const ctx = canvas.getContext("2d");
let particles = [];
let animationFrame = null;
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function burst(x, y, amount = 75) {
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.4 + Math.random() * 4.2;
    particles.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 55 + Math.random() * 35, maxLife: 90,
      size: 1.2 + Math.random() * 2.2,
      color: Math.random() > .25 ? "#e8bd70" : "#fff1d9"
    });
  }
}
function animateFireworks() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter(p => p.life > 0);
  particles.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += .025; p.vx *= .992; p.life--;
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
  if (particles.length) animationFrame = requestAnimationFrame(animateFireworks);
  else { cancelAnimationFrame(animationFrame); animationFrame = null; }
}
function launchFireworks(bursts = 7) {
  for (let i = 0; i < bursts; i++) {
    setTimeout(() => {
      burst(window.innerWidth * (.15 + Math.random() * .7),
            window.innerHeight * (.15 + Math.random() * .48),
            65 + Math.floor(Math.random() * 35));
      if (!animationFrame) animateFireworks();
    }, i * 330);
  }
}
function celebrate() {
  $("wish-message").classList.add("show");
  $("celebrateButton").textContent = "Brotherhood Forever ❤️";
  launchFireworks(14);
}

// Soft original ambient instrumental generated in-browser with gentle synth pads.
// Audio begins only after the visitor taps Play, as browsers block autoplay.
let audioContext = null;
let masterGain = null;
let musicTimer = null;
let musicOn = false;
const chordNotes = [
  [130.81, 164.81, 196.00, 261.63],
  [110.00, 130.81, 164.81, 220.00],
  [146.83, 174.61, 220.00, 293.66],
  [98.00, 130.81, 164.81, 196.00]
];
let chordIndex = 0;

function playSoftChord() {
  if (!audioContext || !masterGain || !musicOn) return;
  const now = audioContext.currentTime;
  const notes = chordNotes[chordIndex++ % chordNotes.length];
  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = index === 0 ? "sine" : "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(index === 0 ? .045 : .018, now + 1.8);
    gain.gain.setValueAtTime(index === 0 ? .045 : .018, now + 3.2);
    gain.gain.exponentialRampToValueAtTime(.001, now + 5.5);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(now);
    oscillator.stop(now + 5.6);
  });
}
async function toggleMusic() {
  const label = $("musicLabel");
  if (!audioContext) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      label.textContent = "Audio not supported";
      return;
    }
    audioContext = new AudioCtx();
    masterGain = audioContext.createGain();
    masterGain.gain.value = .7;
    masterGain.connect(audioContext.destination);
  }
  if (musicOn) {
    musicOn = false;
    clearInterval(musicTimer);
    await audioContext.suspend();
    $("musicToggle").setAttribute("aria-pressed", "false");
    label.textContent = "Play soft music";
  } else {
    await audioContext.resume();
    musicOn = true;
    playSoftChord();
    musicTimer = setInterval(playSoftChord, 4300);
    $("musicToggle").setAttribute("aria-pressed", "true");
    label.textContent = "Pause music";
  }
}
$("musicToggle").addEventListener("click", toggleMusic);

// Small floating gold glints, limited to avoid clutter/performance issues.
function addGlint() {
  const glint = document.createElement("span");
  glint.className = "ambient-glint";
  glint.textContent = Math.random() > .5 ? "✦" : "·";
  glint.style.left = Math.random() * 100 + "vw";
  glint.style.animationDuration = (6 + Math.random() * 5) + "s";
  document.body.appendChild(glint);
  setTimeout(() => glint.remove(), 11000);
}
setInterval(addGlint, 1700);

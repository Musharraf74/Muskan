const cardScene = document.getElementById("cardScene");
const sections = document.querySelectorAll(".section");
const roseRain = document.getElementById("roseRain");
const introScreen = document.getElementById("introScreen");
const sparkleLayer = document.getElementById("sparkleLayer");
const heroPanel = document.getElementById("heroPanel");
const soundToggle = document.getElementById("soundToggle");
const bgMusic = document.getElementById("bgMusic");

let opened = false;
let roseTimer = null;
let sparkleTimer = null;
let roseAmbienceTimer = null;
let introHidden = false;

let audioContext = null;
let masterGain = null;
let musicGain = null;
let sfxGain = null;
let ambienceGain = null;
let musicTimer = null;
let leadTimer = null;
let soundEnabled = true;
let useMp3Music = false;

// Real rose PNG sources discovered from image search.
const roseUrls = [
  "https://www.onlygfx.com/wp-content/uploads/2016/05/red-rose-1-1.png",
  "https://www.onlygfx.com/wp-content/uploads/2016/05/red-rose-2-1.png",
  "https://www.onlygfx.com/wp-content/uploads/2016/05/red-rose-3-1.png",
  "https://www.onlygfx.com/wp-content/uploads/2016/05/red-rose-4-1.png"
];

function fallbackRoseSvg() {
  const uid = Math.floor(Math.random() * 1e9);
  return `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="rCenter${uid}" cx="45%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#ffb2c1"></stop>
          <stop offset="45%" stop-color="#de3d66"></stop>
          <stop offset="100%" stop-color="#7c142f"></stop>
        </radialGradient>
        <linearGradient id="leafGreen${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#80bf71"></stop>
          <stop offset="100%" stop-color="#2d6d35"></stop>
        </linearGradient>
      </defs>
      <ellipse cx="31" cy="25" rx="18" ry="15" fill="url(#rCenter${uid})"></ellipse>
      <path d="M15 24c8-12 25-11 32 0-4 7-8 9-16 11-8-2-12-4-16-11z" fill="#b51e49"></path>
      <path d="M22 19c4-6 13-6 18 0-3 4-5 5-9 6-4-1-6-2-9-6z" fill="#ff7f9b"></path>
      <path d="M30 34h4c2 8 2 14 0 21h-4c-2-7-2-13 0-21z" fill="#2b7a33"></path>
      <path d="M30 43c-8-2-10 1-12 6 7 2 11 1 13-4z" fill="url(#leafGreen${uid})"></path>
      <path d="M34 48c7-3 10-1 13 3-6 3-10 2-13-2z" fill="url(#leafGreen${uid})"></path>
    </svg>
  `;
}

function createRose() {
  const rose = document.createElement("span");
  rose.className = "rose";

  const size = 28 + Math.random() * 38;
  const duration = 9 + Math.random() * 7;
  const drift = -160 + Math.random() * 320;
  const spin = -260 + Math.random() * 520;
  const left = Math.random() * 100;

  rose.style.left = `${left}vw`;
  rose.style.setProperty("--size", `${size.toFixed(0)}px`);
  rose.style.setProperty("--dur", `${duration.toFixed(2)}s`);
  rose.style.setProperty("--drift", `${drift.toFixed(0)}px`);
  rose.style.setProperty("--spin", `${spin.toFixed(0)}deg`);

  const img = document.createElement("img");
  img.alt = "";
  img.loading = "lazy";
  img.referrerPolicy = "no-referrer";
  img.src = roseUrls[Math.floor(Math.random() * roseUrls.length)];

  img.onerror = () => {
    rose.innerHTML = fallbackRoseSvg();
  };

  rose.appendChild(img);
  roseRain.appendChild(rose);

  window.setTimeout(() => {
    rose.remove();
  }, duration * 1000 + 1400);
}

function startRoseRain() {
  for (let i = 0; i < 22; i += 1) {
    window.setTimeout(createRose, i * 130);
  }

  roseTimer = window.setInterval(createRose, 260);
  window.setTimeout(() => {
    if (roseTimer) {
      window.clearInterval(roseTimer);
      roseTimer = null;
    }
  }, 17000);
}

function createSparkle() {
  if (!sparkleLayer) return;

  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";

  const x = Math.random() * 100;
  const y = 24 + Math.random() * 68;
  const size = 5 + Math.random() * 10;
  const duration = 1.1 + Math.random() * 1.4;
  const dx = -18 + Math.random() * 36;
  const dy = -22 + Math.random() * 26;

  sparkle.style.left = `${x}%`;
  sparkle.style.top = `${y}%`;
  sparkle.style.setProperty("--spark-size", `${size.toFixed(0)}px`);
  sparkle.style.setProperty("--spark-dur", `${duration.toFixed(2)}s`);
  sparkle.style.setProperty("--spark-dx", `${dx.toFixed(0)}px`);
  sparkle.style.setProperty("--spark-dy", `${dy.toFixed(0)}px`);

  sparkleLayer.appendChild(sparkle);
  window.setTimeout(() => sparkle.remove(), duration * 1000 + 200);
}

function startSparkles(intensity = "soft") {
  if (sparkleTimer) window.clearInterval(sparkleTimer);

  const interval = intensity === "burst" ? 100 : 260;
  const burstCount = intensity === "burst" ? 26 : 10;

  for (let i = 0; i < burstCount; i += 1) {
    window.setTimeout(createSparkle, i * 70);
  }

  sparkleTimer = window.setInterval(createSparkle, interval);
}

function ensureAudioGraph() {
  if (audioContext) return;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  audioContext = new AudioCtx();
  masterGain = audioContext.createGain();
  musicGain = audioContext.createGain();
  sfxGain = audioContext.createGain();
  ambienceGain = audioContext.createGain();

  masterGain.gain.value = 0.72;
  musicGain.gain.value = 0.24;
  sfxGain.gain.value = 0.22;
  ambienceGain.gain.value = 0.09;

  musicGain.connect(masterGain);
  sfxGain.connect(masterGain);
  ambienceGain.connect(masterGain);
  masterGain.connect(audioContext.destination);
}

function playTone({ freq, when, duration, type = "sine", gain = 0.06, attack = 0.02, release = 0.25, output = musicGain }) {
  if (!audioContext || !output) return;

  const osc = audioContext.createOscillator();
  const amp = audioContext.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);

  amp.gain.setValueAtTime(0.0001, when);
  amp.gain.linearRampToValueAtTime(gain, when + attack);
  amp.gain.linearRampToValueAtTime(0.0001, when + duration + release);

  osc.connect(amp);
  amp.connect(output);

  osc.start(when);
  osc.stop(when + duration + release + 0.05);
}

function playRomanticChord(chord, startAt) {
  if (!audioContext) return;

  chord.forEach((freq, index) => {
    playTone({
      freq,
      when: startAt + index * 0.12,
      duration: 2.2,
      type: index === 0 ? "triangle" : "sine",
      gain: index === 0 ? 0.08 : 0.055,
      attack: 0.08,
      release: 0.9,
      output: musicGain
    });

    // Octave shimmer layer for a sweeter romantic texture.
    playTone({
      freq: freq * 2,
      when: startAt + 0.16 + index * 0.07,
      duration: 1.3,
      type: "sine",
      gain: 0.018,
      attack: 0.05,
      release: 0.65,
      output: musicGain
    });
  });
}

function startBackgroundMusic() {
  if (!audioContext || musicTimer || leadTimer) return;

  const progression = [
    [220.0, 277.18, 329.63], // A minor
    [196.0, 246.94, 293.66], // G major
    [174.61, 220.0, 261.63], // F major
    [164.81, 220.0, 261.63]  // E minor
  ];
  const leadPatterns = [
    [659.25, 587.33, 523.25, 587.33],
    [587.33, 523.25, 493.88, 523.25],
    [523.25, 493.88, 440.0, 493.88],
    [587.33, 523.25, 493.88, 440.0]
  ];

  let step = 0;

  const playLead = () => {
    const now = audioContext.currentTime + 0.02;
    const notes = leadPatterns[step];
    notes.forEach((freq, index) => {
      playTone({
        freq,
        when: now + index * 0.46,
        duration: 0.28,
        type: "triangle",
        gain: 0.065,
        attack: 0.01,
        release: 0.18,
        output: musicGain
      });
    });
  };

  const sequence = () => {
    const now = audioContext.currentTime + 0.02;
    playRomanticChord(progression[step], now);

    // Heartbeat-like bass pulse.
    playTone({
      freq: progression[step][0] / 2,
      when: now,
      duration: 0.22,
      type: "triangle",
      gain: 0.16,
      attack: 0.005,
      release: 0.16,
      output: musicGain
    });
    playTone({
      freq: progression[step][0] / 2,
      when: now + 0.26,
      duration: 0.2,
      type: "triangle",
      gain: 0.11,
      attack: 0.005,
      release: 0.14,
      output: musicGain
    });

    playLead();
    step = (step + 1) % progression.length;
  };

  sequence();
  musicTimer = window.setInterval(sequence, 2300);
  leadTimer = window.setInterval(playLead, 2300);
}

function playOpenSfx() {
  if (!audioContext) return;

  const now = audioContext.currentTime + 0.01;

  playTone({
    freq: 180,
    when: now,
    duration: 0.55,
    type: "sawtooth",
    gain: 0.08,
    attack: 0.01,
    release: 0.2,
    output: sfxGain
  });

  playTone({
    freq: 784,
    when: now + 0.18,
    duration: 0.42,
    type: "triangle",
    gain: 0.07,
    attack: 0.02,
    release: 0.32,
    output: sfxGain
  });

  playTone({
    freq: 1046.5,
    when: now + 0.36,
    duration: 0.5,
    type: "sine",
    gain: 0.055,
    attack: 0.03,
    release: 0.35,
    output: sfxGain
  });
}

function playRoseDrop() {
  if (!audioContext) return;

  const now = audioContext.currentTime + 0.005;
  const freq = 560 + Math.random() * 340;
  playTone({
    freq,
    when: now,
    duration: 0.08,
    type: "triangle",
    gain: 0.018,
    attack: 0.005,
    release: 0.09,
    output: ambienceGain
  });
}

function startRoseAmbience() {
  if (!audioContext) return;

  if (roseAmbienceTimer) {
    window.clearInterval(roseAmbienceTimer);
  }

  roseAmbienceTimer = window.setInterval(() => {
    playRoseDrop();
  }, 380);

  window.setTimeout(() => {
    if (roseAmbienceTimer) {
      window.clearInterval(roseAmbienceTimer);
      roseAmbienceTimer = null;
    }
  }, 15000);
}

async function activateAudio() {
  ensureAudioGraph();

  if (audioContext && audioContext.state !== "running") {
    try {
      await audioContext.resume();
    } catch (error) {
      // If resume fails, still try mp3 playback below.
    }
  }

  let mp3Played = false;
  if (bgMusic) {
    bgMusic.volume = 0.46;
    try {
      await bgMusic.play();
      mp3Played = true;
    } catch (error) {
      mp3Played = false;
    }
  }

  useMp3Music = mp3Played;
  if (!useMp3Music) {
    startBackgroundMusic();
  } else {
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
    if (leadTimer) {
      window.clearInterval(leadTimer);
      leadTimer = null;
    }
  }
}

function stopAllSound() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }

  if (leadTimer) {
    window.clearInterval(leadTimer);
    leadTimer = null;
  }

  if (roseAmbienceTimer) {
    window.clearInterval(roseAmbienceTimer);
    roseAmbienceTimer = null;
  }

  if (bgMusic) {
    bgMusic.pause();
  }
}

function revealSections() {
  sections.forEach((section, index) => {
    window.setTimeout(() => {
      section.classList.add("show");
    }, index * 260);
  });
}

async function openCardExperience() {
  if (opened) return;
  opened = true;

  if (!introHidden && introScreen) {
    introScreen.classList.add("hide");
    introHidden = true;
  }

  if (soundEnabled) {
    await activateAudio();
    playOpenSfx();
    startRoseAmbience();
  }

  heroPanel.classList.add("open-glow");
  cardScene.classList.add("open");
  revealSections();
  startRoseRain();
  startSparkles("burst");
}

cardScene.addEventListener("click", openCardExperience);
cardScene.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openCardExperience();
  }
});

if (introScreen) {
  window.setTimeout(() => {
    if (!introHidden) {
      introScreen.classList.add("hide");
      introHidden = true;
      startSparkles("soft");
    }
  }, 2600);

  introScreen.addEventListener("click", () => {
    if (introHidden) return;
    introScreen.classList.add("hide");
    introHidden = true;
    startSparkles("soft");
  });
}

if (soundToggle) {
  soundToggle.addEventListener("click", async () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));

    if (!soundEnabled) {
      stopAllSound();
      return;
    }

    await activateAudio();
    if (opened) {
      playOpenSfx();
      startRoseAmbience();
    }
  });
}

window.addEventListener("pointerdown", async () => {
  if (!soundEnabled) return;
  await activateAudio();
}, { once: true });

startSparkles("soft");

let startTimestamp = 0;
let elapsedMs = 0;
let rafId = null;

const hoursDisplay = document.getElementById('hours');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const millisecondsDisplay = document.getElementById('milliseconds');
const startStopBtn = document.getElementById('startStop');
const startStopText = document.getElementById('startStopText');
const resetBtn = document.getElementById('resetBtn');

const formatTime = (ms) => {
    const totalMs = Math.max(0, Math.floor(ms));
    const hours = Math.floor(totalMs / 3_600_000);
    const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
    const seconds = Math.floor((totalMs % 60_000) / 1000);
    const centiseconds = Math.floor((totalMs % 1000) / 10);
    return {
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
        centiseconds: String(centiseconds).padStart(2, '0')
    };
};

const renderDisplay = (ms) => {
    const time = formatTime(ms);
    hoursDisplay.textContent = time.hours;
    minutesDisplay.textContent = time.minutes;
    secondsDisplay.textContent = time.seconds;
    millisecondsDisplay.textContent = time.centiseconds;
};

const tick = (timestamp) => {
    const now = timestamp ?? performance.now();
    elapsedMs = now - startTimestamp;
    renderDisplay(elapsedMs);
    rafId = requestAnimationFrame(tick);
};

const start = () => {
    startTimestamp = performance.now() - elapsedMs;
    startStopText.textContent = 'Stop';
    startStopBtn.classList.add('pill--active');
    resetBtn.disabled = true;
    rafId = requestAnimationFrame(tick);
};

const stop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    startStopText.textContent = 'Resume';
    startStopBtn.classList.remove('pill--active');
    resetBtn.disabled = false;
};

const toggle = () => {
    if (rafId) {
        stop();
    } else {
        start();
    }
};

const reset = () => {
    stop();
    elapsedMs = 0;
    renderDisplay(elapsedMs);
    startStopText.textContent = 'Start';
    resetBtn.disabled = false;
};

startStopBtn.addEventListener('click', toggle);
resetBtn.addEventListener('click', reset);

document.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
        event.preventDefault();
        toggle();
    }
    if (event.key.toLowerCase() === 'r' && !resetBtn.disabled) reset();
});

renderDisplay(elapsedMs);
resetBtn.disabled = false;

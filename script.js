/* =====================================================
   STOPWATCH - JavaScript Logic
   Minimal Design Implementation
   ===================================================== */

class Stopwatch {
    constructor() {
        // State
        this.isRunning = false;
        this.startTime = 0;
        this.elapsedTime = 0;
        this.animationId = null;
        this.laps = [];
        this.lastLapTime = 0;

        // DOM Elements
        this.timePrimaryEl = document.getElementById('timePrimary');
        this.timeMillisecondsEl = document.getElementById('timeMilliseconds');
        this.startPauseBtn = document.getElementById('startPauseBtn');
        this.startPauseText = document.getElementById('startPauseText');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.lapsList = document.getElementById('lapsList');
        this.lapsHeader = document.getElementById('lapsHeader');
        this.clearLapsBtn = document.getElementById('clearLapsBtn');

        // Initialize
        this.init();
    }

    init() {
        // Bind event listeners
        this.startPauseBtn.addEventListener('click', () => this.toggleStartPause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        this.clearLapsBtn.addEventListener('click', () => this.clearLaps());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeydown(e));

        // Initial state
        this.updateDisplay(0);
        this.renderLaps();
    }

    handleKeydown(e) {
        // Ignore if user is typing in an input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.code) {
            case 'Space':
                e.preventDefault();
                this.toggleStartPause();
                break;
            case 'KeyR':
                if (!this.resetBtn.disabled) {
                    this.reset();
                }
                break;
            case 'KeyL':
                if (!this.lapBtn.disabled) {
                    this.recordLap();
                }
                break;
        }
    }

    toggleStartPause() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    }

    start() {
        this.isRunning = true;
        this.startTime = performance.now() - this.elapsedTime;
        this.updateUI('running');
        this.tick();
    }

    pause() {
        this.isRunning = false;
        this.elapsedTime = performance.now() - this.startTime;
        cancelAnimationFrame(this.animationId);
        this.updateUI('paused');
    }

    reset() {
        this.isRunning = false;
        this.elapsedTime = 0;
        this.lastLapTime = 0;
        cancelAnimationFrame(this.animationId);
        this.updateDisplay(0);
        this.updateUI('ready');
    }

    tick() {
        if (!this.isRunning) return;

        this.elapsedTime = performance.now() - this.startTime;
        this.updateDisplay(this.elapsedTime);
        this.animationId = requestAnimationFrame(() => this.tick());
    }

    updateDisplay(time) {
        const totalMilliseconds = Math.floor(time);
        const minutes = Math.floor(totalMilliseconds / 60000);
        const seconds = Math.floor((totalMilliseconds % 60000) / 1000);
        const milliseconds = Math.floor((totalMilliseconds % 1000) / 10);

        this.timePrimaryEl.textContent = `${this.padNumber(minutes, 2)}:${this.padNumber(seconds, 2)}`;
        this.timeMillisecondsEl.textContent = `.${this.padNumber(milliseconds, 2)}`;
    }

    updateUI(state) {
        switch (state) {
            case 'running':
                this.startPauseBtn.classList.add('running');
                this.startPauseText.textContent = 'Pause';
                this.startPauseBtn.setAttribute('aria-label', 'Pause stopwatch');
                this.resetBtn.disabled = false;
                this.lapBtn.disabled = false;
                break;

            case 'paused':
                this.startPauseBtn.classList.remove('running');
                this.startPauseText.textContent = 'Resume';
                this.startPauseBtn.setAttribute('aria-label', 'Resume stopwatch');
                break;

            case 'ready':
                this.startPauseBtn.classList.remove('running');
                this.startPauseText.textContent = 'Start';
                this.startPauseBtn.setAttribute('aria-label', 'Start stopwatch');
                this.resetBtn.disabled = true;
                this.lapBtn.disabled = true;
                break;
        }
    }

    recordLap() {
        if (!this.isRunning && this.elapsedTime === 0) return;

        const currentTime = this.elapsedTime;
        const lapTime = currentTime - this.lastLapTime;
        this.lastLapTime = currentTime;

        const lap = {
            number: this.laps.length + 1,
            lapTime: lapTime,
            totalTime: currentTime
        };

        this.laps.unshift(lap); // Add to beginning for newest first
        this.renderLaps();
    }

    renderLaps() {
        // Show/hide header based on laps
        if (this.laps.length > 0) {
            this.lapsHeader.classList.add('visible');
        } else {
            this.lapsHeader.classList.remove('visible');
        }

        if (this.laps.length === 0) {
            this.lapsList.innerHTML = '';
            return;
        }

        // Find fastest and slowest lap times
        const lapTimes = this.laps.map(l => l.lapTime);
        const fastestTime = Math.min(...lapTimes);
        const slowestTime = Math.max(...lapTimes);

        this.lapsList.innerHTML = this.laps.map((lap, index) => {
            let lapTimeClass = '';
            if (this.laps.length > 1) {
                if (lap.lapTime === fastestTime) lapTimeClass = 'fastest';
                else if (lap.lapTime === slowestTime) lapTimeClass = 'slowest';
            }

            return `
                <li class="lap-item" style="animation-delay: ${index * 30}ms">
                    <div class="lap-info">
                        <span class="lap-number">${lap.number}</span>
                        <span class="lap-label">Lap ${lap.number}</span>
                    </div>
                    <div class="lap-times">
                        <span class="lap-time ${lapTimeClass}">${this.formatTime(lap.lapTime)}</span>
                        <span class="lap-total">${this.formatTime(lap.totalTime)}</span>
                    </div>
                </li>
            `;
        }).join('');
    }

    clearLaps() {
        this.laps = [];
        this.lastLapTime = 0;
        this.renderLaps();
    }

    formatTime(ms) {
        const totalMilliseconds = Math.floor(ms);
        const minutes = Math.floor(totalMilliseconds / 60000);
        const seconds = Math.floor((totalMilliseconds % 60000) / 1000);
        const milliseconds = Math.floor((totalMilliseconds % 1000) / 10);

        return `${this.padNumber(minutes, 2)}:${this.padNumber(seconds, 2)}.${this.padNumber(milliseconds, 2)}`;
    }

    padNumber(num, length) {
        return String(num).padStart(length, '0');
    }
}

// Initialize Stopwatch when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new Stopwatch();
});

// Add touch feedback for buttons
document.querySelectorAll('.btn, .nav-item').forEach(btn => {
    btn.addEventListener('touchstart', function () {
        this.style.transform = 'scale(0.96)';
    }, { passive: true });

    btn.addEventListener('touchend', function () {
        this.style.transform = '';
    }, { passive: true });
});

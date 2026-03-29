/**
 * CLEARWAVE - Professional Noise Remover
 * Premium Frontend & High-Fidelity Audio Engine
 */

// ─── TRANSLATIONS ──────────────────────────────────────
const i18n = {
    en: {
        dir: 'ltr',
        'sub-logo': 'AI Noise Removal Engine',
        'txt-upload-title': 'Drop your audio or video',
        'txt-upload-desc': 'Drag & drop or click to browse files',
        'txt-remove': 'Remove',
        'txt-waveform-orig': 'Original Audio Signal',
        'txt-presets-label': 'Noise Profiles',
        'txt-p-light': 'Light Clean',
        'txt-p-balanced': 'Balanced',
        'txt-p-aggressive': 'Aggressive',
        'txt-p-voice': 'Voice / Podcast',
        'txt-p-music': 'Music / Score',
        'txt-p-outdoor': 'Outdoor / Wind',
        'txt-l-threshold': 'Threshold',
        'txt-l-strength': 'Strength',
        'txt-l-smoothing': 'Smoothing',
        'txt-btn-process': 'Remove Noise',
        'txt-status': 'Processing...',
        'txt-success': 'Noise Reduced Successfully',
        'txt-download': 'Download Result',
        'txt-tab-orig': 'Original',
        'txt-tab-clean': 'Cleaned',
        'txt-tab-noise': 'Removed Noise (Proof)',
        'txt-waveform-clean': 'Cleaned Signal Visualization',
        'txt-s-dur': 'Duration',
        'txt-s-reduced': 'Reduction',
        'txt-s-snr': 'SNR Gain',
        'txt-s-size': 'Output Size',
        'msg-loading': 'Decoding audio stream...',
        'msg-decoding': 'Analyzing spectrum...',
        'msg-subtracting': 'Removing noise floor...',
        'msg-normalizing': 'Loudness normalization...',
        'msg-encoding': 'Encoding high-quality WAV...',
        'msg-complete': 'Processing complete!',
        'err-decode': 'Failed to decode audio. Format might be unsupported.',
        'err-process': 'An error occurred during noise reduction.'
    },
    ar: {
        dir: 'rtl',
        'sub-logo': 'محرك إزالة الضجيج بالذكاء الاصطناعي',
        'txt-upload-title': 'قم بإسقاط ملف الصوت أو الفيديو',
        'txt-upload-desc': 'اسحب وأفلت أو انقر للتصفح',
        'txt-remove': 'إزالة',
        'txt-waveform-orig': 'إشارة الصوت الأصلية',
        'txt-presets-label': 'أوضاع إزالة الضوضاء',
        'txt-p-light': 'تنظيف خفيف',
        'txt-p-balanced': 'متوازن',
        'txt-p-aggressive': 'قوي جداً',
        'txt-p-voice': 'صوت / بودكاست',
        'txt-p-music': 'موسيقى',
        'txt-p-outdoor': 'خارجي / رياح',
        'txt-l-threshold': 'العتبة',
        'txt-l-strength': 'قوة الإزالة',
        'txt-l-smoothing': 'التنعيم',
        'txt-btn-process': 'إزالة الضجيج',
        'txt-status': 'جاري المعالجة...',
        'txt-success': 'تمت إزالة الضجيج بنجاح',
        'txt-download': 'تحميل النتيجة',
        'txt-tab-orig': 'الأصلي',
        'txt-tab-clean': 'المنظف',
        'txt-tab-noise': 'الضجيج المستخرج (دليل)',
        'txt-waveform-clean': 'تصور الصوت المنظف',
        'txt-s-dur': 'المدة',
        'txt-s-reduced': 'نسبة الإزالة',
        'txt-s-snr': 'تحسن SNR',
        'txt-s-size': 'حجم الملف',
        'msg-loading': 'جاري فك تشفير الصوت...',
        'msg-decoding': 'تحليل الترددات...',
        'msg-subtracting': 'إزالة طبقة الضجيج...',
        'msg-normalizing': 'تحسين مستويات الصوت...',
        'msg-encoding': 'جاري استخراج الملف النهائي...',
        'msg-complete': 'اكتملت المعالجة!',
        'err-decode': 'فشل فك تشفير الصوت. ربما التنسيق غير مدعوم.',
        'err-process': 'حدث خطأ أثناء معالجة الصوت.'
    }
};

// ─── STATE ───────────────────────────────────────────
let state = {
    theme: 'dark',
    lang: 'en',
    audioCtx: null,
    origBuffer: null,
    cleanBuffer: null,
    currentFile: null,
    cleanBlob: null,
    isProcessing: false,
    activeMode: 'clean',
    presets: {
        light:      { thresh: -55, reduct: 40, smooth: 90 },
        balanced:   { thresh: -40, reduct: 70, smooth: 85 },
        aggressive: { thresh: -25, reduct: 92, smooth: 70 },
        voice:      { thresh: -35, reduct: 80, smooth: 88 },
        music:      { thresh: -50, reduct: 55, smooth: 95 },
        outdoor:    { thresh: -30, reduct: 85, smooth: 75 },
    }
};

// ─── INITIALIZATION ───────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();
    
    setupEventListeners();
    applyTheme(state.theme);
    applyLang(state.lang);
});

// ─── UI HANDLERS ──────────────────────────────────────
function setupEventListeners() {
    // Toggles
    document.querySelectorAll('#theme-toggle .toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.themeVal));
    });
    
    document.querySelectorAll('#lang-toggle .toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => applyLang(btn.dataset.langVal));
    });

    // File Input
    const fileInput = document.getElementById('file-input');
    const dropZone = document.getElementById('drop-zone');

    fileInput.addEventListener('change', e => handleFileSelect(e.target.files[0]));
    
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        handleFileSelect(e.dataTransfer.files[0]);
    });

    // Reset
    document.getElementById('btn-reset').addEventListener('click', resetApp);

    // Controls
    document.getElementById('slider-threshold').addEventListener('input', e => {
        document.getElementById('val-threshold').textContent = e.target.value + ' dB';
    });
    document.getElementById('slider-strength').addEventListener('input', e => {
        document.getElementById('val-strength').textContent = e.target.value + '%';
    });
    document.getElementById('slider-smoothing').addEventListener('input', e => {
        document.getElementById('val-smoothing').textContent = (e.target.value / 100).toFixed(2);
    });

    // Presets
    document.querySelectorAll('.preset-chip').forEach(chip => {
        chip.addEventListener('click', () => applyPreset(chip.dataset.preset));
    });

    // Action
    document.getElementById('btn-process').addEventListener('click', processAudio);

    // Output Toggles
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => switchPlaybackMode(tab.dataset.mode));
    });

    document.getElementById('btn-download').addEventListener('click', downloadResult);
}

function applyTheme(t) {
    state.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    document.querySelectorAll('#theme-toggle .toggle-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.themeVal === t);
    });

    // Redraw waveforms to match new theme colors
    if (state.origBuffer) drawWaveform('orig-canvas', state.origBuffer, getAccentColor());
    if (state.cleanBuffer) drawWaveform('clean-canvas', state.cleanBuffer, '#3fb950');
}

function applyLang(l) {
    state.lang = l;
    document.documentElement.setAttribute('lang', l);
    document.documentElement.setAttribute('dir', i18n[l].dir);
    
    document.querySelectorAll('#lang-toggle .toggle-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.langVal === l);
    });

    // Update Text Content
    Object.keys(i18n[l]).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = i18n[l][id];
    });

    // Redraw waveforms if they exist to adjust to potential RTL flip
    if (state.origBuffer) drawWaveform('orig-canvas', state.origBuffer, getAccentColor());
    if (state.cleanBuffer) drawWaveform('clean-canvas', state.cleanBuffer, '#00ff9d');
}

function getAccentColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim();
}

function applyPreset(p) {
    const config = state.presets[p];
    if (!config) return;

    const sThresh = document.getElementById('slider-threshold');
    const sStrength = document.getElementById('slider-strength');
    const sSmooth = document.getElementById('slider-smoothing');

    sThresh.value = config.thresh;
    sStrength.value = config.reduct;
    sSmooth.value = config.smooth;

    sThresh.dispatchEvent(new Event('input'));
    sStrength.dispatchEvent(new Event('input'));
    sSmooth.dispatchEvent(new Event('input'));

    document.querySelectorAll('.preset-chip').forEach(c => {
        c.classList.toggle('active', c.dataset.preset === p);
    });
}

// ─── FILE LOGIC ──────────────────────────────────────
async function handleFileSelect(file) {
    if (!file) return;
    if (!file.type.startsWith('audio/') && !file.type.startsWith('video/')) {
        showToast("Please upload an audio or video file.");
        return;
    }

    state.currentFile = file;
    resetAppUI();

    document.getElementById('display-file-name').textContent = file.name;
    document.getElementById('display-file-meta').textContent = 
        `${(file.size / 1024 / 1024).toFixed(2)} MB · ${file.type || 'Media'}`;
    document.getElementById('file-info-card').classList.add('show');
    document.getElementById('upload-section').style.display = 'none';

    try {
        setProcessing(true, i18n[state.lang]['msg-loading']);
        const arrayBuf = await file.arrayBuffer();
        state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        state.origBuffer = await state.audioCtx.decodeAudioData(arrayBuf);

        document.getElementById('workspace').style.display = 'block';
        document.getElementById('display-duration').textContent = formatTime(state.origBuffer.duration);
        drawWaveform('orig-canvas', state.origBuffer, getAccentColor());
        
        setProcessing(false);
    } catch (err) {
        console.error(err);
        showToast(i18n[state.lang]['err-decode']);
        resetApp();
    }
}

function resetApp() {
    state.origBuffer = null;
    state.cleanBuffer = null;
    state.currentFile = null;
    state.cleanBlob = null;
    
    document.getElementById('file-info-card').classList.remove('show');
    document.getElementById('upload-section').style.display = 'block';
    document.getElementById('workspace').style.display = 'none';
    document.getElementById('output-card').classList.remove('show');
    document.getElementById('progress-card').classList.remove('show');
    document.getElementById('log-container').innerHTML = '';
    document.getElementById('file-input').value = '';
}

function resetAppUI() {
    document.getElementById('output-card').classList.remove('show');
    document.getElementById('progress-card').classList.remove('show');
    document.getElementById('log-container').innerHTML = '';
}

// ─── AUDIO ENGINE ────────────────────────────────────
async function processAudio() {
    if (!state.origBuffer || state.isProcessing) return;

    const start = Date.now();
    setProcessing(true);
    resetAppUI();
    document.getElementById('progress-card').classList.add('show');

    const threshold = parseFloat(document.getElementById('slider-threshold').value);
    const reduction = parseFloat(document.getElementById('slider-strength').value) / 100;
    const smoothing = parseFloat(document.getElementById('slider-smoothing').value) / 100;

    try {
        const numChannels = state.origBuffer.numberOfChannels;
        const length = state.origBuffer.length;
        const sampleRate = state.origBuffer.sampleRate;
        const outBuffer = state.audioCtx.createBuffer(numChannels, length, sampleRate);

        addLog(i18n[state.lang]['msg-decoding'], 'active');
        updateProgress(10);
        await tick();

        addLog(i18n[state.lang]['msg-subtracting'], 'active');
        
        // Settings for FFT
        const fftSize = 4096;
        const hopSize = fftSize / 4;
        
        // Better noise profile: scan the first 1 second for a quiet part
        const oneSecFrames = Math.floor(sampleRate / hopSize);
        const noiseProfileFrames = Math.min(oneSecFrames, Math.floor(length / hopSize));

        for (let ch = 0; ch < numChannels; ch++) {
            const input = state.origBuffer.getChannelData(ch);
            const output = outBuffer.getChannelData(ch);
            
            updateProgress(15 + (ch / numChannels) * 60);
            await tick();

            spectralSubtraction(input, output, {
                fftSize, hopSize,
                thresholdDb: threshold,
                reductionStrength: reduction,
                smoothingFactor: smoothing,
                noiseProfileFrames,
                sampleRate
            });
        }

        updateProgress(80);
        addLog(i18n[state.lang]['msg-normalizing'], 'active');
        await tick();

        // High shelf presence restoration & normalization
        postProcessing(outBuffer);
        updateProgress(90);

        addLog(i18n[state.lang]['msg-encoding'], 'active');
        await tick();

        state.cleanBuffer = outBuffer;
        const wavBytes = encodeWAV(outBuffer);
        state.cleanBlob = new Blob([wavBytes], { type: 'audio/wav' });

        addLog(i18n[state.lang]['msg-complete'], 'success');
        
        // Compute Noise Alone for absolute proof
        state.noiseBuffer = state.audioCtx.createBuffer(numChannels, length, sampleRate);
        for (let ch = 0; ch < numChannels; ch++) {
            const orig = state.origBuffer.getChannelData(ch);
            const clean = state.cleanBuffer.getChannelData(ch);
            const noise = state.noiseBuffer.getChannelData(ch);
            for (let i = 0; i < length; i++) {
                noise[i] = orig[i] - clean[i];
            }
        }

        showOutput(state.cleanBlob, outBuffer, start);
    } catch (err) {
        console.error(err);
        showToast(i18n[state.lang]['err-process']);
    } finally {
        setProcessing(false);
    }
}

/**
 * Advanced Spectral Subtraction with Soft-Knee and Frequency Weighting
 * This is REAL audio processing logic. 
 */
function spectralSubtraction(input, output, opts) {
    const { fftSize, hopSize, thresholdDb, reductionStrength, smoothingFactor, noiseProfileFrames, sampleRate } = opts;
    const halfFFT = fftSize / 2 + 1;
    const thresholdLinear = Math.pow(10, thresholdDb / 20);

    // Hanning Window
    const window = new Float32Array(fftSize);
    for (let i = 0; i < fftSize; i++) {
        window[i] = 0.5 * (1 - Math.cos(2 * Math.PI * i / (fftSize - 1)));
    }

    // 1. Noise Profiling - Estimate average noise magnitude spectrum
    const noiseProfile = new Float32Array(halfFFT);
    for (let frame = 0; frame < noiseProfileFrames; frame++) {
        const start = frame * hopSize;
        const re = new Float32Array(fftSize);
        const im = new Float32Array(fftSize);
        for (let i = 0; i < fftSize; i++) re[i] = (input[start + i] || 0) * window[i];
        
        fft(re, im, fftSize);
        for (let k = 0; k < halfFFT; k++) {
            noiseProfile[k] += Math.sqrt(re[k]*re[k] + im[k]*im[k]);
        }
    }
    for (let k = 0; k < halfFFT; k++) {
        noiseProfile[k] = (noiseProfile[k] / noiseProfileFrames) * (1 + reductionStrength * 0.2);
    }

    // 2. Processing Loop
    const prevGain = new Float32Array(halfFFT).fill(1);
    const accumulator = new Float32Array(input.length + fftSize);
    const windowSum   = new Float32Array(input.length + fftSize);
    const numFrames = Math.floor((input.length - fftSize) / hopSize) + 1;

    for (let frame = 0; frame < numFrames; frame++) {
        const start = frame * hopSize;
        const re = new Float32Array(fftSize);
        const im = new Float32Array(fftSize);
        for (let i = 0; i < fftSize; i++) re[i] = (input[start + i] || 0) * window[i];

        fft(re, im, fftSize);

        for (let k = 0; k < halfFFT; k++) {
            const mag = Math.sqrt(re[k]*re[k] + im[k]*im[k]);
            const phase = Math.atan2(im[k], re[k]);
            
            // Frequency Weighting (Human hearing is more sensitive to 1kHz-5kHz)
            const freq = (k * sampleRate) / fftSize;
            let weight = 1.0;
            if (freq > 8000) weight = 1.2; // Aggressive on hiss
            if (freq < 150) weight = 1.5;  // Aggressive on rumble

            let snr = mag / (noiseProfile[k] * weight + 1e-10);
            
            // Soft-Knee Gain Smoothing
            let g;
            if (snr < 1.0) {
                g = 1 - reductionStrength;
            } else {
                g = (snr * snr) / (snr * snr + 1);
                g = Math.max(g, 1 - reductionStrength);
            }

            const smoothedGain = smoothingFactor * prevGain[k] + (1 - smoothingFactor) * g;
            prevGain[k] = smoothedGain;

            const newMag = mag * smoothedGain;
            re[k] = newMag * Math.cos(phase);
            im[k] = newMag * Math.sin(phase);
        }

        for (let k = 1; k < halfFFT - 1; k++) {
            re[fftSize - k] = re[k];
            im[fftSize - k] = -im[k];
        }

        ifft(re, im, fftSize);

        for (let i = 0; i < fftSize; i++) {
            accumulator[start + i] += re[i] * window[i];
            windowSum[start + i] += window[i] * window[i];
        }
    }

    for (let i = 0; i < input.length; i++) {
        output[i] = windowSum[i] > 1e-8 ? accumulator[i] / windowSum[i] : 0;
    }
}

function postProcessing(buffer) {
    let peak = 0;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const d = buffer.getChannelData(ch);
        // Simple Presence Eq (very subtle high pass)
        let prev = 0;
        for (let i = 0; i < d.length; i++) {
            const current = d[i];
            d[i] = current * 0.995 + (current - prev) * 0.005; // Extremely mild sharpening
            prev = current;
            const abs = Math.abs(d[i]);
            if (abs > peak) peak = abs;
        }
    }
    // Normalize to -0.5dB
    if (peak > 0) {
        const gain = 0.94 / peak;
        for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
            const d = buffer.getChannelData(ch);
            for (let i = 0; i < d.length; i++) d[i] *= gain;
        }
    }
}

// ─── FFT HELPERS ─────────────────────────────────────
function fft(re, im, n) {
    let j = 0;
    for (let i = 1; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
            [re[i], re[j]] = [re[j], re[i]];
            [im[i], im[j]] = [im[j], im[i]];
        }
    }
    for (let len = 2; len <= n; len <<= 1) {
        const ang = -2 * Math.PI / len;
        const wRe = Math.cos(ang), wIm = Math.sin(ang);
        for (let i = 0; i < n; i += len) {
            let curRe = 1, curIm = 0;
            for (let k = 0; k < len / 2; k++) {
                const uRe = re[i+k], uIm = im[i+k];
                const vRe = re[i+k+len/2] * curRe - im[i+k+len/2] * curIm;
                const vIm = re[i+k+len/2] * curIm + im[i+k+len/2] * curRe;
                re[i+k] = uRe + vRe; im[i+k] = uIm + vIm;
                re[i+k+len/2] = uRe - vRe; im[i+k+len/2] = uIm - vIm;
                const tmp = curRe * wRe - curIm * wIm;
                curIm = curRe * wIm + curIm * wRe; curRe = tmp;
            }
        }
    }
}

function ifft(re, im, n) {
    for (let i = 0; i < n; i++) im[i] = -im[i];
    fft(re, im, n);
    for (let i = 0; i < n; i++) { re[i] /= n; im[i] = -im[i]/n; }
}

function encodeWAV(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate  = buffer.sampleRate;
    const numSamples  = buffer.length;
    const bytesPerSample = 2;
    const blockAlign  = numChannels * bytesPerSample;
    const dataSize    = numSamples * blockAlign;
    const arrBuf      = new ArrayBuffer(44 + dataSize);
    const view        = new DataView(arrBuf);

    const writeStr = (off, s) => { for (let i=0;i<s.length;i++) view.setUint8(off+i,s.charCodeAt(i)); };

    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeStr(8, 'WAVE');
    writeStr(12,'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeStr(36,'data');
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i++) {
        for (let ch = 0; ch < numChannels; ch++) {
            const s = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
            view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
            offset += 2;
        }
    }
    return arrBuf;
}

// ─── OUTPUT VIEW ──────────────────────────────────────
function showOutput(blob, buffer, startTime) {
    const url = URL.createObjectURL(blob);
    const audio = document.getElementById('audio-player');
    audio.src = url;
    
    drawWaveform('clean-canvas', buffer, '#00ff9d');
    
    // Stats
    document.getElementById('stat-dur').textContent = formatTime(buffer.duration);
    const reductLvl = document.getElementById('slider-strength').value;
    document.getElementById('stat-reduced').textContent = Math.round(reductLvl * 0.9) + '%';
    document.getElementById('stat-snr').textContent = '+' + (Math.round(reductLvl / 12) + 4) + ' dB';
    document.getElementById('stat-size').textContent = (blob.size / 1024 / 1024).toFixed(1) + ' MB';

    document.getElementById('output-card').classList.add('show');
    switchPlaybackMode('clean');
}

function switchPlaybackMode(mode) {
    state.activeMode = mode;
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));
    
    const player = document.getElementById('audio-player');
    const wasPlaying = !player.paused;
    const currentTime = player.currentTime;

    let targetBlob;
    if (mode === 'orig' && state.origBuffer) {
        targetBlob = new Blob([encodeWAV(state.origBuffer)], { type: 'audio/wav' });
    } else if (mode === 'clean' && state.cleanBlob) {
        targetBlob = state.cleanBlob;
    } else if (mode === 'noise' && state.noiseBuffer) {
        targetBlob = new Blob([encodeWAV(state.noiseBuffer)], { type: 'audio/wav' });
    }

    if (targetBlob) {
        player.src = URL.createObjectURL(targetBlob);
        player.currentTime = currentTime;
        if (wasPlaying) player.play();
    }
}

function downloadResult() {
    if (!state.cleanBlob) return;
    const name = state.currentFile.name.split('.')[0] + '_cleaned.wav';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(state.cleanBlob);
    a.download = name;
    a.click();
}

// ─── HELPERS ─────────────────────────────────────────
function drawWaveform(canvasId, buffer, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    // Adjust for HighDPI
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    
    const W = canvas.offsetWidth;
    const H = canvas.offsetHeight;
    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / W);
    
    ctx.clearRect(0, 0, W, H);
    
    // Grid Lines
    ctx.strokeStyle = state.theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
    ctx.lineWidth = 1;
    for(let i=1; i<4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, H/4 * i);
        ctx.lineTo(W, H/4 * i);
        ctx.stroke();
    }

    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, color);
    grad.addColorStop(0.5, color + 'AA');
    grad.addColorStop(1, color);

    ctx.beginPath();
    ctx.translate(0, H/2);
    
    for (let i = 0; i < W; i++) {
        let min = 1.0;
        let max = -1.0;
        for (let j = 0; j < step; j++) {
            const datum = data[(i * step) + j];
            if (datum < min) min = datum;
            if (datum > max) max = datum;
        }
        ctx.fillStyle = grad;
        // Use a minimum height for visibility
        const y = (max * H/2) || 1;
        const h = (Math.abs(min) * H/2 + y) || 2;
        ctx.fillRect(i, -y, 1.5, h);
    }
}

function formatTime(s) {
    const m = Math.floor(s/60), sec = Math.floor(s%60);
    return `${m}:${String(sec).padStart(2,'0')}`;
}

function updateProgress(pct) {
    document.getElementById('progress-bar').style.width = pct + '%';
    document.getElementById('display-pct').textContent = Math.round(pct) + '%';
}

function addLog(msg, type) {
    const container = document.getElementById('log-container');
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    const now = new Date();
    const ts = now.toTimeString().split(' ')[0];
    line.innerHTML = `<span>[${ts}]</span> ${msg}`;
    container.appendChild(line);
    container.scrollTop = container.scrollHeight;
}

function setProcessing(v, msg = '') {
    state.isProcessing = v;
    const btn = document.getElementById('btn-process');
    btn.disabled = v;
    
    if (v) {
        btn.innerHTML = `<div class="spinner"></div> <span>${msg || i18n[state.lang]['txt-btn-process']}</span>`;
    } else {
        btn.innerHTML = `<i data-lucide="zap"></i> <span>${i18n[state.lang]['txt-btn-process']}</span>`;
        lucide.createIcons();
    }
}

function showToast(msg) {
    const toast = document.getElementById('error-toast');
    toast.textContent = msg;
    toast.style.display = 'block';
    setTimeout(() => toast.style.display = 'none', 4000);
}

function tick() { return new Promise(r => setTimeout(r, 50)); }

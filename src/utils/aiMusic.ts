export type SongType = 'electronic' | 'ambient' | 'upbeat' | 'chill';

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let isPlaying = false;
let currentType: SongType = 'electronic';
let timerID: number | null = null;

let nextNoteTime = 0;
let current16thNote = 0;
let tempo = 120;
let measureCount = 0;

function nextNote() {
  const secondsPerBeat = 60.0 / tempo;
  nextNoteTime += 0.25 * secondsPerBeat;
  current16thNote++;
  if (current16thNote === 16) {
    current16thNote = 0;
    measureCount++;
  }
}

function midiToFreq(m: number) {
  return Math.pow(2, (m - 69) / 12) * 440;
}

function playKick(time: number) {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(masterGain);

  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);

  gain.gain.setValueAtTime(1, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5);

  osc.start(time);
  osc.stop(time + 0.5);
}

function playSnare(time: number) {
  if (!audioCtx || !masterGain) return;
  const bufferSize = audioCtx.sampleRate * 0.2;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 1000;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(1, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

  noise.connect(noiseFilter);
  noiseFilter.connect(gain);
  gain.connect(masterGain);

  const osc = audioCtx.createOscillator();
  const oscGain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.connect(oscGain);
  oscGain.connect(masterGain);
  osc.frequency.setValueAtTime(250, time);
  oscGain.gain.setValueAtTime(0.5, time);
  oscGain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);

  noise.start(time);
  osc.start(time);
  osc.stop(time + 0.2);
}

function playHat(time: number, open = false) {
  if (!audioCtx || !masterGain) return;
  const bufferSize = audioCtx.sampleRate * (open ? 0.3 : 0.05);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 7000;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.3, time);
  gain.gain.exponentialRampToValueAtTime(0.01, time + (open ? 0.3 : 0.05));

  noise.connect(noiseFilter);
  noiseFilter.connect(gain);
  gain.connect(masterGain);

  noise.start(time);
}

function playSynth(freq: number, time: number, duration: number, type: OscillatorType, vol = 0.5, filterFreq = 2000) {
  if (!audioCtx || !masterGain) return;
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();
  
  osc.type = type;
  osc.frequency.value = freq;

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, time);
  filter.frequency.exponentialRampToValueAtTime(filterFreq / 4, time + duration);

  gain.gain.setValueAtTime(0, time);
  gain.gain.linearRampToValueAtTime(vol, time + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  osc.start(time);
  osc.stop(time + duration);
}

function scheduleNote(beatNumber: number, time: number) {
  if (!audioCtx || !masterGain) return;

  if (currentType === 'electronic') {
    // Four on the floor
    if (beatNumber % 4 === 0) playKick(time);
    // Off-beat hat
    if (beatNumber % 4 === 2) playHat(time, true);
    // Bassline
    const bassProgression = [36, 36, 39, 41];
    const currentBass = bassProgression[measureCount % 4];
    if (beatNumber % 2 === 0) {
      playSynth(midiToFreq(currentBass), time, 0.15, 'sawtooth', 0.6, 1000);
    } else {
      playSynth(midiToFreq(currentBass + 12), time, 0.15, 'sawtooth', 0.4, 2000);
    }
    // Arp
    const arpNotes = [60, 63, 67, 72, 67, 63];
    playSynth(midiToFreq(arpNotes[beatNumber % arpNotes.length]), time, 0.1, 'square', 0.15, 3000);

  } else if (currentType === 'ambient') {
    // Evolving pads
    if (beatNumber === 0) {
      const chords = [
        [60, 64, 67, 71], // CM7
        [57, 60, 64, 69], // Am6
        [53, 57, 60, 65], // FM7
        [55, 59, 62, 67]  // G7
      ];
      const chord = chords[measureCount % 4];
      chord.forEach(n => playSynth(midiToFreq(n), time, 4.0, 'sine', 0.2, 1000));
      // Random twinkle
      if (Math.random() > 0.5) {
        playSynth(midiToFreq(chord[Math.floor(Math.random() * chord.length)] + 12), time, 2.0, 'triangle', 0.1, 4000);
      }
    }

  } else if (currentType === 'upbeat') {
    // Fast pop beat
    if (beatNumber % 4 === 0) playKick(time);
    if (beatNumber % 8 === 4) playSnare(time);
    if (beatNumber % 2 === 0) playHat(time);
    
    // Bouncy bass
    const bass = [48, 48, 48, 48, 43, 43, 45, 45][measureCount % 8];
    if (beatNumber % 4 === 0 || beatNumber % 4 === 2) { 
       playSynth(midiToFreq(bass), time, 0.2, 'square', 0.4, 1500);
    }

    // Melody
    const melody = [72, 74, 76, 79, 76, 74, 72, 67];
    if (beatNumber % 2 === 0) {
       playSynth(midiToFreq(melody[(beatNumber/2) % melody.length]), time, 0.15, 'triangle', 0.3, 3000);
    }

  } else if (currentType === 'chill') {
    // Lo-fi beat
    if (beatNumber === 0 || beatNumber === 10) playKick(time);
    if (beatNumber === 4 || beatNumber === 12) playSnare(time);
    if (beatNumber % 2 === 0) playHat(time, beatNumber % 4 === 2);

    // Chords
    const chords = [
      [60, 63, 67, 70], // Cm7
      [58, 62, 65, 69], // BbM7
    ];
    if (beatNumber === 0) {
      const chord = chords[measureCount % 2];
      chord.forEach(n => playSynth(midiToFreq(n), time, 1.5, 'triangle', 0.2, 800));
    }
    
    // Sub bass
    if (beatNumber === 0) {
       const root = measureCount % 2 === 0 ? 36 : 34;
       playSynth(midiToFreq(root), time, 2.0, 'sine', 0.6, 200);
    }
  }
}

function scheduler() {
  if (!audioCtx || !isPlaying) return;
  while (nextNoteTime < audioCtx.currentTime + 0.1) {
    scheduleNote(current16thNote, nextNoteTime);
    nextNote();
  }
  timerID = window.setTimeout(scheduler, 25.0);
}

export const playAIMusic = (type: SongType, volume: number) => {
  stopAIMusic();
  currentType = type;

  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  masterGain = audioCtx.createGain();
  masterGain.gain.value = volume * 0.5;
  masterGain.connect(audioCtx.destination);

  if (type === 'electronic') tempo = 128;
  else if (type === 'ambient') tempo = 80;
  else if (type === 'upbeat') tempo = 150;
  else if (type === 'chill') tempo = 90;

  isPlaying = true;
  current16thNote = 0;
  measureCount = 0;
  nextNoteTime = audioCtx.currentTime + 0.1;
  scheduler();
};

export const setAIMusicVolume = (volume: number) => {
  if (masterGain) {
    masterGain.gain.value = volume * 0.5;
  }
};

export const stopAIMusic = () => {
  isPlaying = false;
  if (timerID !== null) {
    window.clearTimeout(timerID);
    timerID = null;
  }
  if (masterGain) {
    masterGain.disconnect();
    masterGain = null;
  }
};

export const playSFX = (type: 'catch' | 'miss', volume: number) => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const gain = audioCtx.createGain();
  gain.gain.value = volume;
  gain.connect(audioCtx.destination);

  const osc = audioCtx.createOscillator();
  osc.connect(gain);

  const now = audioCtx.currentTime;

  if (type === 'catch') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.1);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'miss') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.3);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  }
};

// Lullock — sound, made only from soft tones: a low two-note pad that hums
// underneath the puzzle, and a single gentle chime when a mote settles.
// The pad's volume falls as the room darkens, so the session quiets with the light.
// Everything is synthesized with WebAudio in code; there are no audio files.

import { VOLUME_END, VOLUME_START } from './config.js';

/** Build the sound world. Nothing plays until the player first interacts. */
export function createAudio() {
  return {
    context: null,
    padGain: null,
    started: false,
  };
}

/** Start the pad after a first gesture (browsers require one before sound). */
export function ensureAudio(audio) {
  if (audio.started) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const context = new AudioContext();
    const padGain = context.createGain();
    padGain.gain.value = 0;
    padGain.connect(context.destination);

    // Two slow sine voices, a fifth apart, breathing very slightly.
    const voices = [110, 164.81];
    for (const frequency of voices) {
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      const voiceGain = context.createGain();
      voiceGain.gain.value = 0.5;
      const shimmer = context.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.value = 0.07;
      const shimmerGain = context.createGain();
      shimmerGain.gain.value = 0.12;
      shimmer.connect(shimmerGain);
      shimmerGain.connect(voiceGain.gain);
      voice.connect(voiceGain);
      voiceGain.connect(padGain);
      voice.start();
      shimmer.start();
    }
    audio.context = context;
    audio.padGain = padGain;
    audio.started = true;
    padGain.gain.linearRampToValueAtTime(VOLUME_START * 0.5, context.currentTime + 2);
  } catch (error) {
    // Silence is fine: the game is complete without sound.
    audio.started = false;
    void error;
  }
}

/**
 * Quiet the pad as the session dims: `progress` is 0 at the start, 1 at the
 * breathing cue. The change is ramped, never a sudden drop in volume.
 */
export function setQuiet(audio, progress) {
  if (!audio.started || !audio.context || !audio.padGain) return;
  const level = VOLUME_START + (VOLUME_END - VOLUME_START) * progress;
  try {
    audio.padGain.gain.linearRampToValueAtTime(level * 0.5, audio.context.currentTime + 1.5);
  } catch (error) {
    void error;
  }
}

/** One soft chime when a mote settles: a high sine that fades in three seconds. */
export function playSettleChime(audio) {
  if (!audio.started || !audio.context) return;
  try {
    const context = audio.context;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = 523.25;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.16, context.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 3);
    voice.connect(gain);
    gain.connect(context.destination);
    voice.start();
    voice.stop(context.currentTime + 3.1);
  } catch (error) {
    void error;
  }
}

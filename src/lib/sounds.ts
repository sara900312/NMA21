/**
 * Audio context for generating sounds
 */
let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
}

/**
 * Generate and play a classical piano-like sound
 * Creates a beautiful classical musical note with piano-like attack and decay
 */
export function playClickSound(): void {
  try {
    const context = getAudioContext();

    // Resume audio context if suspended (required by some browsers)
    if (context.state === 'suspended') {
      context.resume();
    }

    const now = context.currentTime;
    const attackTime = 0.03; // Quick attack like piano
    const decayTime = 0.35; // Longer decay for musical note
    const totalDuration = attackTime + decayTime;

    // Main classical note - E5 (a beautiful classical pitch)
    const oscillator1 = context.createOscillator();
    const gainNode1 = context.createGain();
    const filter1 = context.createBiquadFilter();

    oscillator1.connect(filter1);
    filter1.connect(gainNode1);
    gainNode1.connect(context.destination);

    oscillator1.frequency.setValueAtTime(659.25, now); // E5 note
    oscillator1.type = 'sine';

    // Add gentle low-pass filter for warm tone
    filter1.type = 'lowpass';
    filter1.frequency.setValueAtTime(3000, now);
    filter1.frequency.exponentialRampToValueAtTime(2000, now + totalDuration);

    // Piano-like envelope: quick attack, smooth decay
    gainNode1.gain.setValueAtTime(0, now);
    gainNode1.gain.linearRampToValueAtTime(0.25, now + attackTime);
    gainNode1.gain.exponentialRampToValueAtTime(0.01, now + totalDuration);

    oscillator1.start(now);
    oscillator1.stop(now + totalDuration);

    // Harmonic - G4 for richness and warmth
    const oscillator2 = context.createOscillator();
    const gainNode2 = context.createGain();
    const filter2 = context.createBiquadFilter();

    oscillator2.connect(filter2);
    filter2.connect(gainNode2);
    gainNode2.connect(context.destination);

    oscillator2.frequency.setValueAtTime(392, now); // G4 note
    oscillator2.type = 'sine';

    filter2.type = 'lowpass';
    filter2.frequency.setValueAtTime(2500, now);
    filter2.frequency.exponentialRampToValueAtTime(1500, now + totalDuration);

    gainNode2.gain.setValueAtTime(0, now);
    gainNode2.gain.linearRampToValueAtTime(0.15, now + attackTime);
    gainNode2.gain.exponentialRampToValueAtTime(0.01, now + totalDuration);

    oscillator2.start(now);
    oscillator2.stop(now + totalDuration);

    // Bass note - C4 for classical depth
    const oscillator3 = context.createOscillator();
    const gainNode3 = context.createGain();
    const filter3 = context.createBiquadFilter();

    oscillator3.connect(filter3);
    filter3.connect(gainNode3);
    gainNode3.connect(context.destination);

    oscillator3.frequency.setValueAtTime(261.63, now); // C4 note
    oscillator3.type = 'sine';

    filter3.type = 'lowpass';
    filter3.frequency.setValueAtTime(1800, now);
    filter3.frequency.exponentialRampToValueAtTime(1000, now + totalDuration);

    gainNode3.gain.setValueAtTime(0, now);
    gainNode3.gain.linearRampToValueAtTime(0.12, now + attackTime);
    gainNode3.gain.exponentialRampToValueAtTime(0.01, now + totalDuration);

    oscillator3.start(now);
    oscillator3.stop(now + totalDuration);

    // High harmonic sparkle - B5 for brilliance
    const oscillator4 = context.createOscillator();
    const gainNode4 = context.createGain();

    oscillator4.connect(gainNode4);
    gainNode4.connect(context.destination);

    oscillator4.frequency.setValueAtTime(987.77, now); // B5 note
    oscillator4.type = 'sine';

    gainNode4.gain.setValueAtTime(0, now);
    gainNode4.gain.linearRampToValueAtTime(0.1, now + attackTime * 0.5);
    gainNode4.gain.exponentialRampToValueAtTime(0.01, now + totalDuration * 0.7);

    oscillator4.start(now);
    oscillator4.stop(now + totalDuration * 0.7);
  } catch (error) {
    console.warn('Failed to play click sound:', error);
  }
}

/**
 * Generate and play a smooth success sound
 * Creates a pleasant uplifting melody
 */
export function playSuccessSound(): void {
  try {
    const context = getAudioContext();

    if (context.state === 'suspended') {
      context.resume();
    }

    const now = context.currentTime;
    const noteDuration = 0.15;
    const gap = 0.05;

    // First note - G5
    const osc1 = context.createOscillator();
    const gain1 = context.createGain();
    osc1.connect(gain1);
    gain1.connect(context.destination);

    osc1.frequency.setValueAtTime(783.99, now);
    osc1.frequency.exponentialRampToValueAtTime(659.25, now + noteDuration);
    osc1.type = 'sine';

    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.2, now + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + noteDuration);

    osc1.start(now);
    osc1.stop(now + noteDuration);

    // Second note - B5 (higher, more uplifting)
    const osc2 = context.createOscillator();
    const gain2 = context.createGain();
    osc2.connect(gain2);
    gain2.connect(context.destination);

    const secondNoteStart = now + noteDuration + gap;
    osc2.frequency.setValueAtTime(987.77, secondNoteStart);
    osc2.frequency.exponentialRampToValueAtTime(1174.66, secondNoteStart + noteDuration);
    osc2.type = 'sine';

    gain2.gain.setValueAtTime(0, secondNoteStart);
    gain2.gain.linearRampToValueAtTime(0.2, secondNoteStart + 0.02);
    gain2.gain.exponentialRampToValueAtTime(0.01, secondNoteStart + noteDuration);

    osc2.start(secondNoteStart);
    osc2.stop(secondNoteStart + noteDuration);

    // Harmonic base notes for richness
    const osc3 = context.createOscillator();
    const gain3 = context.createGain();
    osc3.connect(gain3);
    gain3.connect(context.destination);

    osc3.frequency.setValueAtTime(392, now);
    osc3.frequency.exponentialRampToValueAtTime(329.63, secondNoteStart + noteDuration);
    osc3.type = 'sine';

    gain3.gain.setValueAtTime(0, now);
    gain3.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain3.gain.exponentialRampToValueAtTime(0.01, secondNoteStart + noteDuration);

    osc3.start(now);
    osc3.stop(secondNoteStart + noteDuration);
  } catch (error) {
    console.warn('Failed to play success sound:', error);
  }
}

/**
 * Generate and play a smooth notification sound
 * Creates a pleasant notification chime
 */
export function playNotificationSound(): void {
  try {
    const context = getAudioContext();

    if (context.state === 'suspended') {
      context.resume();
    }

    const now = context.currentTime;
    const duration = 0.18;
    const delayTime = 0.03;

    // Main melody tone - E5 descending to C5
    const oscillator1 = context.createOscillator();
    const gainNode1 = context.createGain();

    oscillator1.connect(gainNode1);
    gainNode1.connect(context.destination);

    oscillator1.frequency.setValueAtTime(659.25, now); // E5
    oscillator1.frequency.exponentialRampToValueAtTime(523.25, now + duration); // C5
    oscillator1.type = 'sine';

    gainNode1.gain.setValueAtTime(0, now);
    gainNode1.gain.linearRampToValueAtTime(0.2, now + 0.02);
    gainNode1.gain.exponentialRampToValueAtTime(0.01, now + duration);

    oscillator1.start(now);
    oscillator1.stop(now + duration);

    // Harmonic lower tone for warmth
    const oscillator2 = context.createOscillator();
    const gainNode2 = context.createGain();

    oscillator2.connect(gainNode2);
    gainNode2.connect(context.destination);

    oscillator2.frequency.setValueAtTime(329.63, now + delayTime); // E4
    oscillator2.frequency.exponentialRampToValueAtTime(261.63, now + duration + delayTime); // C4
    oscillator2.type = 'sine';

    gainNode2.gain.setValueAtTime(0, now + delayTime);
    gainNode2.gain.linearRampToValueAtTime(0.14, now + delayTime + 0.02);
    gainNode2.gain.exponentialRampToValueAtTime(0.01, now + duration + delayTime);

    oscillator2.start(now + delayTime);
    oscillator2.stop(now + duration + delayTime);

    // High harmonic sparkle
    const oscillator3 = context.createOscillator();
    const gainNode3 = context.createGain();

    oscillator3.connect(gainNode3);
    gainNode3.connect(context.destination);

    oscillator3.frequency.setValueAtTime(1318.51, now); // E6
    oscillator3.frequency.exponentialRampToValueAtTime(1046.5, now + duration - 0.02); // C6
    oscillator3.type = 'sine';

    gainNode3.gain.setValueAtTime(0, now);
    gainNode3.gain.linearRampToValueAtTime(0.1, now + 0.01);
    gainNode3.gain.exponentialRampToValueAtTime(0.01, now + duration - 0.02);

    oscillator3.start(now);
    oscillator3.stop(now + duration - 0.02);
  } catch (error) {
    console.warn('Failed to play notification sound:', error);
  }
}

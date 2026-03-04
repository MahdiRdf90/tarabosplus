import { useCallback, useEffect, useState } from 'react';

// Sound frequencies for different actions
const SOUNDS = {
  click: { frequency: 800, duration: 50, type: 'sine' as OscillatorType },
  success: { frequency: 1000, duration: 100, type: 'sine' as OscillatorType },
  navigate: { frequency: 600, duration: 40, type: 'triangle' as OscillatorType },
  submit: { frequency: 900, duration: 80, type: 'sine' as OscillatorType },
};

type SoundType = keyof typeof SOUNDS;

export function useSoundEffects() {
  const [enabled, setEnabled] = useState(() => {
    const saved = localStorage.getItem('soundEffects');
    return saved !== 'false'; // Default to true
  });

  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  useEffect(() => {
    // Initialize AudioContext on first user interaction
    const initAudio = () => {
      if (!audioContext) {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        setAudioContext(ctx);
      }
      document.removeEventListener('click', initAudio);
    };
    document.addEventListener('click', initAudio);
    return () => document.removeEventListener('click', initAudio);
  }, [audioContext]);

  const playSound = useCallback((type: SoundType) => {
    if (!enabled || !audioContext) return;

    try {
      const { frequency, duration, type: oscType } = SOUNDS[type];
      
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.type = oscType;
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      
      // Soft volume
      gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration / 1000);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (e) {
      // Silently fail if audio is not supported
    }
  }, [enabled, audioContext]);

  const toggleSound = useCallback(() => {
    setEnabled(prev => {
      const newValue = !prev;
      localStorage.setItem('soundEffects', String(newValue));
      return newValue;
    });
  }, []);

  return {
    enabled,
    toggleSound,
    playClick: useCallback(() => playSound('click'), [playSound]),
    playSuccess: useCallback(() => playSound('success'), [playSound]),
    playNavigate: useCallback(() => playSound('navigate'), [playSound]),
    playSubmit: useCallback(() => playSound('submit'), [playSound]),
  };
}

export default useSoundEffects;

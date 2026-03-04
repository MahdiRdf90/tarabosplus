import { createContext, useContext, useCallback, useEffect, useState, ReactNode } from 'react';

const SOUNDS = {
  click: { frequency: 800, duration: 50, type: 'sine' as OscillatorType },
  success: { frequency: 1000, duration: 100, type: 'sine' as OscillatorType },
  navigate: { frequency: 600, duration: 40, type: 'triangle' as OscillatorType },
  submit: { frequency: 900, duration: 80, type: 'sine' as OscillatorType },
  error: { frequency: 300, duration: 150, type: 'sawtooth' as OscillatorType },
  notification: { frequency: 700, duration: 120, type: 'sine' as OscillatorType },
};

type SoundType = keyof typeof SOUNDS;

interface SoundContextType {
  enabled: boolean;
  toggleSound: () => void;
  playClick: () => void;
  playSuccess: () => void;
  playNavigate: () => void;
  playSubmit: () => void;
  playError: () => void;
  playNotification: () => void;
}

const SoundContext = createContext<SoundContextType | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => {
    const saved = localStorage.getItem('soundEffects');
    return saved !== 'false';
  });

  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  useEffect(() => {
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
      
      gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration / 1000);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (e) {
      // Silently fail
    }
  }, [enabled, audioContext]);

  const toggleSound = useCallback(() => {
    setEnabled(prev => {
      const newValue = !prev;
      localStorage.setItem('soundEffects', String(newValue));
      return newValue;
    });
  }, []);

  const value: SoundContextType = {
    enabled,
    toggleSound,
    playClick: useCallback(() => playSound('click'), [playSound]),
    playSuccess: useCallback(() => playSound('success'), [playSound]),
    playNavigate: useCallback(() => playSound('navigate'), [playSound]),
    playSubmit: useCallback(() => playSound('submit'), [playSound]),
    playError: useCallback(() => playSound('error'), [playSound]),
    playNotification: useCallback(() => playSound('notification'), [playSound]),
  };

  return (
    <SoundContext.Provider value={value}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
}

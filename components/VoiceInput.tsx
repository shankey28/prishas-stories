import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';

interface Props {
  onSpeechResult: (text: string) => void;
  disabled: boolean;
}

const VoiceInput: React.FC<Props> = ({ onSpeechResult, disabled }) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).webkitSpeechRecognition) {
      const r = new (window as any).webkitSpeechRecognition();
      r.continuous = false;
      r.interimResults = false;
      r.lang = 'en-US';
      
      r.onstart = () => setIsListening(true);
      r.onend = () => setIsListening(false);
      r.onerror = (e: any) => {
        console.error("Speech error", e);
        setIsListening(false);
        setError("Couldn't hear you properly. Try again!");
        setTimeout(() => setError(null), 3000);
      };
      r.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        onSpeechResult(text);
      };
      
      setRecognition(r);
    }
  }, [onSpeechResult]);

  const toggleListen = () => {
    if (disabled) return;
    if (!recognition) {
        setError("Voice not supported on this browser.");
        setTimeout(() => setError(null), 3000);
        return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      setError(null);
      try {
        recognition.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center mb-8 relative">
      <button
        onClick={toggleListen}
        disabled={disabled}
        className={`
          relative z-10 w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center
          transition-all duration-300 shadow-xl
          ${isListening 
            ? 'bg-red-500 shadow-red-300 scale-110' 
            : 'bg-gradient-to-br from-brand-pink to-brand-purple hover:scale-105 active:scale-95'
          }
          ${disabled ? 'opacity-50 grayscale cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        {isListening ? (
          <Mic size={48} className="text-white animate-pulse" />
        ) : (
          <Mic size={48} className="text-white" />
        )}
      </button>

      {/* Ripple effect when listening */}
      {isListening && (
        <>
          <div className="absolute inset-0 rounded-full bg-red-400 opacity-20 animate-ping"></div>
          <div className="absolute -inset-4 rounded-full bg-red-400 opacity-10 animate-pulse"></div>
        </>
      )}

      <div className="mt-4 h-8 text-center">
        {error ? (
          <span className="text-red-500 font-bold bg-white px-3 py-1 rounded-full shadow-sm text-sm">{error}</span>
        ) : isListening ? (
          <span className="text-brand-purple font-bold text-lg animate-pulse">Listening... Say "Space" or "Animals"</span>
        ) : (
          <span className="text-gray-400 font-semibold text-sm">Tap and say "Tell me a story about..."</span>
        )}
      </div>
    </div>
  );
};

export default VoiceInput;
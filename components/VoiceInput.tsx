
import React, { useState, useEffect, useCallback } from 'react';
import { Language } from '../types';

interface Props {
  onTranscript: (text: string) => void;
  language: Language;
}

const VoiceInput: React.FC<Props> = ({ onTranscript, language }) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      
      let langCode = 'en-US';
      if (language === Language.HINDI) langCode = 'hi-IN';
      if (language === Language.KANNADA) langCode = 'kn-IN';
      
      rec.lang = langCode;

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        onTranscript(transcript);
        setIsListening(false);
      };

      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);

      setRecognition(rec);
    }
  }, [language, onTranscript]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      recognition?.stop();
    } else {
      try {
        recognition?.start();
        setIsListening(true);
      } catch (e) {
        console.error("Mic start error", e);
      }
    }
  }, [isListening, recognition]);

  return (
    <button
      onClick={toggleListening}
      className={`p-3 rounded-full transition-all shadow-sm ${
        isListening ? 'bg-red-500 animate-pulse scale-110' : 'bg-slate-100 hover:bg-slate-200'
      }`}
      title="Speak to describe"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className={`w-6 h-6 ${isListening ? 'text-white' : 'text-slate-600'}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
        />
      </svg>
    </button>
  );
};

export default VoiceInput;

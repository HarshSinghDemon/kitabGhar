import { Mic, MicOff } from 'lucide-react';
import { useState } from 'react';

export function VoiceSearchButton({ onTranscript }) {
  const SpeechRecognition =
    typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  const supported = Boolean(SpeechRecognition);
  const [listening, setListening] = useState(false);

  const handleToggle = () => {
    if (!supported) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript && onTranscript) {
        onTranscript(transcript);
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={!supported}
      title={supported ? 'Voice search' : 'Voice search unavailable in this browser'}
      aria-label={supported ? 'Start voice search' : 'Voice search unavailable'}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
        !supported
          ? 'cursor-not-allowed border-paper-border bg-paper-subtle text-ink-muted opacity-55'
          : listening
            ? 'border-accent bg-accent text-white animate-pulse'
            : 'border-paper-border bg-surface text-ink-muted hover:border-accent hover:text-accent'
      }`}
    >
      {supported ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
    </button>
  );
}

export default VoiceSearchButton;

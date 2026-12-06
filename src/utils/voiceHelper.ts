export function cleanSpokenDrugQuery(raw: string): string {
  return raw
    .replace(/\b(buscar|pesquisar|procurar|simular|abrir|fármaco|farmaco|medicamento|droga|remédio|remedio)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export interface SpeechRecognitionEventLike {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

export function isWebSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function startPortugueseVoiceRecognition(
  onTranscript: (cleaned: string, raw: string) => void,
  onError: (message: string) => void,
  onEnd?: () => void
): () => void {
  if (typeof window === 'undefined') {
    onError('Reconhecimento de voz disponível apenas no navegador.');
    return () => {};
  }

  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;

  if (!Ctor) {
    onError('Reconhecimento de voz (Web Speech API) não suportado neste navegador.');
    return () => {};
  }

  try {
    const recognition = new Ctor();
    recognition.lang = 'pt-BR';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const spoken = event?.results?.[0]?.[0]?.transcript?.trim() ?? '';
      const cleaned = cleanSpokenDrugQuery(spoken) || spoken;
      if (cleaned) {
        onTranscript(cleaned, spoken);
      } else {
        onError('Não foi possível compreender o comando de voz.');
      }
    };

    recognition.onerror = (event) => {
      const code = event?.error || '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        onError('Permissão do microfone negada no navegador.');
      } else if (code === 'no-speech') {
        onError('Nenhuma fala detectada. Tente novamente.');
      } else if (code !== 'aborted') {
        onError('Erro no reconhecimento de voz. Tente digitar ou falar novamente.');
      }
    };

    recognition.onend = () => {
      onEnd?.();
    };

    recognition.start();
    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
    };
  } catch {
    onError('Não foi possível iniciar o microfone neste navegador.');
    return () => {};
  }
}

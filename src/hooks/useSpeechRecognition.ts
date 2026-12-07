import { useEffect, useRef, useState, useCallback } from 'react';
import { useClassroomStore } from '../store/useClassroomStore';
import { AISuggestion } from '../types';
import { encodeWAV, arrayBufferToBase64 } from '../utils/wavEncoder';

export function useSpeechRecognition() {
  const {
    isListening,
    isAiPaused,
    currentLecture,
    currentSubject,
    currentTopic,
    blocks,
    setListening,
    setMicVolume,
    setInterimTranscript,
    addTranscriptSegment,
    setAiStatus,
    addActivityLog,
    applyPresentationAction,
  } = useClassroomStore();

  const [availableMicrophones, setAvailableMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState<string>('default');
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);

  // Persistent Web Audio nodes to prevent Chrome garbage collection
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorNodeRef = useRef<ScriptProcessorNode | null>(null);
  const analyserNodeRef = useRef<AnalyserNode | null>(null);
  const zeroGainNodeRef = useRef<GainNode | null>(null);

  // Audio buffering and voice activity state
  const audioBufferRef = useRef<number[]>([]);
  const isSpeakingRef = useRef<boolean>(false);
  const speechStartTimeRef = useRef<number>(0);
  const lastSpeechTimeRef = useRef<number>(0);
  const noiseFloorRef = useRef<number>(0.002);
  const isTranscribingRef = useRef<boolean>(false);
  const lastVolumeUpdateRef = useRef<number>(0);

  // Web Speech API fallback
  const recognitionRef = useRef<any>(null);
  const webSpeechActiveRef = useRef<boolean>(false);

  // Debounced speech analyzer
  const accumulatedSpeechRef = useRef<string>('');
  const debounceTimerRef = useRef<any>(null);
  const isAnalyzingRef = useRef<boolean>(false);

  // Enumerate input audio devices
  useEffect(() => {
    const getDevices = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const audioInputs = devices.filter((d) => d.kind === 'audioinput');
        setAvailableMicrophones(audioInputs);
      } catch (err) {
        console.warn('Could not enumerate audio devices:', err);
      }
    };
    getDevices();
  }, []);

  // Dispatch spoken text to Gemini teaching orchestrator
  const analyzeLectureSpeech = useCallback(
    async (spokenText: string) => {
      if (!spokenText || spokenText.trim().length < 3 || isAiPaused) return;

      const state = useClassroomStore.getState();
      const mode = state.currentLecture.presentationMode;

      // In Command Mode, ignore speech if it's not a direct imperative command
      if (mode === 'COMMAND') {
        const lower = spokenText.toLowerCase();
        const isCommand =
          lower.includes('show') ||
          lower.includes('display') ||
          lower.includes('compare') ||
          lower.includes('explain') ||
          lower.includes('go back') ||
          lower.includes('undo') ||
          lower.includes('clear') ||
          lower.includes('freeze') ||
          lower.includes('resume') ||
          lower.includes('search');

        if (!isCommand) {
          addActivityLog(`[Command Mode] Recognized explanation: "${spokenText.slice(0, 30)}..."`, 'info');
          return;
        }
      }

      try {
        isAnalyzingRef.current = true;
        setAiStatus('analyzing', `AI analyzing: "${spokenText.slice(0, 45)}..."`);

        const response = await fetch('/api/gemini/analyze-speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: spokenText,
            currentTopic: state.currentTopic,
            lectureContext: `${state.currentSubject.name}: ${state.currentLecture.title}`,
            mode,
            currentBlocks: state.blocks,
          }),
        });

        const data = await response.json();

        if (data.intent === 'NO_ACTION') {
          setAiStatus('idle', 'Context noted (no blackboard alteration required)');
          return;
        }

        // Voice command execution for board controls
        if (data.intent === 'PREVIOUS_CONTENT' || data.operation === 'RESTORE') {
          state.undoLastPresentationChange();
          setAiStatus('idle', 'Restored previous presentation state.');
          return;
        }

        if (data.intent === 'CLEAR_BLACKBOARD' || data.operation === 'CLEAR') {
          state.clearBlackboard();
          setAiStatus('idle', 'Blackboard cleared on voice command.');
          return;
        }

        if (data.intent === 'FREEZE_PRESENTATION') {
          state.setPresentationFrozen(true);
          setAiStatus('frozen', 'Presentation display frozen.');
          return;
        }

        if (data.intent === 'RESUME_PRESENTATION') {
          state.setPresentationFrozen(false);
          setAiStatus('idle', 'Presentation display resumed.');
          return;
        }

        // Handle Automatic vs Assisted Mode
        if (mode === 'AUTOMATIC') {
          applyPresentationAction({
            topic: data.topic || state.currentTopic,
            intent: data.intent,
            operation: data.operation || 'REPLACE',
            blocks: data.blocks || [],
            explanation: data.explanation,
          });
          setAiStatus('idle', `Presented: ${data.topic || 'New Material'}`);
        } else {
          // ASSISTED MODE: Queue for teacher approval in the right panel
          const suggestion: AISuggestion = {
            id: `sug-${Date.now()}`,
            topic: data.topic || state.currentTopic,
            intent: data.intent,
            confidence: data.confidence || 0.95,
            operation: data.operation || 'APPEND',
            explanation: data.explanation || `Visual materials ready for ${data.topic}`,
            suggestedNextTopics: data.suggestedNextTopics,
            blocks: data.blocks || [],
            createdAt: new Date().toLocaleTimeString(),
            status: 'pending',
          };

          useClassroomStore.setState((prev) => ({
            aiSuggestions: [suggestion, ...prev.aiSuggestions.slice(0, 5)],
          }));

          addActivityLog(
            `AI Suggestion prepared: "${suggestion.topic}" (${data.intent}). Awaiting teacher review.`,
            'gemini'
          );
          setAiStatus('idle', 'New suggestion ready in AI Assistant panel.');
        }
      } catch (err: any) {
        console.warn('Speech analysis note:', err);
        setAiStatus('idle', 'Ready.');
      } finally {
        isAnalyzingRef.current = false;
      }
    },
    [isAiPaused, applyPresentationAction, setAiStatus, addActivityLog]
  );

  // Buffer speech and debounce to avoid firing on every syllable
  const handleFinalizedSpeech = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean) return;

      // Prevent duplicate immediate phrases
      if (clean.toLowerCase() === accumulatedSpeechRef.current.toLowerCase()) {
        return;
      }

      addTranscriptSegment({
        lectureId: currentLecture.id,
        text: clean,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        isFinal: true,
        speaker: 'Teacher',
      });

      setInterimTranscript('');
      accumulatedSpeechRef.current = `${accumulatedSpeechRef.current} ${clean}`.trim();

      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        const sentenceToAnalyze = accumulatedSpeechRef.current;
        accumulatedSpeechRef.current = '';
        analyzeLectureSpeech(sentenceToAnalyze);
      }, 1000);
    },
    [currentLecture.id, addTranscriptSegment, analyzeLectureSpeech, setInterimTranscript]
  );

  // Send collected audio PCM samples to server-side Gemini transcriber
  const transcribeAudioBuffer = useCallback(
    async (samples: Float32Array, sampleRate: number) => {
      if (isTranscribingRef.current || samples.length < sampleRate * 0.5) return;

      try {
        isTranscribingRef.current = true;
        setAiStatus('analyzing', 'Transcribing spoken words...');

        const wavBuffer = encodeWAV(samples, sampleRate);
        const base64Audio = arrayBufferToBase64(wavBuffer);

        const res = await fetch('/api/gemini/transcribe-audio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioData: base64Audio,
            mimeType: 'audio/wav',
          }),
        });

        const data = await res.json();
        if (data.text && data.text.trim()) {
          handleFinalizedSpeech(data.text.trim());
        } else {
          setInterimTranscript('');
          if (useClassroomStore.getState().isListening) {
            setAiStatus('listening', 'Microphone active. Listening to lecture...');
          }
        }
      } catch (err) {
        console.warn('Audio transcription error:', err);
        setInterimTranscript('');
      } finally {
        isTranscribingRef.current = false;
      }
    },
    [handleFinalizedSpeech, setAiStatus, setInterimTranscript]
  );

  // Initialize Web Speech API instance if available (Chrome desktop direct)
  useEffect(() => {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionClass) return;

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptPart = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            handleFinalizedSpeech(transcriptPart);
            // Clear audio buffer since Web Speech already transcribed it
            audioBufferRef.current = [];
          } else {
            interim += transcriptPart;
          }
        }
        if (interim) {
          setInterimTranscript(interim);
        }
      };

      recognition.onerror = (event: any) => {
        // Silently mark inactive if network restrictions block google speech service
        if (event.error === 'network') {
          webSpeechActiveRef.current = false;
        }
      };

      recognition.onend = () => {
        if (useClassroomStore.getState().isListening && webSpeechActiveRef.current) {
          try {
            recognition.start();
          } catch (e) {}
        }
      };

      recognitionRef.current = recognition;
    } catch (e) {}

    return () => {
      try {
        recognitionRef.current?.stop();
      } catch (e) {}
    };
  }, [handleFinalizedSpeech, setInterimTranscript]);

  // Start continuous audio processing pipeline
  const startAudioCapture = useCallback(
    (stream: MediaStream, ctx: AudioContext) => {
      try {
        const targetSampleRate = 16000;
        const source = ctx.createMediaStreamSource(stream);
        mediaStreamSourceRef.current = source;

        // Analyser for real-time visualizer
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyserNodeRef.current = analyser;

        // ScriptProcessor captures audio frames
        const processor = ctx.createScriptProcessor(4096, 1, 1);
        processorNodeRef.current = processor;

        // Gain node to prevent speaker feedback loop
        const zeroGain = ctx.createGain();
        zeroGain.gain.value = 0;
        zeroGainNodeRef.current = zeroGain;

        source.connect(analyser);
        analyser.connect(processor);
        processor.connect(zeroGain);
        zeroGain.connect(ctx.destination);

        processor.onaudioprocess = (e) => {
          if (!useClassroomStore.getState().isListening) return;

          const input = e.inputBuffer.getChannelData(0);

          // Calculate Root Mean Square (RMS) volume
          let sum = 0;
          for (let i = 0; i < input.length; i++) {
            sum += input[i] * input[i];
          }
          const rms = Math.sqrt(sum / input.length);

          // Dynamic volume indicator (0 - 100%) throttled to 80ms
          const now = Date.now();
          if (now - lastVolumeUpdateRef.current > 80) {
            const volPercent = Math.min(100, Math.round(rms * 450));
            setMicVolume(volPercent);
            lastVolumeUpdateRef.current = now;
          }

          // Adaptive background noise floor tracker
          noiseFloorRef.current = Math.min(0.015, noiseFloorRef.current * 0.99 + rms * 0.01);
          const speechThreshold = Math.max(0.0012, noiseFloorRef.current * 1.6);

          // Downsample input from ctx.sampleRate (e.g. 48kHz or 44.1kHz) to 16kHz
          const ratio = ctx.sampleRate / targetSampleRate;
          for (let i = 0; i < input.length; i += Math.round(ratio)) {
            audioBufferRef.current.push(input[i]);
          }

          const hasVoiceActivity = rms > speechThreshold;

          if (hasVoiceActivity) {
            if (!isSpeakingRef.current) {
              isSpeakingRef.current = true;
              speechStartTimeRef.current = now;
              setInterimTranscript('🎙️ Capturing teacher speech...');
            }
            lastSpeechTimeRef.current = now;
          }

          // Trigger conditions to finalize and transcribe audio:
          // 1. Pause detected (750ms of silence after speech)
          // 2. Max speech duration reached (continuous talking for 3.6 seconds)
          if (isSpeakingRef.current) {
            const silenceDuration = now - lastSpeechTimeRef.current;
            const continuousSpeechDuration = now - speechStartTimeRef.current;

            const shouldTranscribe =
              silenceDuration > 750 ||
              continuousSpeechDuration > 3600;

            if (shouldTranscribe && !isTranscribingRef.current) {
              const samples = new Float32Array(audioBufferRef.current);
              audioBufferRef.current = [];
              isSpeakingRef.current = false;
              speechStartTimeRef.current = 0;

              if (samples.length >= targetSampleRate * 0.5) {
                transcribeAudioBuffer(samples, targetSampleRate);
              } else {
                setInterimTranscript('');
              }
            }
          }

          // Retain small rolling pre-roll buffer during silence
          if (!isSpeakingRef.current && audioBufferRef.current.length > targetSampleRate * 1.5) {
            audioBufferRef.current = audioBufferRef.current.slice(-Math.round(targetSampleRate * 0.5));
          }
        };
      } catch (err) {
        console.warn('Audio capture setup error:', err);
      }
    },
    [setMicVolume, setInterimTranscript, transcribeAudioBuffer]
  );

  // Toggle listening with guaranteed synchronous AudioContext gesture handling
  const toggleListening = useCallback(async () => {
    const currentlyListening = useClassroomStore.getState().isListening;

    if (!currentlyListening) {
      // 1. Create or resume AudioContext SYNCHRONOUSLY inside user gesture
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      let ctx = audioContextRef.current;
      if (!ctx || ctx.state === 'closed') {
        ctx = new AudioContextClass();
        audioContextRef.current = ctx;
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      // 2. Request microphone stream
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            deviceId: selectedMicId !== 'default' ? { exact: selectedMicId } : undefined,
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        // Ensure tracks are enabled
        stream.getAudioTracks().forEach((track) => {
          track.enabled = true;
        });

        setMediaStream(stream);
        setPermissionGranted(true);
        setListening(true);
        setAiStatus('listening', 'Microphone active. Speak naturally...');
        addActivityLog('Microphone listening active.', 'info');

        // Start Web Speech API if supported
        if (recognitionRef.current) {
          try {
            webSpeechActiveRef.current = true;
            recognitionRef.current.start();
          } catch (e) {}
        }

        // Start Web Audio PCM capture pipeline
        startAudioCapture(stream, ctx);
      } catch (err) {
        console.warn('Microphone permission request error:', err);
        setPermissionGranted(false);
        setListening(false);
        setMicVolume(0);
        addActivityLog('Microphone permission denied or not available.', 'info');
      }
    } else {
      // Stop listening and tear down audio pipeline cleanly
      setListening(false);
      setMicVolume(0);
      webSpeechActiveRef.current = false;

      try {
        recognitionRef.current?.stop();
      } catch (e) {}

      // Disconnect audio nodes
      if (processorNodeRef.current) {
        processorNodeRef.current.disconnect();
        processorNodeRef.current = null;
      }
      if (mediaStreamSourceRef.current) {
        mediaStreamSourceRef.current.disconnect();
        mediaStreamSourceRef.current = null;
      }
      if (analyserNodeRef.current) {
        analyserNodeRef.current.disconnect();
        analyserNodeRef.current = null;
      }
      if (zeroGainNodeRef.current) {
        zeroGainNodeRef.current.disconnect();
        zeroGainNodeRef.current = null;
      }

      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }

      audioBufferRef.current = [];
      isSpeakingRef.current = false;
      speechStartTimeRef.current = 0;

      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
        setMediaStream(null);
      }

      setInterimTranscript('');
      setAiStatus('idle', 'Microphone muted.');
      addActivityLog('Microphone muted.', 'info');
    }
  }, [selectedMicId, setListening, setMicVolume, setAiStatus, addActivityLog, setInterimTranscript, startAudioCapture, mediaStream]);

  // Simulate speaking phrase for testing or Section 16 demo steps
  const simulateSpokenPhrase = (phrase: string) => {
    handleFinalizedSpeech(phrase);
  };

  return {
    isListening,
    availableMicrophones,
    selectedMicId,
    setSelectedMicId,
    mediaStream,
    permissionGranted,
    toggleListening,
    simulateSpokenPhrase,
  };
}

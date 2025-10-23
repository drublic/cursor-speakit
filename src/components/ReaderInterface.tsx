import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  Square,
  Volume2,
  Gauge,
  FileText,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import { ttsService, TTSVoice } from "../services/ttsService";
import { generateSummary } from "../services/aiService";
import { ExtractedContent } from "../utils/contentExtractor";

interface ReaderInterfaceProps {
  content: ExtractedContent;
  onBack: () => void;
  onBookmark?: () => void;
  isBookmarked?: boolean;
}

const ReaderInterface: React.FC<ReaderInterfaceProps> = ({
  content,
  onBack,
  onBookmark,
  isBookmarked = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const [rate, setRate] = useState(1);
  const [selectedVoice, setSelectedVoice] =
    useState<SpeechSynthesisVoice | null>(null);
  const [availableVoices, setAvailableVoices] = useState<TTSVoice[]>([]);
  const [summary, setSummary] = useState("");
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [progress, setProgress] = useState(0);

  const textRef = useRef<HTMLDivElement>(null);
  const highlightedWordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Load voices
    const loadVoices = () => {
      const voices = ttsService.getAvailableVoices();
      setAvailableVoices(voices);

      // Set default voice (prefer female voice)
      const defaultVoice =
        voices.find((v) => v.gender === "female") || voices[0];
      if (defaultVoice) {
        const speechVoice = ttsService
          .getVoices()
          .find((v) => v.name === defaultVoice.name);
        if (speechVoice) {
          setSelectedVoice(speechVoice);
        }
      }
    };

    loadVoices();

    // Load voices when they become available
    if (ttsService.getVoices().length === 0) {
      const handleVoicesChanged = () => {
        loadVoices();
        window.speechSynthesis.removeEventListener(
          "voiceschanged",
          handleVoicesChanged
        );
      };
      window.speechSynthesis.addEventListener(
        "voiceschanged",
        handleVoicesChanged
      );
    }

    // Set up TTS callbacks
    ttsService.setWordSpokenCallback((word, index) => {
      setCurrentWordIndex(index);
      setProgress((index / content.content.split(" ").length) * 100);
    });

    ttsService.setCompleteCallback(() => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentWordIndex(-1);
      setProgress(100);
    });

    ttsService.setErrorCallback((error) => {
      console.error("TTS Error:", error);
      setIsPlaying(false);
      setIsPaused(false);
    });

    // Instant playback - start reading immediately when content is ready
    const startInstantPlayback = async () => {
      if (content.content.trim() && selectedVoice) {
        try {
          await ttsService.speak(content.content, {
            voice: selectedVoice,
            rate: rate,
          });
          setIsPlaying(true);
          setIsPaused(false);
        } catch (error) {
          console.error("Instant playback error:", error);
        }
      }
    };

    // Start instant playback after a short delay to ensure voices are loaded
    const instantPlaybackTimer = setTimeout(() => {
      startInstantPlayback();
    }, 500);

    return () => {
      clearTimeout(instantPlaybackTimer);
      ttsService.stop();
    };
  }, [content.content, selectedVoice, rate]);

  // Auto-scroll to highlighted word
  useEffect(() => {
    if (highlightedWordRef.current) {
      highlightedWordRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [currentWordIndex]);

  const handlePlayPause = async () => {
    if (isPlaying && !isPaused) {
      ttsService.pause();
      setIsPaused(true);
    } else if (isPaused) {
      ttsService.resume();
      setIsPaused(false);
    } else {
      try {
        await ttsService.speak(content.content, {
          voice: selectedVoice || undefined,
          rate: rate,
        });
        setIsPlaying(true);
        setIsPaused(false);
      } catch (error) {
        console.error("TTS Error:", error);
      }
    }
  };

  const handleStop = () => {
    ttsService.stop();
    setIsPlaying(false);
    setIsPaused(false);
    setCurrentWordIndex(-1);
    setProgress(0);
  };

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    try {
      const result = await generateSummary({
        content: content.content,
        title: content.title,
      });
      setSummary(result.summary);
      setShowSummary(true);
    } catch (error) {
      console.error("Summary generation error:", error);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const renderTextWithHighlighting = () => {
    const words = content.content.split(" ");

    return words.map((word, index) => (
      <span
        key={index}
        ref={index === currentWordIndex ? highlightedWordRef : null}
        className={`${
          index === currentWordIndex
            ? "bg-yellow-300 text-black font-semibold px-1 rounded"
            : ""
        }`}
      >
        {word}{" "}
      </span>
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <div className="flex items-center gap-4">
              {onBookmark && (
                <button
                  onClick={onBookmark}
                  className={`p-2 rounded-lg ${
                    isBookmarked
                      ? "bg-blue-100 text-blue-600"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="w-5 h-5" />
                  ) : (
                    <Bookmark className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          {content.title}
        </h1>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            {/* Play/Pause/Stop */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePlayPause}
                className="p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                disabled={!content.content.trim()}
              >
                {isPlaying && !isPaused ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </button>

              <button
                onClick={handleStop}
                className="p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                disabled={!isPlaying && !isPaused}
              >
                <Square className="w-5 h-5" />
              </button>
            </div>

            {/* Speed Control */}
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-gray-600" />
              <label className="text-sm text-gray-600">Speed:</label>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={rate}
                onChange={(e) => setRate(parseFloat(e.target.value))}
                className="w-20"
              />
              <span className="text-sm text-gray-600 w-8">{rate}x</span>
            </div>

            {/* Voice Selection */}
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-gray-600" />
              <label className="text-sm text-gray-600">Voice:</label>
              <select
                value={selectedVoice?.name || ""}
                onChange={(e) => {
                  const voice = ttsService
                    .getVoices()
                    .find((v) => v.name === e.target.value);
                  setSelectedVoice(voice || null);
                }}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                {availableVoices.map((voice) => (
                  <option key={voice.name} value={voice.name}>
                    {voice.name} ({voice.gender})
                  </option>
                ))}
              </select>
            </div>

            {/* Summary Button */}
            <button
              onClick={handleGenerateSummary}
              disabled={isGeneratingSummary}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              {isGeneratingSummary ? "Generating..." : "Summarize"}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Summary */}
        {showSummary && summary && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-green-800 mb-2">AI Summary:</h3>
            <p className="text-green-700">{summary}</p>
          </div>
        )}

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div
            ref={textRef}
            className="text-lg leading-relaxed text-gray-800 min-h-[400px]"
          >
            {renderTextWithHighlighting()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReaderInterface;

/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AccessibilityContext = createContext();

export const AccessibilityProvider = ({ children }) => {
  const [highContrast, setHighContrast] = useState(false);
  const [textSize, setTextSize] = useState(() => {
    return Number(window.localStorage.getItem("insta-a11y-text-size")) || 100;
  });
  const [voiceAssist, setVoiceAssist] = useState(() => {
    return window.localStorage.getItem("insta-a11y-voice") !== "false";
  });
  const [liveMessage, setLiveMessage] = useState("Voice Assist is ready.");

  useEffect(() => {
    window.localStorage.setItem("insta-a11y-contrast", "false");
    document.documentElement.classList.toggle("dark", highContrast);
  }, [highContrast]);

  useEffect(() => {
    window.localStorage.setItem("insta-a11y-text-size", String(textSize));
  }, [textSize]);

  useEffect(() => {
    window.localStorage.setItem("insta-a11y-voice", String(voiceAssist));
  }, [voiceAssist]);

  const speak = useCallback((message, options = {}) => {
    const { force = false } = options;

    setLiveMessage(message);

    if (
      (!voiceAssist && !force) ||
      typeof window === "undefined" ||
      !window.speechSynthesis
    ) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.rate = 0.95;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, [voiceAssist]);

  const announce = useCallback((message) => {
    speak(message);
  }, [speak]);

  const value = useMemo(() => ({
    highContrast,
    setHighContrast,
    textSize,
    setTextSize,
    announce,
    speak,
    voiceAssist,
    setVoiceAssist,
    liveMessage,
  }), [announce, highContrast, liveMessage, speak, textSize, voiceAssist]);

  return (
    <AccessibilityContext.Provider value={value}>
      <div 
        className={`${highContrast ? "high-contrast-theme dark" : "standard-theme"}`}
        style={{ fontSize: `${textSize}%` }}
      >
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {liveMessage}
        </div>
        {children}
      </div>
    </AccessibilityContext.Provider>
  );
};

export const useA11y = () => useContext(AccessibilityContext);

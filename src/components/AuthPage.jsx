import { useEffect, useRef, useState } from "react";
import { useA11y } from "../context/AccessibilityContext";
import { useAuth } from "../context/AuthContext";

const registerFields = ["name", "phone", "email", "password"];
const loginFields = ["email", "password"];

function MicIcon({ className = "h-7 w-7" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10a7 7 0 0 1-14 0" />
      <path d="M12 19v3" />
      <path d="M8 22h8" />
    </svg>
  );
}

function getSpeechRecognition() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function normalizeSpokenEmail(value) {
  let email = value
    .toLowerCase()
    .replace(/\bat\s+the\s+rate\b/g, "@")
    .replace(/\bat\s+rate\b/g, "@")
    .replace(/\bthe\s+rate\b/g, "@")
    .replace(/\battherate\b/g, "@")
    .replace(/\btherate\b/g, "@")
    .replace(/\bat\b/g, "@")
    .replace(/\bdot\b/g, ".")
    .replace(/\bperiod\b/g, ".")
    .replace(/\s*@\s*/g, "@")
    .replace(/\s*\.\s*/g, ".")
    .replace(/\s+/g, "")
    .replace(/@gmailcom$/, "@gmail.com")
    .replace(/@hotmailcom$/, "@hotmail.com")
    .replace(/@yahoocom$/, "@yahoo.com")
    .replace(/gmail\.com$/, "@gmail.com")
    .replace(/hotmail\.com$/, "@hotmail.com")
    .replace(/yahoo\.com$/, "@yahoo.com")
    .replace(/@therategmail\.com$/, "@gmail.com")
    .replace(/@theratehotmail\.com$/, "@hotmail.com")
    .replace(/@therateyahoo\.com$/, "@yahoo.com");

  email = email.replace(/@+/g, "@");

  if (!email.includes("@")) {
    email = email
      .replace(/gmail\.com$/, "@gmail.com")
      .replace(/hotmail\.com$/, "@hotmail.com")
      .replace(/yahoo\.com$/, "@yahoo.com");
  }

  return email;
}

function normalizeSpokenPhone(value) {
  const words = {
    zero: "0",
    one: "1",
    two: "2",
    three: "3",
    four: "4",
    five: "5",
    six: "6",
    seven: "7",
    eight: "8",
    nine: "9",
  };

  return value
    .toLowerCase()
    .split(/\s+/)
    .map((part) => words[part] || part)
    .join("")
    .replace(/[^\d+]/g, "");
}

function cleanCommandValue(field, value) {
  if (field === "email") return normalizeSpokenEmail(value);
  if (field === "phone") return normalizeSpokenPhone(value);
  if (field === "password") return value.replace(/\s+/g, "");
  return value.trim();
}

function fieldLabel(field) {
  const labels = {
    name: "name",
    phone: "phone number",
    email: "email",
    password: "password",
  };

  return labels[field] || field;
}

function speakableValue(field, value) {
  if (field === "password") {
    return "password entered";
  }

  return value;
}

export default function AuthPage() {
  const { speak, announce } = useA11y();
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [activeField, setActiveField] = useState("email");
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const [status, setStatus] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  const fields = mode === "register" ? registerFields : loginFields;

  useEffect(() => {
    const intro =
      mode === "login"
        ? "Login page. Say email followed by your email, then password followed by your password, then say login."
        : "Registration page. Say name, phone, email, and password one by one. Then say register.";
    speak(intro, { force: true });
  }, [mode, speak]);

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  const getNextField = (field) => {
    const currentIndex = fields.indexOf(field);
    return fields[currentIndex + 1] || null;
  };

  const setFieldValue = (field, rawValue) => {
    const value = cleanCommandValue(field, rawValue);

    if (!value) {
      const message = `I did not catch the ${fieldLabel(field)}. Try again.`;
      setStatus(message);
      speak(message, { force: true });
      return;
    }

    const nextField = getNextField(field);

    setForm((current) => ({ ...current, [field]: value }));
    setActiveField(nextField || field);

    const message = nextField
      ? `${fieldLabel(field)} saved as ${speakableValue(field, value)}. Now enter ${fieldLabel(nextField)}.`
      : `${fieldLabel(field)} saved as ${speakableValue(field, value)}. Now say ${mode === "login" ? "login" : "register"}.`;

    setStatus(message);
    speak(message, { force: true });
  };

  const validate = () => {
    const requiredFields = mode === "register" ? registerFields : loginFields;
    const missing = requiredFields.find((field) => !form[field].trim());

    if (missing) {
      return `Please enter ${missing} first.`;
    }

    if (!form.email.includes("@")) {
      return "Please enter a valid email address.";
    }

    if (form.password.length < 4) {
      return "Password must be at least four characters.";
    }

    return "";
  };

  const submit = () => {
    const validationMessage = validate();

    if (validationMessage) {
      setStatus(validationMessage);
      speak(validationMessage, { force: true });
      return;
    }

    const result = mode === "register" ? register(form) : login(form);
    setStatus(result.message);
    speak(result.message, { force: true });

    if (!result.ok && result.message.includes("register")) {
      setMode("register");
    }
  };

  const handleCommand = (transcript) => {
    const command = transcript.toLowerCase().trim();
    setStatus(`Heard: ${transcript}`);

    if (command.includes("go to register") || command.includes("open register") || command.includes("sign up")) {
      setMode("register");
      setActiveField("name");
      speak("Register page. Active field is name.", { force: true });
      return;
    }

    if (command.includes("go to login") || command.includes("open login") || command.includes("sign in")) {
      setMode("login");
      setActiveField("email");
      speak("Login page. Active field is email.", { force: true });
      return;
    }

    if (command === "login" || command === "log in" || command.includes("submit login")) {
      submit();
      return;
    }

    if (command === "register" || command.includes("submit registration") || command.includes("create account")) {
      if (mode !== "register") {
        setMode("register");
        setActiveField("name");
        return;
      }
      submit();
      return;
    }

    if (command.includes("next field")) {
      const currentIndex = fields.indexOf(activeField);
      const nextField = fields[Math.min(currentIndex + 1, fields.length - 1)];
      setActiveField(nextField);
      speak(`Active field is ${nextField}.`, { force: true });
      return;
    }

    const fieldMatch = fields.find((field) => command.startsWith(`${field} `));

    if (fieldMatch) {
      setFieldValue(fieldMatch, transcript.slice(fieldMatch.length).trim());
      return;
    }

    if (command.startsWith("enter ")) {
      setFieldValue(activeField, transcript.replace(/^enter\s+/i, ""));
      return;
    }

    if (command.includes("help")) {
      speak(
        mode === "login"
          ? "Say email, then your email. Say password, then your password. Then say login."
          : "Say name, phone, email, and password with each value. Then say register.",
        { force: true }
      );
      return;
    }

    setFieldValue(activeField, transcript);
  };

  const startListening = (fieldOverride = activeField) => {
    const SpeechRecognition = getSpeechRecognition();
    const listeningField = fieldOverride;

    if (!SpeechRecognition) {
      const message = "Speech recognition is not supported in this browser. Please type your details.";
      setStatus(message);
      speak(message, { force: true });
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    setActiveField(listeningField);

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setStatus(`Listening for ${fieldLabel(listeningField)}.`);
      announce(`Listening for ${fieldLabel(listeningField)}.`);
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        const command = transcript.toLowerCase().trim();
        const isActionCommand =
          command === "login" ||
          command === "log in" ||
          command === "register" ||
          command.includes("go to login") ||
          command.includes("go to register") ||
          command.includes("help");

        if (isActionCommand) {
          handleCommand(transcript);
        } else {
          setFieldValue(listeningField, transcript);
        }
      }
    };
    recognition.onerror = () => {
      const message = "I could not hear that. Try again.";
      setStatus(message);
      speak(message, { force: true });
    };
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const renderField = ({ field, label, type = "text" }) => (
    <label className="block" key={field}>
      <span className="text-sm font-semibold text-zinc-900">{label}</span>
      <div className="mt-2 flex items-center gap-3">
        <input
          type={type}
          value={form[field]}
          onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
          onFocus={() => setActiveField(field)}
          className={`min-w-0 flex-1 rounded-lg border bg-white px-3 py-3 text-zinc-950 outline-none transition focus:ring-2 focus:ring-pink-500 ${
            activeField === field ? "border-pink-500" : "border-zinc-300"
          }`}
          aria-label={label}
        />
        <button
          type="button"
          onClick={() => startListening(field)}
          aria-label={`Voice input for ${label}`}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-4 border-white text-white shadow-lg transition active:scale-95 ${
            isListening && activeField === field ? "bg-pink-700 scale-105" : "bg-pink-600 hover:bg-pink-700"
          }`}
        >
          <MicIcon className="h-5 w-5" />
        </button>
      </div>
    </label>
  );

  return (
    <div className="app-shell flex min-h-screen justify-center bg-zinc-50">
      <main className="app-frame flex w-full flex-col overflow-hidden border-x border-zinc-200 bg-white text-zinc-950 shadow-2xl">
        <div className="shrink-0 bg-zinc-950 py-4 text-center text-sm font-semibold text-white">
          Voice guided authentication
        </div>

        <section className="min-h-0 flex-1 overflow-y-auto px-5 pb-28 pt-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-yellow-400 via-pink-500 to-purple-600" />
            <h1 className="text-2xl font-bold">Instagram</h1>
          </div>

          <div className="mb-5 grid grid-cols-2 rounded-lg bg-zinc-100 p-1" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setActiveField("email");
              }}
              aria-selected={mode === "login"}
              className={`rounded-md py-2 text-sm font-semibold ${mode === "login" ? "bg-white text-pink-600 shadow-sm" : "text-zinc-600"}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setActiveField("name");
              }}
              aria-selected={mode === "register"}
              className={`rounded-md py-2 text-sm font-semibold ${mode === "register" ? "bg-white text-pink-600 shadow-sm" : "text-zinc-600"}`}
            >
              Register
            </button>
          </div>

          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            {mode === "register" && (
              <>
                {renderField({ field: "name", label: "Name" })}
                {renderField({ field: "phone", label: "Phone number", type: "tel" })}
              </>
            )}

            {renderField({ field: "email", label: "Email", type: "email" })}
            {renderField({ field: "password", label: "Password", type: "password" })}

            <button type="submit" className="w-full rounded-lg bg-pink-600 px-4 py-3 font-semibold text-white transition hover:bg-pink-700">
              {mode === "login" ? "Login" : "Register"}
            </button>
          </form>

          <p className="mt-4 rounded-lg bg-zinc-100 p-3 text-sm leading-6 text-zinc-700" role="status" aria-live="polite">
            {status || (mode === "login" ? "Say email, password, then login." : "Say name, phone, email, password, then register.")}
          </p>
        </section>

        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <button
            type="button"
            onClick={() => startListening(activeField)}
            aria-label={`Voice input for ${fieldLabel(activeField)}`}
            aria-pressed={isListening}
            className={`pointer-events-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-white text-white shadow-xl transition-transform ${
              isListening ? "scale-110 bg-pink-700" : "bg-pink-600 hover:scale-105 active:bg-pink-800"
            }`}
          >
            <MicIcon />
          </button>
        </div>
      </main>
    </div>
  );
}

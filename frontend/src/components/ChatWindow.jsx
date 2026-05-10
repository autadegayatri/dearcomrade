import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaMicrophone, FaPaperPlane, FaStop } from "react-icons/fa";
import MessageBubble from "./MessageBubble.jsx";
import { detectAlertLevel } from "../ai/alert_detector.js";
import { getLocalReply } from "../ai/chatEngine.js";

const CRISIS_RESPONSES = [
  "I'm really sorry you're feeling this way. You matter and you're not alone.",
  "I'm really glad you told me. Your life is important and people care about you.",
  "Please stay with me. Talking to someone you trust can really help.",
  "You deserve support and care. You're not alone in this.",
  "I'm concerned about you. I've notified a trusted person who can help.",
  "I'm really sorry you're feeling this way. It sounds like you're carrying a lot right now. Your feelings deserve to be heard.",
  "If possible, please consider talking with someone you trust or a trained listener who can support you.",
  "If you're in India, you can call the suicide prevention helpline: 9152987821.",
  "I'm here with you too. If you want, you can tell me what has been making things feel this difficult.",
];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// Base URL — points to local Flask backend
const BASE_URL = import.meta?.env?.VITE_API_URL || "http://127.0.0.1:5000";

// ─── FIX 2: Auto-login from localStorage before chatting ─────────────────────
async function ensureLoggedIn() {
  try {
    const raw =
      localStorage.getItem("dearComrade:user") || localStorage.getItem("user");
    if (!raw) return false;
    const user = JSON.parse(raw);
    if (!user?.username || !user?.password) return false;

    const res = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",                          // ← send/receive cookies
      body: JSON.stringify({
        username: user.username,
        password: user.password,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

// ─── FIX 3: Send message with credentials + read correct field "reply" ────────
async function fetchBotReply(text) {
  // Read user info from localStorage so we can send it with every request
  let userMeta = {};
  try {
    const raw = localStorage.getItem("dearComrade:user") || localStorage.getItem("user");
    if (raw) userMeta = JSON.parse(raw);
  } catch {}

  const res = await fetch(`${BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      message: text,
      username: userMeta.username || "",
      language: userMeta.language || "english",
      role:     userMeta.role || userMeta.userType || "student",
    }),
  });

  // If session expired (401), try re-login once then retry
  if (res.status === 401) {
    const ok = await ensureLoggedIn();
    if (ok) {
      const retry = await fetch(`${BASE_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message: text }),
      });
      if (!retry.ok) throw new Error("Chat API failed after re-login");
      return await retry.json();
    }
    throw new Error("Not logged in");
  }

  if (!res.ok) throw new Error("Chat API failed");
  return await res.json();
}

export default function ChatWindow({
  theme = "employee",
  headerLeft,
  welcomeMessage,
}) {
  const [messages, setMessages] = useState(() => [
    { id: crypto.randomUUID(), role: "bot", text: welcomeMessage },
  ]);
  const [draft, setDraft] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [alertLevel, setAlertLevel] = useState("green");
  const scrollerRef = useRef(null);
  const recognitionRef = useRef(null);
  const lastSpokenIdRef = useRef(null);

  // ─── FIX 4: Auto-login when chat opens so session is ready ──────────────────
  useEffect(() => {
    ensureLoggedIn();
  }, []);

  const placeholder = useMemo(() => {
    return theme === "student"
      ? "Tell Comrade Bear how you feel today..."
      : "Type your message…";
  }, [theme]);

  const containerClass =
    theme === "student"
      ? "rounded-3xl border-4 border-pink-200 bg-white/90 shadow-xl backdrop-blur-sm"
      : "rounded-2xl border border-slate-200/80 bg-white/90 shadow-lg backdrop-blur";

  const headerBorderClass =
    theme === "student" ? "border-pink-100/80" : "border-slate-200/60";

  const chipClass =
    theme === "student"
      ? "hidden rounded-full bg-gradient-to-r from-pink-400 to-sky-400 px-3 py-1 text-xs font-medium text-white shadow-sm sm:block"
      : "hidden rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white sm:block";

  const inputClass =
    theme === "student"
      ? "max-h-28 min-h-[48px] flex-1 resize-none rounded-3xl border-2 border-pink-200 bg-pink-50/60 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
      : "max-h-28 min-h-[44px] flex-1 resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100";

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (!last || last.role !== "bot") return;
    if (lastSpokenIdRef.current === last.id) return;

    lastSpokenIdRef.current = last.id;

    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    let textToSpeak = last.text?.trim();
    if (!textToSpeak) {
      textToSpeak = "I'm here with you. Could you tell me a little more about what's on your mind?";
    }

    const utter = new SpeechSynthesisUtterance(textToSpeak);
    if (theme === "student") {
      utter.rate = 0.85;
      utter.pitch = 0.95;
    } else {
      utter.rate = 0.95;
      utter.pitch = 0.9;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }, [messages, theme]);

  async function send(textOverride) {
    const text = (textOverride ?? draft).trim();
    if (!text) return;

    // Detect alert level from the user's message
    const level = detectAlertLevel(text);
    setAlertLevel(level);

    const userMsg = { id: crypto.randomUUID(), role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setDraft("");

    // ── Get user role from localStorage for context-aware replies ────────────
    let userRole = "student";
    try {
      const raw = localStorage.getItem("dearComrade:user") || localStorage.getItem("user");
      if (raw) {
        const parsed = JSON.parse(raw);
        userRole = parsed.role || parsed.userType || "student";
      }
    } catch {}

    // ── Red alert: crisis bypass — use local engine (no API call needed) ─────
    if (level === "red") {
      const crisisText = getLocalReply(text, userRole);
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "bot", text: crisisText },
      ]);

      // Try to send SMS alert in background (silent fail)
      try {
        const rawLegacy = localStorage.getItem("dearComrade:user");
        if (rawLegacy) {
          const userMeta = JSON.parse(rawLegacy);
          let emergencyPhone = null;
          if (userMeta.userType === "student" && userMeta.guardianDetails?.guardianPhone) {
            emergencyPhone = userMeta.guardianDetails.guardianPhone;
          } else if (userMeta.userType === "employee" && userMeta.employeeDetails?.trustedContactPhone) {
            emergencyPhone = userMeta.employeeDetails.trustedContactPhone;
          }
          if (emergencyPhone) {
            fetch(`${BASE_URL}/api/sms-alert`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                phone: emergencyPhone,
                message: "⚠️ Mental Health Alert: The chatbot detected severe emotional distress. Please check on them immediately.",
              }),
            }).catch((e) => console.error("Silent failed SMS POST:", e));
          }
        }
      } catch (err) {
        console.error("Error evaluating SMS trigger:", err);
      }
      return;
    }

    // ── Primary: use local chat engine (instant, always works) ───────────────
    const localReply = getLocalReply(text, userRole);

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "bot", text: localReply },
    ]);

    // ── Optional enhancement: also try backend in background for richer reply ─
    // If backend returns a different reply, update the last bot message
    try {
      const data = await fetchBotReply(text);
      const backendText = data?.reply || data?.bot_response || data?.message || "";
      if (backendText && backendText !== localReply) {
        setMessages((prev) => {
          const updated = [...prev];
          const lastBot = [...updated].reverse().find((m) => m.role === "bot");
          if (lastBot) lastBot.text = backendText;
          return updated;
        });
      }
    } catch {
      // Backend unavailable — local reply already shown, no action needed
    }
  }

  function toggleRecording() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const rec = new SpeechRecognition();
    recognitionRef.current = rec;
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onstart = () => setIsRecording(true);
    rec.onend = () => setIsRecording(false);
    rec.onerror = () => setIsRecording(false);
    rec.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript || "")
        .join("");
      setDraft(transcript);
      const lastResult = event.results?.[event.results.length - 1];
      if (lastResult?.isFinal) {
        send(transcript);
      }
    };

    rec.start();
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-6 pt-2 sm:pt-4 md:pt-6">
      <div className={containerClass}>
        <div
          className={`flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-5 sm:py-4 ${headerBorderClass}`}
        >
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 sm:text-base">
              {headerLeft}
            </div>
            <div className="text-xs text-slate-500">
              Your messages stay on this device (demo local mode).
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-slate-200/60 bg-white/60 px-2.5 py-1.5 shadow-sm backdrop-blur-md">
              <div
                className={`h-3 w-3 rounded-full transition-all duration-300 ${alertLevel === "red" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] scale-110" : "bg-red-200"}`}
                title="Red Alert: Severe Distress"
              />
              <div
                className={`h-3 w-3 rounded-full transition-all duration-300 ${alertLevel === "yellow" ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)] scale-110" : "bg-amber-200"}`}
                title="Yellow Alert: Emotional Warning"
              />
              <div
                className={`h-3 w-3 rounded-full transition-all duration-300 ${alertLevel === "green" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)] scale-110" : "bg-emerald-200"}`}
                title="Green Alert: Normal"
              />
            </div>

            <motion.div
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              className={chipClass}
            >
              Dear Comrade
            </motion.div>
          </div>
        </div>

        <div
          ref={scrollerRef}
          className="h-[56vh] min-h-[360px] overflow-y-auto px-4 py-4 sm:px-5"
        >
          <div className="space-y-3">
            {messages.map((m) => (
              <MessageBubble key={m.id} role={m.role} text={m.text} theme={theme} />
            ))}
          </div>
        </div>

        <div className="border-t border-slate-200/60 p-4 sm:p-5">
          <div className="flex items-end gap-3">
            <textarea
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              className={inputClass}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <button
              type="button"
              onClick={toggleRecording}
              className={[
                "inline-flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm transition",
                theme === "student"
                  ? "bg-white/80 text-pink-600 hover:bg-white"
                  : "bg-white/80 text-indigo-700 hover:bg-white",
                isRecording ? "ring-4 ring-rose-200 animate-pulse" : "",
              ].join(" ")}
              aria-label={isRecording ? "Stop recording" : "Start voice input"}
              title={isRecording ? "Stop" : "Speak"}
            >
              {isRecording ? (
                <FaStop className="text-sm" />
              ) : (
                <FaMicrophone className="text-sm" />
              )}
            </button>
            <button
              type="button"
              onClick={send}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-sm transition hover:brightness-105 active:brightness-95"
              aria-label="Send message"
              title="Send"
            >
              <FaPaperPlane className="text-sm" />
            </button>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Press <span className="font-semibold">Enter</span> to send,{" "}
            <span className="font-semibold">Shift + Enter</span> for a new line.
          </div>
        </div>
      </div>
    </div>
  );
}
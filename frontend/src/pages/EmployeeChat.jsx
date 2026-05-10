import { useEffect, useState } from "react";
import { FaRegHandshake } from "react-icons/fa";
import { FaRegComments } from "react-icons/fa";
import ChatWindow from "../components/ChatWindow.jsx";
import owl from "../assets/owl.png";
import empBackground from "../assets/emp2.jpg";

function sendQuickMessage(text) {
  const textarea = document.querySelector("textarea");
  if (!textarea) return;

  textarea.value = text;
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
  const evt = new KeyboardEvent("keydown", {
    key: "Enter",
    code: "Enter",
    keyCode: 13,
    which: 13,
    bubbles: true,
  });
  textarea.dispatchEvent(evt);
}

// Adjust placeholder for employee chat input without changing shared chatbot logic
function setEmployeePlaceholder() {
  const textarea = document.querySelector("textarea");
  if (textarea) {
    textarea.placeholder = "Share what's on your mind...";
  }
}

export default function EmployeeChat() {
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    try {
      const stored =
        localStorage.getItem("dearComrade:user") || localStorage.getItem("user");
      if (stored) {
        const parsed = JSON.parse(stored);
        setProfile({
          name: parsed.name || "",
          email: parsed.email || "",
          username: parsed.username || "",
        });
      }
    } catch {
      // ignore parse errors and keep profile null
    }
  }, []);

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .filter(Boolean)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "ME";

  function handleProfileChange(field, value) {
    setProfile((prev) => (prev ? { ...prev, [field]: value } : prev));
  }

  function handleProfileSave(e) {
    e.preventDefault();
    if (!profile) return;

    try {
      const rawStored =
        localStorage.getItem("dearComrade:user") || localStorage.getItem("user");
      const existing = rawStored ? JSON.parse(rawStored) : {};

      const next = {
        ...existing,
        name: profile.name,
        email: profile.email,
        username: profile.username,
      };

      // Minimal auth payload used elsewhere
      if (existing) {
        const compactUser = {
          name: next.name,
          username: next.username,
          email: next.email,
          password: existing.password,
          age: existing.age,
          userType: existing.userType,
        };
        localStorage.setItem("user", JSON.stringify(compactUser));
      }

      localStorage.setItem("dearComrade:user", JSON.stringify(next));
    } catch {
      // best-effort only
    } finally {
      setProfileOpen(false);
    }
  }

  // Best-effort placeholder tweak when this screen renders
  setTimeout(setEmployeePlaceholder, 0);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Soft photographic background for employee chatbot */}
      <div
        className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: `url(${empBackground})` }}
      />
      {/* Gentle gradient overlay to keep calm theme */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-blue-50/80 via-purple-50/80 to-indigo-100/90" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <div className="mx-auto w-full max-w-4xl px-4 py-6">
          {/* Header */}
          <header className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 text-indigo-600 shadow-sm backdrop-blur">
                <FaRegHandshake className="text-xl" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">
                    Dear Comrade Support
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-indigo-600 shadow-sm">
                    <FaRegComments className="text-xs" />
                    Workplace Wellness
                  </span>
                </div>
                <p className="mt-1 max-w-xl text-sm text-slate-600">
                  A calm space to talk about stress, workload, or workplace
                  challenges.
                </p>
              </div>
            </div>

            {/* Profile avatar for editing registration details */}
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-sm font-semibold text-indigo-700 shadow-sm backdrop-blur hover:bg-white"
              aria-label="Edit profile details"
            >
              {initials}
            </button>
          </header>

          {/* Character hero similar to student chatbot */}
          <div className="mb-4 flex flex-col items-center text-center">
            <div className="relative h-40 w-40 sm:h-48 sm:w-48">
              <div className="absolute inset-0 rounded-full bg-white/70 blur-md" />
              <img
                src={owl}
                alt="Comrade Owl"
                className="relative h-full w-full object-contain drop-shadow-md"
              />
            </div>
          </div>

          {/* Chat container card */}
          <div className="relative z-10 rounded-2xl bg-white/95 p-4 shadow-xl sm:p-6">
            <ChatWindow
              theme="employee"
              headerLeft="Dear Comrade Support"
              welcomeMessage="Hello. I'm here to support you. Feel free to share anything about your work or stress."
            />
          </div>
        </div>
      </div>

      {/* Profile edit panel */}
      {profileOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700">
                  {initials}
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Edit profile
                  </h2>
                  <p className="text-xs text-slate-500">
                    Update the details you shared during registration.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-700"
              >
                Close
              </button>
            </div>

            {profile ? (
              <form onSubmit={handleProfileSave} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) =>
                      handleProfileChange("name", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Email
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      handleProfileChange("email", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Username
                  </label>
                  <input
                    type="text"
                    value={profile.username}
                    onChange={(e) =>
                      handleProfileChange("username", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-1 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:brightness-105 active:brightness-95"
                >
                  Save changes
                </button>
              </form>
            ) : (
              <p className="text-sm text-slate-600">
                We couldn&apos;t find existing registration details on this
                device.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


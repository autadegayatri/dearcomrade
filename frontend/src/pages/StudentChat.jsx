import { GiBearFace } from "react-icons/gi";
import ChatWindow from "../components/ChatWindow.jsx";
import childrenBackground from "../assets/dora1.jpeg";
import teddyChatbot from "../assets/mickey1.png";

export default function StudentChat() {
  return (
    <div className="relative min-h-[calc(100vh-60px)] overflow-hidden">
      {/* Soft illustrated background */}
      <div
        className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-center"
        style={{
          backgroundImage: `url(${childrenBackground})`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-sky-100/80 via-pink-50/80 to-emerald-100/80 backdrop-blur-sm" />

      <div className="relative z-10 flex min-h-[calc(100vh-60px)] flex-col">
        <div className="mx-auto w-full max-w-4xl px-4 py-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/80 text-amber-600 shadow-sm backdrop-blur">
              <GiBearFace className="text-3xl" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-900">
                Student Support Chat
              </h1>
              <p className="text-sm text-slate-600">
                A cosy corner just for you • emojis welcome
              </p>
            </div>
          </div>

          {/* Character hero */}
          <div className="flex flex-col items-center text-center">
            <div className="relative h-40 w-40 sm:h-52 sm:w-52">
              <div className="absolute inset-0 rounded-full bg-white/70 blur-md" />
              <img
                src={teddyChatbot}
                alt="Chatbot character"
                className="relative h-full w-full object-contain drop-shadow-md"
              />
            </div>
            <div className="mt-3 inline-flex max-w-md items-center justify-center rounded-2xl bg-white/85 px-4 py-2 text-sm text-slate-800 shadow-sm">
              “Hi! I'm Comrade Bear. You can talk to me about anything.”
            </div>
          </div>

          {/* Chat container card (box-over-box layout) */}
          <div className="relative z-10 mt-4 rounded-2xl bg-white/95 p-4 shadow-xl sm:p-6">
            <ChatWindow
              theme="student"
              headerLeft="Comrade Bear is listening"
              welcomeMessage="Hi! I'm Comrade Bear. You can talk to me about anything."
            />
          </div>
        </div>
      </div>
    </div>
  );
}


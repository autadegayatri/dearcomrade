import { motion } from "framer-motion";
import teddyAvatar from "../assets/mickey1.png";
import owlAvatar from "../assets/owl.png";

export default function MessageBubble({ role, text, theme = "employee" }) {
  const isUser = role === "user";

  const base =
    "max-w-[85%] rounded-3xl px-4 py-2 text-sm leading-relaxed shadow-sm md:max-w-[75%]";

  const studentBot =
    "bg-gradient-to-br from-sky-100 to-sky-50 border-2 border-sky-200/80 text-slate-800";
  const studentUser =
    "bg-gradient-to-br from-yellow-100 to-amber-50 border border-amber-200/70 text-slate-800";

  const employeeBot =
    "bg-gradient-to-br from-slate-50 to-blue-50 border border-slate-200/70 text-slate-800";
  const employeeUser =
    "bg-gradient-to-br from-purple-200 to-indigo-200 text-slate-800";

  const isStudentBot = theme === "student" && !isUser;
  const isEmployeeBot = theme === "employee" && !isUser;

  const bubbleClass =
    theme === "student"
      ? isUser
        ? studentUser
        : studentBot
      : isUser
        ? employeeUser
        : employeeBot;

  const containerClass = isUser
    ? "flex justify-end"
    : "flex justify-start";

  // Special teddy-head shaped bubble for student chatbot replies
  if (isStudentBot) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="flex justify-start"
      >
        <div className="flex items-end gap-3">
          <div className="mb-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink-100 shadow-sm sm:h-12 sm:w-12">
            <img
              src={teddyAvatar}
              alt="Comrade Bear"
              className="h-10 w-10 object-contain sm:h-11 sm:w-11"
            />
          </div>

          <div className="relative">
            {/* Ears */}
            <div className="pointer-events-none absolute -top-2 left-2 h-4 w-4 rounded-full bg-sky-100 border border-sky-200/80 shadow-sm sm:h-5 sm:w-5" />
            <div className="pointer-events-none absolute -top-2 right-2 h-4 w-4 rounded-full bg-sky-100 border border-sky-200/80 shadow-sm sm:h-5 sm:w-5" />

            {/* Head bubble */}
            <div
              className={[
                base,
                bubbleClass,
                "relative rounded-full px-5 pb-3 pt-5 sm:px-6 sm:pb-3.5 sm:pt-6",
              ].join(" ")}
            >
              <p className="whitespace-pre-wrap text-[0.85rem] sm:text-sm">
                {text}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={containerClass}
    >
      {isEmployeeBot ? (
        <div className="flex items-end gap-3">
          <div className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 shadow-sm">
            <img
              src={owlAvatar}
              alt="Comrade Owl"
              className="h-8 w-8 object-contain"
            />
          </div>
          <div className={`${base} ${bubbleClass}`}>
            <p className="whitespace-pre-wrap">{text}</p>
          </div>
        </div>
      ) : (
        <div className={`${base} ${bubbleClass}`}>
          <p className="whitespace-pre-wrap">{text}</p>
        </div>
      )}
    </motion.div>
  );
}


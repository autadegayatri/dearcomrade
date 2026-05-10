import { Link, NavLink, useLocation } from "react-router-dom";
import { FaComments } from "react-icons/fa";

function clsx(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function Navbar() {
  const location = useLocation();
  const isChat =
    location.pathname === "/student-chat" || location.pathname === "/employee-chat";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-sm">
            <FaComments />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-900">Dear Comrade</div>
            <div className="text-xs text-slate-500">
              AI Emotional Support System
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-2 text-sm">
          <NavLink
            to="/"
            className={({ isActive }) =>
              clsx(
                "rounded-full px-3 py-1.5 transition hover:bg-slate-100",
                isActive ? "bg-slate-100 text-slate-900" : "text-slate-600"
              )
            }
          >
            Register
          </NavLink>
          <NavLink
            to="/login"
            className={({ isActive }) =>
              clsx(
                "rounded-full px-3 py-1.5 transition hover:bg-slate-100",
                isActive ? "bg-slate-100 text-slate-900" : "text-slate-600"
              )
            }
          >
            Login
          </NavLink>

          {isChat ? (
            <button
              type="button"
              className="ml-2 rounded-full bg-slate-900 px-3 py-1.5 text-white shadow-sm transition hover:bg-slate-800"
              onClick={() => {
                localStorage.removeItem("user");
                localStorage.removeItem("dearComrade:user");
                window.location.href = "/";
              }}
            >
              Logout
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}


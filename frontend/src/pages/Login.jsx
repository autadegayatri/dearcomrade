import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaSignInAlt } from "react-icons/fa";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/rb.png";

export default function Login() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function readStoredUser() {
    const rawPrimary = localStorage.getItem("user");
    if (rawPrimary) return JSON.parse(rawPrimary);

    // Back-compat for older key used by existing pages
    const rawLegacy = localStorage.getItem("dearComrade:user");
    if (rawLegacy) {
      const legacy = JSON.parse(rawLegacy);
      return {
        name: legacy.name ?? legacy.fullName ?? "",
        username: legacy.username ?? "",
        email: legacy.email ?? "",
        password: legacy.password ?? "",
        age: legacy.age ?? "",
        userType: legacy.userType ?? "",
      };
    }

    return null;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    const user = readStoredUser();
    if (!user) {
      setError("No registration found on this device. Please register first.");
      return;
    }

    const id = identifier.trim().toLowerCase();
    if (!id) {
      setError("Please enter your username or email.");
      return;
    }

    let loginEmail = id;
    if (!id.includes("@")) {
      if (id === (user.username || "").toLowerCase()) {
        loginEmail = (user.email || "").toLowerCase();
      } else {
        setError("Invalid username/email.");
        return;
      }
    } else if (id !== (user.email || "").toLowerCase()) {
      setError("The email does not match the registration on this device.");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, loginEmail, password);

      if (Number(user.age) <= 18) navigate("/student-chat");
      else navigate("/employee-chat");
    } catch (firebaseError) {
      console.error(firebaseError);
      if (firebaseError.code === "auth/invalid-credential" || firebaseError.code === "auth/wrong-password") {
        setError("Incorrect email or password.");
      } else {
        setError("Failed to login: " + firebaseError.message);
      }
    }
  }

  return (
    <div 
      className="min-h-[calc(100vh-60px)]"
      style={{ background: "linear-gradient(135deg, #f5e6ff, #e6f7ff, #e8ffe8, #fff4e6)" }}
    >
      <div className="mx-auto flex min-h-[calc(100vh-60px)] max-w-md items-center justify-center px-4 py-10">
        
        {/* Outer Container Card */}
        <div className="w-full rounded-3xl border border-slate-200/50 bg-white/60 p-4 shadow-xl backdrop-blur-md sm:p-6 transition-all duration-300">
          
          {/* Inner Form Box */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex justify-center">
              <img src={logo} alt="Dear Comrade Logo" className="w-[80px] h-auto object-contain drop-shadow-sm" />
            </div>
            <div className="text-center">
              <h1 className="text-xl font-semibold text-slate-900">Welcome back</h1>
              <p className="mt-1 text-sm text-slate-600">
                Log in using your username or email address.
              </p>
            </div>

            <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Username or Email <span className="text-rose-600">*</span>
                </label>
                <input
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError("");
                  }}
                  placeholder="username or you@example.com"
                  className="w-full rounded-full border border-slate-200 bg-white/90 px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Password <span className="text-rose-600">*</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-full border border-slate-200 bg-white/90 px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                />
              </div>

              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow-md active:scale-[0.98]"
              >
                <FaSignInAlt />
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}


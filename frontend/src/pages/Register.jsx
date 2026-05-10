import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaLock, FaUser } from "react-icons/fa";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/rb.png";

function isValidEmail(email) {
  return /^[a-zA-Z0-9]+@[a-zA-Z]+\.[a-zA-Z]+$/.test(email);
}

function isValidUsername(username) {
  return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/.test(username);
}

function digitsOnly(value) {
  return value.replace(/\D/g, "");
}

export default function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState("");
  const [trustedContact, setTrustedContact] = useState("");

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
    language: "",

    // employee
    employeeContact: "",
    trustedContactPhone: "",
    trustedContactEmail: "",

    // student
    guardianPhone: "",
    guardianEmail: "",
  });

  const [errors, setErrors] = useState({});

  const trustedDetailsVisible = useMemo(() => {
    return userType === "employee" && Boolean(trustedContact);
  }, [userType, trustedContact]);

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function validate() {
    const next = {};

    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!form.username.trim()) next.username = "Username is required.";
    else if (!isValidUsername(form.username.trim()))
      next.username =
        "Username must be at least 8 characters and contain both letters and numbers.";

    if (!form.email.trim()) next.email = "Email is required.";
    else if (!isValidEmail(form.email.trim()))
      next.email = "Please enter a valid email address.";

    if (!form.password) next.password = "Password is required.";
    else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_]).{6,}$/.test(form.password))
      next.password = "Password must contain at least 6 characters including uppercase, lowercase, and a special character.";

    if (!form.confirmPassword) next.confirmPassword = "Please confirm password.";
    else if (form.confirmPassword !== form.password)
      next.confirmPassword = "Passwords do not match.";

    if (!userType) next.userType = "Please select a user type.";

    if (!form.age) next.age = "Age is required.";
    else if (Number.isNaN(Number(form.age))) next.age = "Age must be numeric.";
    else {
      const ageVal = Number(form.age);
      if (userType === "student" && (ageVal <= 0 || ageVal > 18)) {
        next.age = "Student age must be between 1 and 18.";
      }
      if (userType === "employee" && (ageVal <= 18 || ageVal > 60)) {
        next.age = "Employee age must be between 19 and 60.";
      }
    }

    if (!form.language) next.language = "Please select a preferred language.";

    if (userType === "employee") {
      if (!form.employeeContact.trim())
        next.employeeContact = "Contact number is required.";
      else if (!/^[0-9]{10}$/.test(form.employeeContact.trim()))
        next.employeeContact = "Please enter a valid 10-digit phone number.";

      if (!trustedContact) next.trustedContact = "Please select a trusted contact.";

      if (trustedDetailsVisible) {
        if (!form.trustedContactPhone.trim())
          next.trustedContactPhone = "Trusted contact phone is required.";
        else if (!/^[0-9]{10}$/.test(form.trustedContactPhone.trim()))
          next.trustedContactPhone =
            "Please enter a valid 10-digit phone number.";

        if (!form.trustedContactEmail.trim())
          next.trustedContactEmail = "Trusted contact email is required.";
        else if (!isValidEmail(form.trustedContactEmail.trim()))
          next.trustedContactEmail =
            "Please enter a valid trusted contact email address.";
      }
    }

    if (userType === "student") {
      if (!form.guardianPhone.trim())
        next.guardianPhone = "Parent / guardian phone is required.";
      else if (!/^[0-9]{10}$/.test(form.guardianPhone.trim()))
        next.guardianPhone =
          "Please enter a valid 10-digit phone number.";

      if (!form.guardianEmail.trim())
        next.guardianEmail = "Parent / guardian email is required.";
      else if (!isValidEmail(form.guardianEmail.trim()))
        next.guardianEmail =
          "Please enter a valid parent / guardian email address.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    try {
      await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);

      const age = Number(form.age);

      // Hackathon prototype storage (required keys)
      const user = {
        name: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        age,
        userType,
      };
      localStorage.setItem("user", JSON.stringify(user));

      // Preserve richer payload for any existing UI bits
      const payload = {
        ...user,
        language: form.language,
        employeeDetails:
          userType === "employee"
            ? {
                contactNumber: form.employeeContact,
                trustedContact,
                trustedContactPhone: form.trustedContactPhone,
                trustedContactEmail: form.trustedContactEmail,
              }
            : null,
        guardianDetails:
          userType === "student"
            ? {
                guardianPhone: form.guardianPhone,
                guardianEmail: form.guardianEmail,
              }
            : null,
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem("dearComrade:user", JSON.stringify(payload));

      navigate("/login");
    } catch (firebaseError) {
      console.error(firebaseError);
      let errorMsg = "Failed to create account. Please try again.";
      if (firebaseError.code === "auth/email-already-in-use") {
        errorMsg = "This email is already registered. Please log in.";
      } else if (firebaseError.code === "auth/weak-password") {
        errorMsg = "Password is too weak according to Firebase.";
      }
      setErrors((prev) => ({ ...prev, email: errorMsg }));
    }
  }

  return (
    <div 
      className="min-h-[calc(100vh-60px)]"
      style={{ background: "linear-gradient(135deg, #f5e6ff, #e6f7ff, #e8ffe8, #fff4e6)" }}
    >
      <div className="mx-auto flex min-h-[calc(100vh-60px)] max-w-2xl items-center justify-center px-4 py-8 md:py-12">
        
        {/* Outer Container Card */}
        <section className="w-full rounded-3xl border border-slate-200/50 bg-white/60 p-4 shadow-xl backdrop-blur-md sm:p-6 transition-all duration-300">
          
          {/* Inner Form Box */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 md:p-8 shadow-sm">
            <div className="mb-4 flex justify-center">
              <img src={logo} alt="Dear Comrade Logo" className="w-[80px] h-auto object-contain drop-shadow-sm" />
            </div>
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-semibold text-slate-900">
                Create your account
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Sign up to get personalized emotional support when you need it.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-4">
                <Field
                  label="Full Name"
                  value={form.fullName}
                  onChange={(v) => setField("fullName", v)}
                  error={errors.fullName}
                  placeholder="Enter your full name"
                />
                <Field
                  label="Username"
                  value={form.username}
                  onChange={(v) => setField("username", v)}
                  error={errors.username}
                  placeholder="Choose a username (letters + numbers)"
                />
                <Field
                  label="Email Address"
                  value={form.email}
                  onChange={(v) => setField("email", v)}
                  error={errors.email}
                  placeholder="you@example.com"
                  type="email"
                />
                <p className="text-xs text-slate-500">
                  You can log in using your username or email address.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Password"
                  value={form.password}
                  onChange={(v) => setField("password", v)}
                  error={errors.password}
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  leftIcon={<FaLock />}
                />
                <Field
                  label="Confirm Password"
                  value={form.confirmPassword}
                  onChange={(v) => setField("confirmPassword", v)}
                  error={errors.confirmPassword}
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  leftIcon={<FaLock />}
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-200 transition"
                />
                Show passwords
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="User Type"
                  value={userType}
                  onChange={(v) => {
                    setUserType(v);
                    setErrors((prev) => ({ ...prev, userType: "" }));
                    // reset dependent
                    setTrustedContact("");
                    setField("trustedContactPhone", "");
                    setField("trustedContactEmail", "");
                  }}
                  error={errors.userType}
                  options={[
                    { value: "", label: "Select user type" },
                    { value: "student", label: "Student" },
                    { value: "employee", label: "Employee" },
                  ]}
                />

                <Field
                  label="Age"
                  value={form.age}
                  onChange={(v) => setField("age", v)}
                  error={errors.age}
                  type="number"
                  placeholder="e.g., 18"
                />
              </div>

              <Select
                label="Preferred Language"
                value={form.language}
                onChange={(v) => setField("language", v)}
                error={errors.language}
                options={[
                  { value: "", label: "Select language" },
                  { value: "english", label: "English" },
                  { value: "hindi", label: "Hindi" },
                  { value: "marathi", label: "Marathi" },
                  { value: "other", label: "Other" },
                ]}
              />

              {/* Dynamic sections */}
              {userType === "employee" ? (
                <div className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-indigo-50 p-5">
                  <div className="mb-3 text-sm font-semibold text-slate-900">
                    Employee Details
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                      label="Contact Number"
                      value={form.employeeContact}
                      onChange={(v) =>
                        setField("employeeContact", digitsOnly(v).slice(0, 15))
                      }
                      error={errors.employeeContact}
                      placeholder="Digits only"
                    />

                    <Select
                      label="Trusted Contact"
                      value={trustedContact}
                      onChange={(v) => {
                        setTrustedContact(v);
                        setErrors((prev) => ({ ...prev, trustedContact: "" }));
                        // show/hide details based on selection
                        if (!v) {
                          setField("trustedContactPhone", "");
                          setField("trustedContactEmail", "");
                        }
                      }}
                      error={errors.trustedContact}
                      options={[
                        { value: "", label: "Select trusted contact" },
                        { value: "parent", label: "Parent" },
                        { value: "mentor", label: "Mentor" },
                        { value: "friend", label: "Friend" },
                        { value: "manager_hr", label: "Manager / HR" },
                        { value: "company_counselor", label: "Company Counselor" },
                      ]}
                    />
                  </div>

                  {trustedDetailsVisible ? (
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field
                        label="Trusted Contact Phone Number"
                        value={form.trustedContactPhone}
                        onChange={(v) =>
                          setField("trustedContactPhone", digitsOnly(v).slice(0, 15))
                        }
                        error={errors.trustedContactPhone}
                        placeholder="Digits only"
                      />
                      <Field
                        label="Trusted Contact Email Address"
                        value={form.trustedContactEmail}
                        onChange={(v) => setField("trustedContactEmail", v)}
                        error={errors.trustedContactEmail}
                        type="email"
                        placeholder="trusted@example.com"
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}

              {userType === "student" ? (
                <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-yellow-50 to-emerald-50 p-5">
                  <div className="mb-3 text-sm font-semibold text-slate-900">
                    Parent / Guardian Details
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <Field
                      label="Parent / Guardian Phone Number"
                      value={form.guardianPhone}
                      onChange={(v) =>
                        setField("guardianPhone", digitsOnly(v).slice(0, 15))
                      }
                      error={errors.guardianPhone}
                      placeholder="Digits only"
                    />
                    <Field
                      label="Parent / Guardian Email Address"
                      value={form.guardianEmail}
                      onChange={(v) => setField("guardianEmail", v)}
                      error={errors.guardianEmail}
                      type="email"
                      placeholder="parent.guardian@example.com"
                    />
                  </div>
                </div>
              ) : null}

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-105 hover:shadow-md active:scale-[0.98]"
              >
                <FaUser className="text-sm" />
                Create Account
              </button>

              <p className="mt-1 text-xs text-slate-500 text-center">
                By continuing, you agree to receive supportive notifications and
                resources from Dear Comrade.
              </p>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  type = "text",
  leftIcon,
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label} <span className="text-rose-600">*</span>
      </label>
      <div className="relative">
        {leftIcon ? (
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {leftIcon}
          </div>
        ) : null}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={[
            "w-full rounded-full border bg-white/90 px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition",
            leftIcon ? "pl-10" : "",
            error
              ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              : "border-slate-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-100",
          ].join(" ")}
        />
      </div>
      <div className="mt-1 min-h-[16px] text-xs text-rose-600">
        {error || ""}
      </div>
    </div>
  );
}

function Select({ label, value, onChange, error, options }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label} <span className="text-rose-600">*</span>
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={[
          "w-full rounded-full border bg-white/90 px-4 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition",
          error
            ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
            : "border-slate-200 focus:border-sky-400 focus:ring-4 focus:ring-sky-100",
        ].join(" ")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <div className="mt-1 min-h-[16px] text-xs text-rose-600">
        {error || ""}
      </div>
    </div>
  );
}


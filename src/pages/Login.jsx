import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import Modal from "../components/modal/Modal";
import { loginAdmin, registerAdmin, verifyOtp, sendOtp, resetPassword } from "../api/adminApi";

const BG_IMAGES = [
  "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?q=80&w=1600",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1600",
];

export default function Login({ defaultRegister = false }) {
  // ── PANEL TOGGLE STATE ──
  const [isRegister, setIsRegister] = useState(defaultRegister);

  // ── LOGIN FORM STATE ──
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginSuccess, setLoginSuccess] = useState("");
  const [loginValErrors, setLoginValErrors] = useState({});
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // ── REGISTRATION FORM STATE ──
  const [registerData, setRegisterData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");
  const [registerValErrors, setRegisterValErrors] = useState({});
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // ── OTP & PASSWORD RESET STATE ──
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [reference, setReference] = useState("");
  const [step, setStep] = useState(1);
  const [newPassword, setNewPassword] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);

  // ── BACKGROUND ROTATION STATE ──
  const [currentBg, setCurrentBg] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransitioning(true);
      setTimeout(() => {
        setCurrentBg((prev) => (prev + 1) % BG_IMAGES.length);
        setTransitioning(false);
      }, 1000);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const nextBg = (currentBg + 1) % BG_IMAGES.length;

  // ── INPUT CHANGE HANDLERS ──
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    if (loginError) setLoginError("");
    if (loginValErrors[name]) {
      setLoginValErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
    if (registerError) setRegisterError("");
    if (registerValErrors[name]) {
      setRegisterValErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // ── OTP HANDLERS ──
  const handleSendOtp = async () => {
    if (!email) return alert("Please enter your email");
    try {
      const res = await sendOtp(email);
      setReference(res.data.reference);
      setStep(2);
    } catch (err) {
      alert(err.message || "Failed to send OTP");
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return alert("Please enter OTP");
    try {
      await verifyOtp(reference, otp);
      setStep(3);
    } catch (err) {
      alert("Invalid OTP");
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      return alert("Password must be at least 6 characters");
    }
    try {
      await resetPassword(email, newPassword);
      alert("Password changed successfully");
      setShowForgotModal(false);
    } catch (err) {
      alert("Reset failed");
    }
  };

  // ── FORM SUBMISSIONS ──
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    setLoginSuccess("");
    setLoginValErrors({});

    // Simple validation
    const errors = {};
    if (!loginData.email) errors.email = "Email is required";
    if (!loginData.password) errors.password = "Password is required";

    if (Object.keys(errors).length > 0) {
      setLoginValErrors(errors);
      setLoginLoading(false);
      return;
    }

    try {
      const response = await loginAdmin({
        email: loginData.email,
        password: loginData.password,
      });

      setLoginSuccess("Login successful! Redirecting...");
      if (response.success && response.data?.admin) {
        const admin = response.data.admin;
        Cookies.set("adminToken", response?.data?.token);
        Cookies.set("adminId", admin._id, { expires: 7 });
        localStorage.setItem("adminData", JSON.stringify(admin));
      }
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1500);
    } catch (error) {
      console.error(error);
      setLoginError(error.message || error.error || "Login failed. Please check your credentials.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegisterLoading(true);
    setRegisterError("");
    setRegisterSuccess("");
    setRegisterValErrors({});

    // Registration validation
    const errors = {};
    if (!registerData.fullName.trim()) {
      errors.fullName = "Full Name is required";
    } else if (registerData.fullName.trim().length < 2) {
      errors.fullName = "Name must be at least 2 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!registerData.email) {
      errors.email = "Email is required";
    } else if (!emailRegex.test(registerData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!registerData.password) {
      errors.password = "Password is required";
    } else if (registerData.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }

    if (registerData.password !== registerData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
      setRegisterValErrors(errors);
      setRegisterLoading(false);
      return;
    }

    try {
      await registerAdmin({
        name: registerData.fullName,
        email: registerData.email,
        password: registerData.password,
      });

      setRegisterSuccess("Registration successful! Switching to Sign In...");
      setRegisterData({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
      setTimeout(() => {
        setIsRegister(false);
        setRegisterSuccess("");
      }, 2000);
    } catch (error) {
      console.error(error);
      setRegisterError(error.message || error.error || "Registration failed. Try again.");
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <style>{`
        @keyframes kenBurns {
          0%   { transform: scale(1.0) translate(0%, 0%); }
          100% { transform: scale(1.12) translate(-2%, -1.5%); }
        }
        .kb-animate { animation: kenBurns 8s ease-in-out forwards; }
      `}</style>

      {/* ── ANIMATED BACKGROUND ── */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <img
          key={`current-${currentBg}`}
          src={BG_IMAGES[currentBg]}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover kb-animate transition-opacity duration-1000 ${transitioning ? "opacity-0" : "opacity-100"
            }`}
        />
        <img
          key={`next-${nextBg}`}
          src={BG_IMAGES[nextBg]}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${transitioning ? "opacity-100" : "opacity-0"
            }`}
        />
        <div className="absolute inset-0 bg-blue-950/50 backdrop-blur-[10px]" />
      </div>

      {/* ── CENTRALIZED DYNAMIC WRAPPER ── */}
      <div className="relative z-10 w-full max-w-5xl h-[500px] bg-white rounded-3xl shadow-[0_8px_48px_rgba(0,0,0,0.4)] overflow-hidden hidden lg:block">

        {/* ── SLIDING BLUE PANEL ── */}
        <div
          className="absolute top-0 bottom-0 w-1/2 z-20 transition-transform duration-700 ease-in-out bg-gradient-to-br from-blue-900 via-blue-700 to-blue-600 p-12 text-white flex flex-col justify-between overflow-hidden"
          style={{
            transform: isRegister ? "translateX(100%)" : "translateX(0%)",
            left: 0,
          }}
        >
          {/* Decorative rings inside Blue Panel */}
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute top-14 right-8 w-52 h-52 rounded-full border border-white/10 pointer-events-none" />
          <div className="absolute top-24 right-16 w-32 h-32 rounded-full border border-white/10 pointer-events-none" />

          {/* Logo / Brand */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg border border-white/20">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <span className="text-white font-bold text-xl tracking-tight">Vatadya</span>
          </div>

          {/* Sliding Contents inside Panel */}
          <div className="relative z-10 flex flex-col justify-center flex-1 py-10">
            <div className="transition-all duration-700">
              {!isRegister ? (
                <div className="animate-fade-in space-y-4">
                  <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
                    Explore the peaks
                    <br />
                    <span className="text-blue-200 font-light font-serif">with Vatadya</span>
                  </h1>
                  <p className="text-blue-100/80 text-sm leading-relaxed max-w-sm">
                    Manage trails, slots, coupons, stay details, and lead adventure seekers across 28 breath-taking regions.
                  </p>
                  <div className="pt-4 flex flex-col gap-3">
                    <div className="flex items-center gap-3 text-blue-100/90 text-sm">
                      <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-xs">🏔️</div>
                      <span>Comprehensive Route Planning</span>
                    </div>
                    <div className="flex items-center gap-3 text-blue-100/90 text-sm">
                      <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-xs">📊</div>
                      <span>Advanced Analytics Dashboard</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-fade-in space-y-4">
                  <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
                    Start Your
                    <br />
                    <span className="text-blue-200 font-light font-serif">Journey Here</span>
                  </h1>
                  <p className="text-blue-100/80 text-sm leading-relaxed max-w-sm">
                    Already registered as an expedition administrator? Join back in to access the control center.
                  </p>
                  <div className="pt-4 flex flex-col gap-3">
                    <div className="flex items-center gap-3 text-blue-100/90 text-sm">
                      <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-xs">🛡️</div>
                      <span>Authorized Staff Credentials</span>
                    </div>
                    <div className="flex items-center gap-3 text-blue-100/90 text-sm">
                      <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center text-xs">⚡</div>
                      <span>Instant Booking Controls</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Call to Action for switching */}
          <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6">
            <span className="text-xs text-blue-200">
              {!isRegister ? "New Administrator?" : "Have an Admin account?"}
            </span>
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="px-5 py-2 border border-white/40 hover:border-white hover:bg-white/10 text-white font-bold text-xs rounded-xl tracking-wider uppercase transition-all duration-300 transform active:scale-95"
            >
              {!isRegister ? "Create Account" : "Sign In"}
            </button>
          </div>
        </div>

        {/* ── LEFT SIDE CONTENT: REGISTRATION FORM ── */}
        <div
          className="absolute top-0 bottom-0 left-0 w-1/2 flex flex-col justify-center px-16 py-12 transition-all duration-700 bg-white"
          style={{
            opacity: isRegister ? 1 : 0,
            transform: isRegister ? "translateX(0px)" : "translateX(-30px)",
            pointerEvents: isRegister ? "auto" : "none",
          }}
        >
          <div className="mb-6">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-md">
              Create Admin Account
            </span>
            <h2 className="text-2xl font-black text-gray-900 mt-3 tracking-tight">Register new admin</h2>
            <p className="text-xs text-gray-400 mt-1">Get authorized access to control panel</p>
          </div>

          {registerError && (
            <div className="mb-4 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-xl flex items-center gap-2">
              <span>⚠️</span> {registerError}
            </div>
          )}

          {registerSuccess && (
            <div className="mb-4 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-3.5 py-2.5 rounded-xl flex items-center gap-2">
              <span>✅</span> {registerSuccess}
            </div>
          )}

          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                name="fullName"
                value={registerData.fullName}
                onChange={handleRegisterChange}
                placeholder="John Doe"
                className={`w-full px-3.5 py-2.5 text-xs border rounded-xl outline-none transition-all ${registerValErrors.fullName
                  ? "border-red-400 bg-red-50 focus:border-red-500"
                  : "border-gray-200 bg-gray-50 focus:border-blue-500 focus:bg-white"
                  }`}
              />
              {registerValErrors.fullName && (
                <span className="text-[10px] text-red-500 font-medium block mt-1">{registerValErrors.fullName}</span>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={registerData.email}
                onChange={handleRegisterChange}
                placeholder="admin@vatadya.com"
                className={`w-full px-3.5 py-2.5 text-xs border rounded-xl outline-none transition-all ${registerValErrors.email
                  ? "border-red-400 bg-red-50 focus:border-red-500"
                  : "border-gray-200 bg-gray-50 focus:border-blue-500 focus:bg-white"
                  }`}
              />
              {registerValErrors.email && (
                <span className="text-[10px] text-red-500 font-medium block mt-1">{registerValErrors.email}</span>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showRegPassword ? "text" : "password"}
                  name="password"
                  value={registerData.password}
                  onChange={handleRegisterChange}
                  placeholder="••••••••"
                  className={`w-full pl-3.5 pr-10 py-2.5 text-xs border rounded-xl outline-none transition-all ${registerValErrors.password
                    ? "border-red-400 bg-red-50 focus:border-red-500"
                    : "border-gray-200 bg-gray-50 focus:border-blue-500 focus:bg-white"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(!showRegPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 text-xs"
                >
                  {showRegPassword ? "Hide" : "Show"}
                </button>
              </div>
              {registerValErrors.password && (
                <span className="text-[10px] text-red-500 font-medium block mt-1">{registerValErrors.password}</span>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm Password</label>
              <div className="relative">
                <input
                  type={showRegConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={registerData.confirmPassword}
                  onChange={handleRegisterChange}
                  placeholder="••••••••"
                  className={`w-full pl-3.5 pr-10 py-2.5 text-xs border rounded-xl outline-none transition-all ${registerValErrors.confirmPassword
                    ? "border-red-400 bg-red-50 focus:border-red-500"
                    : "border-gray-200 bg-gray-50 focus:border-blue-500 focus:bg-white"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 text-xs"
                >
                  {showRegConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
              {registerValErrors.confirmPassword && (
                <span className="text-[10px] text-red-500 font-medium block mt-1">{registerValErrors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={registerLoading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {registerLoading ? "Registering..." : "Create Account"}
            </button>
          </form>
        </div>

        {/* ── RIGHT SIDE CONTENT: LOGIN FORM ── */}
        <div
          className="absolute top-0 bottom-0 right-0 w-1/2 flex flex-col justify-center px-16 py-12 transition-all duration-700 bg-white"
          style={{
            opacity: isRegister ? 0 : 1,
            transform: isRegister ? "translateX(30px)" : "translateX(0px)",
            pointerEvents: isRegister ? "none" : "auto",
          }}
        >
          <div className="mb-6">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2.5 py-1 rounded-md">
              Admin Portal
            </span>
            <h2 className="text-2xl font-black text-gray-900 mt-3 tracking-tight">Welcome Back</h2>
            <p className="text-xs text-gray-400 mt-1">Sign in to control dashboard access</p>
          </div>

          {loginError && (
            <div className="mb-4 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3.5 py-2.5 rounded-xl flex items-center gap-2">
              <span>⚠️</span> {loginError}
            </div>
          )}

          {loginSuccess && (
            <div className="mb-4 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-3.5 py-2.5 rounded-xl flex items-center gap-2">
              <span>✅</span> {loginSuccess}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
              <input
                type="email"
                name="email"
                value={loginData.email}
                onChange={handleLoginChange}
                placeholder="admin@vatadya.com"
                className={`w-full px-3.5 py-2.5 text-xs border rounded-xl outline-none transition-all ${loginValErrors.email
                  ? "border-red-400 bg-red-50 focus:border-red-500"
                  : "border-gray-200 bg-gray-50 focus:border-blue-500 focus:bg-white"
                  }`}
              />
              {loginValErrors.email && (
                <span className="text-[10px] text-red-500 font-medium block mt-1">{loginValErrors.email}</span>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-gray-700">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(true);
                    setStep(1);
                  }}
                  className="text-[11px] text-blue-500 hover:text-blue-700 font-semibold"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  placeholder="••••••••"
                  className={`w-full pl-3.5 pr-10 py-2.5 text-xs border rounded-xl outline-none transition-all ${loginValErrors.password
                    ? "border-red-400 bg-red-50 focus:border-red-500"
                    : "border-gray-200 bg-gray-50 focus:border-blue-500 focus:bg-white"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 text-xs"
                >
                  {showLoginPassword ? "Hide" : "Show"}
                </button>
              </div>
              {loginValErrors.password && (
                <span className="text-[10px] text-red-500 font-medium block mt-1">{loginValErrors.password}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl transition shadow-md hover:shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loginLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>

      {/* ── RESPONSIVE MOBILE ACCORDION (FALLBACK FOR MOBILE SCREEN) ── */}
      <div className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] p-6 lg:hidden">
        {/* Mobile Header Banner */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <span className="font-bold text-lg text-blue-900">Vatadya</span>
        </div>

        {/* Dynamic Mobile Switcher Form */}
        {!isRegister ? (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-900">Welcome Back</h2>
              <p className="text-xs text-gray-400">Sign in to control dashboard access</p>
            </div>

            {loginError && <div className="mb-4 text-xs font-semibold text-red-700 bg-red-50 p-2.5 rounded-xl">{loginError}</div>}
            {loginSuccess && <div className="mb-4 text-xs font-semibold text-green-700 bg-green-50 p-2.5 rounded-xl">{loginSuccess}</div>}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="w-full px-3.5 py-2.5 text-xs border rounded-xl bg-gray-50 outline-none"
                  placeholder="admin@vatadya.com"
                />
                {loginValErrors.email && <span className="text-[10px] text-red-500 mt-1 block">{loginValErrors.email}</span>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotModal(true);
                      setStep(1);
                    }}
                    className="text-[10px] text-blue-500 font-semibold"
                  >
                    Forgot?
                  </button>
                </div>
                <input
                  type="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className="w-full px-3.5 py-2.5 text-xs border rounded-xl bg-gray-50 outline-none"
                  placeholder="••••••••"
                />
                {loginValErrors.password && <span className="text-[10px] text-red-500 mt-1 block">{loginValErrors.password}</span>}
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-60"
              >
                {loginLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <p className="text-center text-xs text-gray-500 mt-6">
              Don't have an account?{" "}
              <button onClick={() => setIsRegister(true)} className="text-blue-600 font-bold">
                Create one now
              </button>
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-gray-900">Create Account</h2>
              <p className="text-xs text-gray-400">Register as a control panel administrator</p>
            </div>

            {registerError && <div className="mb-4 text-xs font-semibold text-red-700 bg-red-50 p-2.5 rounded-xl">{registerError}</div>}
            {registerSuccess && <div className="mb-4 text-xs font-semibold text-green-700 bg-green-50 p-2.5 rounded-xl">{registerSuccess}</div>}

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={registerData.fullName}
                  onChange={handleRegisterChange}
                  className="w-full px-3.5 py-2.5 text-xs border rounded-xl bg-gray-50 outline-none"
                  placeholder="John Doe"
                />
                {registerValErrors.fullName && <span className="text-[10px] text-red-500 mt-1 block">{registerValErrors.fullName}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={registerData.email}
                  onChange={handleRegisterChange}
                  className="w-full px-3.5 py-2.5 text-xs border rounded-xl bg-gray-50 outline-none"
                  placeholder="admin@vatadya.com"
                />
                {registerValErrors.email && <span className="text-[10px] text-red-500 mt-1 block">{registerValErrors.email}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  value={registerData.password}
                  onChange={handleRegisterChange}
                  className="w-full px-3.5 py-2.5 text-xs border rounded-xl bg-gray-50 outline-none"
                  placeholder="••••••••"
                />
                {registerValErrors.password && <span className="text-[10px] text-red-500 mt-1 block">{registerValErrors.password}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={registerData.confirmPassword}
                  onChange={handleRegisterChange}
                  className="w-full px-3.5 py-2.5 text-xs border rounded-xl bg-gray-50 outline-none"
                  placeholder="••••••••"
                />
                {registerValErrors.confirmPassword && <span className="text-[10px] text-red-500 mt-1 block">{registerValErrors.confirmPassword}</span>}
              </div>

              <button
                type="submit"
                disabled={registerLoading}
                className="w-full py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-60"
              >
                {registerLoading ? "Registering..." : "Create Account"}
              </button>
            </form>

            <p className="text-center text-xs text-gray-500 mt-6">
              Already have an account?{" "}
              <button onClick={() => setIsRegister(false)} className="text-blue-600 font-bold">
                Sign In
              </button>
            </p>
          </div>
        )}
      </div>

      {/* ── FORGOT PASSWORD MODAL ── */}
      <Modal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
        title="Reset Password"
        size="sm"
      >
        {step === 1 && (
          <div className="p-1">
            <p className="text-xs text-gray-400 mb-3">Enter your registered email address to receive an OTP code.</p>
            <input
              type="email"
              placeholder="Enter email"
              className="w-full border p-2 text-xs rounded mb-3 outline-none"
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              onClick={handleSendOtp}
              className="w-full bg-blue-600 text-white py-2 text-xs font-bold rounded shadow"
            >
              Send OTP
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="p-1">
            <p className="text-xs text-gray-400 mb-3">Enter the verification OTP code sent to your inbox.</p>
            <input
              type="text"
              placeholder="Enter OTP"
              className="w-full border p-2 text-xs rounded mb-3 outline-none"
              onChange={(e) => setOtp(e.target.value)}
            />
            <button
              onClick={handleVerifyOtp}
              className="w-full bg-blue-600 text-white py-2 text-xs font-bold rounded shadow"
            >
              Verify OTP
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="p-1">
            <p className="text-xs text-gray-400 mb-3">Type your new secure administrator password below.</p>
            <input
              type="password"
              placeholder="New password"
              className="w-full border p-2 text-xs rounded mb-3 outline-none"
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <button
              onClick={handleResetPassword}
              className="w-full bg-green-600 text-white py-2 text-xs font-bold rounded shadow"
            >
              Reset Password
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}

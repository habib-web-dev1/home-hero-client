import { startDemo } from "../config/demo";
import { useState } from "react";
import { Navigate, Link, useLocation, useNavigate } from "react-router";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { FiEye, FiEyeOff, FiUser, FiShield, FiTool } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { toast } from "react-toastify";
import { auth } from "../firebase/firebaseConfig";
import { useAuth } from "../context/useAuth";
import { privateApi } from "../config/privateApi";
import { API_ENDPOINTS } from "../config/api";

export default function Login({ register = false }) {
  const { user: account, loading, signIn, createUser, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (account?.demo) return <Navigate to="/dashboard" replace />;
  function preview(role) {
    try { startDemo(role); }
    catch { setError("Enable session storage to open a demo."); }
  }

  async function authenticate(form) {
    if (busy) return;
    setError("");
    if (register && form && (!form.name.trim() || !/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password))) {
      setError("Enter your name and use both uppercase and lowercase letters in the password.");
      return;
    }
    setBusy(true);
    try {
      const { user } = !form ? await signInWithPopup(auth, new GoogleAuthProvider()) :
        register ? await createUser(form.email.trim(), form.password) : await signIn(form.email.trim(), form.password);
      try {
        if (register && form) await updateUser({ displayName: form.name.trim(), photoURL: form.photoURL.trim() || null });
        await privateApi.post(API_ENDPOINTS.users, {
          name: user.displayName || user.email, photoURL: user.photoURL || null,
        });
      } catch {
        toast.warning("Signed in, but your profile could not sync. Save it again under Profile.");
      }
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      if (err.code === "auth/popup-closed-by-user") setError("Google sign-in was closed. Try again when ready.");
      else if (err.code === "auth/network-request-failed") setError("Check your connection and try again.");
      else setError(register ? "Could not create the account. Check your details or sign in if you already registered." :
        "Could not sign in. Check your details and try again.");
    } finally { setBusy(false); }
  }

  return <div className="market public-page">
    <div className="hh-wrap plan-split items-center">
      <div className="public-intro hidden md:block">
        <span className="public-label">HomeHero</span>
        <h2>Keep your home care plans together.</h2>
        <p>Save services, manage visits and see what’s due next in your care calendar.</p>
        <img src="/house.webp" width="1402" height="1122" className="w-3/4 mt-8" alt="" />
      </div>
      <form className="db-panel db-stack" onSubmit={event => {
        event.preventDefault();
        authenticate(Object.fromEntries(new FormData(event.currentTarget)));
      }}>
        <h1>{register ? "Create an account" : "Welcome back"}</h1>
        {register && <label>Name<input required className="db-control w-full mt-2" name="name" autoComplete="name" maxLength={80} /></label>}
        {!register && !account && <section className="border-b border-current/15 pb-5">
          <p className="text-sm mb-3">Explore with sample data. No account needed.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button type="button" className="visit-button flex flex-col items-center gap-1 py-3" disabled={busy || loading} onClick={() => preview("user")}>
              <FiUser size={20} />Demo user<small>Try bookings</small>
            </button>
            <button type="button" className="visit-button flex flex-col items-center gap-1 py-3" disabled={busy || loading} onClick={() => preview("provider")}>
              <FiTool size={20} />Demo provider<small>Manage jobs</small>
            </button>
            <button type="button" className="visit-button flex flex-col items-center gap-1 py-3" disabled={busy || loading} onClick={() => preview("admin")}>
              <FiShield size={20} />Demo admin<small>Read only</small>
            </button>
          </div>
        </section>}
        <label>Email<input className="db-control w-full mt-2" required type="email" name="email" autoComplete="email" /></label>
        {register && <label>Photo URL (optional)<input className="db-control w-full mt-2" name="photoURL" type="url" pattern="https://.+" maxLength={2048} placeholder="https://…" /></label>}
        <div>
          <label htmlFor="password">Password</label>
          <div className="relative mt-2">
            <input id="password" className="db-control w-full" style={{ paddingRight: 50 }} required name="password"
              type={visible ? "text" : "password"} minLength={register ? 6 : undefined} autoComplete={register ? "new-password" : "current-password"} />
            <button type="button" className="hh-icon absolute top-0 right-0" onClick={() => setVisible(!visible)}
              aria-label={visible ? "Hide password" : "Show password"}>{visible ? <FiEyeOff /> : <FiEye />}</button>
          </div>
          {register && <p className="text-sm mt-2">Use at least six characters with uppercase and lowercase letters.</p>}
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="hh-primary" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
        <button type="button" className="visit-button flex gap-2 items-center justify-center" disabled={busy} onClick={() => authenticate(null)}>
          <FcGoogle />Continue with Google
        </button>
        <p>{register ? "Already registered?" : "New to HomeHero?"}{" "}
          <Link to={register ? "/login" : "/register"} state={location.state} className="db-link">{register ? "Sign in" : "Create an account"}</Link>
        </p>
      </form>
    </div>
  </div>;
}

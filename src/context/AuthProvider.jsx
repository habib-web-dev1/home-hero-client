import { demoUser, exitDemo } from "../config/demo";
import { privateFetch } from "../config/privateApi";
import React, { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { AuthContext } from "./AuthContext";
import { API_ENDPOINTS } from "../config/api";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(demoUser || null);
  const [loading, setLoading] = useState(!demoUser);

  const [needsVerification, setNeedsVerification] = useState(false);
  const [notice, setNotice] = useState("");

  const createUser = (email, password) => {
    setLoading(true);
    return createUserWithEmailAndPassword(auth, email, password).catch(error => { setLoading(false); throw error; });
  };

  const signIn = (email, password) => {
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password).catch(error => { setLoading(false); throw error; });
  };

  const updateUser = async (updateData) => {
    if (demoUser) {
      if (demoUser.readOnly) throw new Error("Read-only demo");
      setUser(prev => ({ ...prev, ...updateData }));
      return;
    }
    if (!auth.currentUser) return Promise.reject("No user logged in");
    await updateProfile(auth.currentUser, updateData);
    setUser((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        ...updateData,
        displayName: updateData.displayName || prev.displayName,
        photoURL: Object.hasOwn(updateData, "photoURL") ? updateData.photoURL : prev.photoURL,
      };
    });
  };

  const logOut = () => {
    if (demoUser) return exitDemo();
    setLoading(true);
    return signOut(auth).catch(error => { setLoading(false); throw error; });
  };

  // Sync Firebase User with MongoDB Role
  useEffect(() => {
    if (demoUser) return;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setNeedsVerification(false);
      setNotice("");
      if (currentUser?.email) {
        try {
          // Fetch the role from your backend
          const res = await privateFetch(API_ENDPOINTS.userRole(currentUser.email));
          const data = await res.json();
          if (auth.currentUser !== currentUser) return;

          // Combine Firebase user data with MongoDB role
          const userWithRole = { ...currentUser, teamId: data.teamId, photoVersion: data.photoVersion, role: data.role || "user" };
          setUser(userWithRole);
        } catch (error) {
          console.error("Error fetching user role:", error);
          if (auth.currentUser !== currentUser) return;
          setNeedsVerification(error.status === 403 && !currentUser.emailVerified);
          setUser({ ...currentUser, role: "user" });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const authData = {
    user,
    setUser, // Crucial for manual updates during login/register
    createUser,
    logOut,
    signIn,
    loading,
    setLoading,
    updateUser,
  };

  return (
    <AuthContext.Provider value={authData}>
      {demoUser && <div className="bg-amber-100 text-amber-950 text-center py-2 px-4 text-sm">
        {demoUser.readOnly ? "Admin demo - read only" : (demoUser.role === "provider" ? "Provider" : "User") + " demo - changes reset on exit"} &middot; Sample data only
        <button className="ml-3 underline font-bold" onClick={exitDemo}>Exit demo</button>
      </div>}
      {needsVerification && (
        <div role="status" className="bg-amber-100 text-amber-950 p-4 text-center">
          Verify your email to access your existing HomeHero records.{" "}
          <button className="underline font-semibold" onClick={async () => {
            try {
              await sendEmailVerification(auth.currentUser);
              setNotice("Check your inbox, then refresh this page after verification.");
            } catch {
              setNotice("Could not send verification. Please try again later.");
            }
          }}>Send verification email</button>
          <p>{notice}</p>
        </div>
      )}
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;

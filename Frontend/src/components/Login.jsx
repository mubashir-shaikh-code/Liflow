import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../Redux/Slices/AuthSlice";
import OtpModal from "./OtpModal";
import ResetPassword from "./ResetPassword";
import { useMutation } from "@tanstack/react-query";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { API_ROOT } from '../config';

const API_URL = `${API_ROOT}/api/auth`;
const SIDE_IMAGE =
  "/images/women.jpg";

const Login = () => {
  const [isSignIn, setIsSignIn] = useState(true);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [pendingUser, setPendingUser] = useState(null);
  const [otpToken, setOtpToken] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Auto logout if token expired
  useEffect(() => {
    const checkToken = () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        if (decoded.exp * 1000 < Date.now()) {
          alert("Session expired. Please login again.");
          localStorage.clear();
          navigate("/");
        }
      } catch {
        alert("Invalid token. Please login again.");
        localStorage.clear();
        navigate("/");
      }
    };

    checkToken();
    const interval = setInterval(checkToken, 5000);
    return () => clearInterval(interval);
  }, [navigate]);

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }) => {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      return data;
    },
    onSuccess: (data) => {
      const user = {
        ...data.user,
        profilePic: data.user.profilePic || null,
        isAdmin: data.isAdmin || false,
      };
      dispatch(loginSuccess({ user, token: data.token }));
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", data.token);
      localStorage.setItem("isAdmin", user.isAdmin ? "true" : "false");
      navigate(user.isAdmin ? "/admin" : "/home");
    },
    onError: (error) => alert(error.message),
  });

  const sendOtpMutation = useMutation({
    mutationFn: async ({ email }) => {
      const res = await fetch(`${API_URL}/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Failed to send OTP");
      return data;
    },
    onSuccess: (_, variables) => {
      setOtpEmail(variables.email);
      setShowOtpModal(true);
    },
    onError: (error) => alert(error.message),
  });

  const registerMutation = useMutation({
    mutationFn: async (formData) => {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      return data;
    },
    onSuccess: () => {
      alert("Registration successful! Please sign in.");
      setIsSignIn(true);
      setPendingUser(null);
    },
    onError: (error) => alert(error.message),
  });

  const validationSchema = Yup.object({
    username: !isSignIn ? Yup.string().required("Username is required") : Yup.string(),
    email: Yup.string().email("Invalid email format").required("Email is required"),
    password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  });

  const handleForgotPassword = async (validateForm, setTouched, email) => {
    setTouched({ email: true });
    const errors = await validateForm();
    if (errors.email) return;
    sendOtpMutation.mutate({ email });
  };

  const handleOtpSuccess = (token) => {
    if (pendingUser) {
      registerMutation.mutate({ ...pendingUser, otpToken: token });
      setShowOtpModal(false);
    }
  };

  const handleOtpForResetSuccess = (token) => {
    setOtpToken(token);
    setShowOtpModal(false);
    setShowResetModal(true);
  };

  return (
    <div className="grid min-h-[calc(100vh-106px)] md:grid-cols-2">
      {/* Image side */}
      <div className="relative hidden md:block">
        <img src={SIDE_IMAGE} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-12 left-12 max-w-sm text-white">
          <p className="eyebrow mb-3">LiFlow Store</p>
          <p className="font-serif text-4xl leading-tight font-semibold">Find your style. Shop with ease.</p>
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">
          <p className="eyebrow mb-3 text-neutral-400">{isSignIn ? "Welcome back" : "Join LiFlow"}</p>
          <h1 className="font-serif text-4xl font-semibold md:text-5xl">{isSignIn ? "Sign in" : "Sign up"}</h1>

          <Formik
            initialValues={{ username: "", email: "", password: "", profilePic: null }}
            validationSchema={validationSchema}
            onSubmit={(values) => {
              if (isSignIn) {
                loginMutation.mutate({ email: values.email, password: values.password });
              } else {
                setPendingUser(values);
                sendOtpMutation.mutate({ email: values.email });
              }
            }}
          >
            {({ setFieldValue, values, validateForm, setTouched }) => (
              <Form className="mt-10 space-y-5">
                {!isSignIn && (
                  <>
                    <div>
                      <label className="field-label">Username</label>
                      <Field type="text" name="username" placeholder="Your name" className="field" />
                      <ErrorMessage name="username" component="div" className="field-error" />
                    </div>
                    <div>
                      <label className="field-label">Profile picture</label>
                      <label className="flex cursor-pointer items-center gap-4 border border-dashed border-neutral-300 p-3 hover:border-ink">
                        {values.profilePic ? (
                          <img src={values.profilePic} alt="" className="h-12 w-12 rounded-full object-cover" />
                        ) : (
                          <span className="h-12 w-12 rounded-full bg-cream" />
                        )}
                        <span className="text-sm text-neutral-500">
                          {values.profilePic ? "Change picture" : "Choose a picture"}
                        </span>
                        <input
                          type="file"
                          name="profilePic"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files[0]) {
                              const reader = new FileReader();
                              reader.onloadend = () => setFieldValue("profilePic", reader.result);
                              reader.readAsDataURL(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                    </div>
                  </>
                )}

                <div>
                  <label className="field-label">Email</label>
                  <Field type="email" name="email" placeholder="you@example.com" className="field" />
                  <ErrorMessage name="email" component="div" className="field-error" />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="field-label">Password</label>
                    {isSignIn && (
                      <button
                        type="button"
                        onClick={() => handleForgotPassword(validateForm, setTouched, values.email)}
                        className="mb-2 text-xs text-neutral-500 underline-offset-4 hover:text-ink hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <Field type="password" name="password" placeholder="Your password" className="field" />
                  <ErrorMessage name="password" component="div" className="field-error" />
                </div>

                <button
                  type="submit"
                  disabled={loginMutation.isPending || sendOtpMutation.isPending}
                  className="btn-dark w-full"
                >
                  {isSignIn
                    ? loginMutation.isPending
                      ? "Logging in..."
                      : "Login"
                    : sendOtpMutation.isPending
                    ? "Sending OTP..."
                    : "Register"}
                </button>
              </Form>
            )}
          </Formik>

          <p className="mt-8 text-center text-sm text-neutral-500">
            {isSignIn ? "Don't have an account?" : "Already have an account?"}{" "}
            <button onClick={() => setIsSignIn(!isSignIn)} className="border-b border-ink pb-0.5 font-medium text-ink">
              {isSignIn ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>

      {showOtpModal && (
        <OtpModal
          email={otpEmail}
          onSuccess={isSignIn ? handleOtpForResetSuccess : handleOtpSuccess}
          onClose={() => setShowOtpModal(false)}
        />
      )}

      {showResetModal && <ResetPassword email={otpEmail} otpToken={otpToken} onClose={() => setShowResetModal(false)} />}
    </div>
  );
};

export default Login;

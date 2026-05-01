import { useState, useEffect } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Auth() {

  const [isSignup, setIsSignup] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async () => {

    if (!email.trim() || !password.trim() || (isSignup && !name.trim())) {
      return setError("All fields are required");
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (isSignup) {
        await API.post("/api/auth/register", {
          name: name.trim(),
          email: email.trim(),
          password
        });

        setSuccess("Account created! Please login.");
        setIsSignup(false);

        setName("");
        setEmail("");
        setPassword("");

        return;
      }

      const res = await API.post("/api/auth/login", {
        email: email.trim(),
        password
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/dashboard");

    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 min-h-screen">

      <div className="hidden md:flex items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
        <div className="text-center px-10">
          <h1 className="text-3xl font-bold mb-3">Task Manager</h1>
          <p className="opacity-80">
            Organize your work. Track progress. Stay productive.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-md w-80">

          <h2 className="text-2xl font-bold mb-5 text-center">
            {isSignup ? "Sign Up" : "Login"}
          </h2>

          {error && (
            <div className="bg-red-100 text-red-600 px-3 py-2 rounded mb-3 text-sm text-center">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-100 text-green-600 px-3 py-2 rounded mb-3 text-sm text-center">
              {success}
            </div>
          )}

          {isSignup && (
            <input
              className="w-full border rounded px-3 py-2 mb-3"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          )}

          <input
            type="email"
            className="w-full border rounded px-3 py-2 mb-3"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />

          <input
            type="password"
            className="w-full border rounded px-3 py-2 mb-4"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-2 rounded text-white ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading
              ? "Please wait..."
              : isSignup
              ? "Create Account"
              : "Login"}
          </button>

          <p className="text-sm mt-4 text-center">
            {isSignup ? "Already have an account?" : "Don't have an account?"}
            <span
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
                setSuccess("");
              }}
              className="text-blue-600 ml-1 cursor-pointer"
            >
              {isSignup ? "Login" : "Sign up"}
            </span>
          </p>

        </div>
      </div>
    </div>
  );
}
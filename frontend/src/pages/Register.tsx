import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Register() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });

  const [registering, setRegistering] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = e.target;

    // ✅ Phone: allow only digits
    if (name === "phone" && !/^\d*$/.test(value)) return;

    setForm({ ...form, [name]: value });
  }

  async function handleRegister() {
    if (registering) return;

    if (
      !form.name ||
      !form.email ||
      !form.phone ||
      !form.password
    ) {
      toast.warning("Please fill all fields");
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }

    setRegistering(true);

    try {
      const res = await fetch(
        "http://localhost:4000/auth/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        }
      );

      const data = await res.json();

      if (data.error) {
        toast.error("Enter correct input!");
      } else {
        toast.success("Registration successful 🎉");
        nav("/otp", { state: { email: form.email } });
      }
    } catch {
      toast.error("Registration failed");
    } finally {
      setRegistering(false);
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100 px-4">
      <div className="bg-white shadow-xl p-6 sm:p-8 rounded-xl w-full max-w-md">
        <h1 className="text-2xl sm:text-3xl font-bold mb-6 text-center">
          Register
        </h1>

        <input
          className="border px-4 py-3 w-full mb-3 rounded-lg"
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
        />

        <input
          className="border px-4 py-3 w-full mb-3 rounded-lg"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />

        <input
          className="border px-4 py-3 w-full mb-3 rounded-lg"
          name="phone"
          placeholder="Phone (10 digits)"
          maxLength={10}
          value={form.phone}
          onChange={handleChange}
        />

        <input
          className="border px-4 py-3 w-full mb-4 rounded-lg"
          name="password"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={handleChange}
        />

        <button
          onClick={handleRegister}
          disabled={registering}
          className={`w-full py-3 rounded-lg font-semibold text-white transition ${
            registering
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {registering ? "Registering..." : "Register"}
        </button>
      </div>
    </div>
  );
}

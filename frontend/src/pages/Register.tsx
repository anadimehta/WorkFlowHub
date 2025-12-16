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

  function handleChange(e: any) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleRegister() {
    const res = await fetch("http://localhost:4000/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    const data = await res.json();

    if (data.error) {
      // alert(data.error);
      toast.error("Enter correct input!")
    } else {
      nav("/otp", { state: { email: form.email } }); // pass email to OTP page
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">
      <div className="bg-white shadow-xl p-8 rounded-xl w-full max-w-md">
        <h1 className="text-3xl font-bold mb-6 text-center">Register</h1>

        <input
          className="border p-2 w-full mb-3 rounded"
          name="name"
          placeholder="Full Name"
          onChange={handleChange}
        />
        <input
          className="border p-2 w-full mb-3 rounded"
          name="email"
          placeholder="Email"
          onChange={handleChange}
        />
        <input
          className="border p-2 w-full mb-3 rounded"
          name="phone"
          placeholder="Phone"
          onChange={handleChange}
        />
        <input
          className="border p-2 w-full mb-3 rounded"
          name="password"
          placeholder="Password"
          type="password"
          onChange={handleChange}
        />

        <button
          onClick={handleRegister}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Register
        </button>
      </div>
    </div>
  );
}

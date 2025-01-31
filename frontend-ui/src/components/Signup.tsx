import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apis from "../apis";

interface InputFieldProps {
  type: string;
  name: string;
  placeholder: string;
  icon: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const InputField = ({ type, name, placeholder, icon, value, onChange }: InputFieldProps) => {
  const [isPasswordShown, setIsPasswordShown] = useState(false);

  return (
    <div className="input-wrapper">
      <input
        type={type === "password" && isPasswordShown ? "text" : type}
        name={name}
        placeholder={placeholder}
        className="input-field"
        value={value}
        onChange={onChange}
        required
      />
      <i className="material-symbols-rounded">{icon}</i>
      {type === "password" && (
        <i
          onClick={() => setIsPasswordShown((prev) => !prev)}
          className="material-symbols-rounded eye-icon"
        >
          {isPasswordShown ? "visibility" : "visibility_off"}
        </i>
      )}
    </div>
  );
};

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    gender: "",
    email: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("${apis.users}/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Signup failed");
      }

      navigate("/login");
    } catch (error) {
      setError(error instanceof Error ? error.message : "An unknown error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <h2 className="form-title">Sign Up</h2>
      {error && <p className="error-message">{error}</p>}
      <form className="login-form" onSubmit={handleSubmit}>
        <InputField type="text" name="firstName" placeholder="First Name" icon="person" value={formData.firstName} onChange={handleChange} />
        <InputField type="text" name="lastName" placeholder="Last Name" icon="person" value={formData.lastName} onChange={handleChange} />

        <div className="input-wrapper">
          <label style={{ marginRight: "1rem", color: "#6652BE" }}>Gender:</label>
          <label style={{ marginRight: "1rem", color: "#6652BE" }}>
            <input type="radio" name="gender" value="Male" checked={formData.gender === "Male"} onChange={handleChange} required /> Male
          </label>
          <label style={{ color: "#6652BE" }}>
            <input type="radio" name="gender" value="Female" checked={formData.gender === "Female"} onChange={handleChange} required /> Female
          </label>
        </div>

        <InputField type="email" name="email" placeholder="Email" icon="email" value={formData.email} onChange={handleChange} />
        <InputField type="text" name="username" placeholder="Username" icon="person" value={formData.username} onChange={handleChange} />
        <InputField type="password" name="password" placeholder="Password" icon="lock" value={formData.password} onChange={handleChange} />

        <button type="submit" className="login-button" disabled={isSubmitting}>
          {isSubmitting ? "Signing up..." : "Sign Up"}
        </button>
      </form>
      <p className="signup-prompt">
        Already have an account? <a href="/login" className="signup-link">Log in</a>
      </p>
    </div>
  );
};

export default Signup;

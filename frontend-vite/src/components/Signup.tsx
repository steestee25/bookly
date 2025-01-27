import { useState } from "react";

interface InputFieldProps {
  type: string;
  placeholder: string;
  icon: string;
}

const InputField = ({ type, placeholder, icon }: InputFieldProps) => {
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  return (
    <div className="input-wrapper">
      <input
        type={isPasswordShown ? "text" : type}
        placeholder={placeholder}
        className="input-field"
        required
      />
      <i className="material-symbols-rounded">{icon}</i>
      {type === "password" && (
        <i
          onClick={() => setIsPasswordShown((prevState) => !prevState)}
          className="material-symbols-rounded eye-icon"
        >
          {isPasswordShown ? "visibility" : "visibility_off"}
        </i>
      )}
    </div>
  );
};

interface SignupProps {
  onSignup: () => void;
}

const Signup = ({ onSignup }: SignupProps) => {
  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    onSignup();
  };

  return (
    <div className="login-container">
      <h2 className="form-title">Sign Up</h2>
      <form className="login-form" onSubmit={handleSignup}>
        <InputField type="text" placeholder="First Name" icon="person" />
        <InputField type="text" placeholder="Last Name" icon="person" />

        <div className="input-wrapper">
          <label style={{ marginRight: "1rem", color: "#6652BE" }}>
            Gender:
          </label>
          <label style={{ marginRight: "1rem", color: "#6652BE" }}>
            <input type="radio" name="gender" value="Male" required /> Male
          </label>
          <label style={{ color: "#6652BE" }}>
            <input type="radio" name="gender" value="Female" required /> Female
          </label>
        </div>

        <InputField type="email" placeholder="Email" icon="email" />

        <InputField type="text" placeholder="Username" icon="person" />

        <InputField type="password" placeholder="Password" icon="lock" />

        <button type="submit" className="login-button">Sign Up</button>
      </form>
      <p className="signup-prompt">
        Already have an account? <a href="/login" className="signup-link">Log in</a>
      </p>
    </div>
  );
};

export default Signup;
import { useState } from 'react';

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
        type={isPasswordShown && type === 'password' ? 'text' : type}
        placeholder={placeholder}
        className="input-field"
        required
      />
      <i className="material-symbols-rounded">{icon}</i>
      {type === 'password' && (
        <i
          onClick={() => setIsPasswordShown((prev) => !prev)}
          className="material-symbols-rounded eye-icon"
        >
          {isPasswordShown ? 'visibility' : 'visibility_off'}
        </i>
      )}
    </div>
  );
};

interface LoginProps {
  onLogin: () => void;
}

const Login = ({ onLogin }: LoginProps) => {
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div className="login-container">
      <h2 className="form-title">Log in</h2>
      <form className="login-form" onSubmit={handleLogin}>
        <InputField type="text" placeholder="Username" icon="person" />
        <InputField type="password" placeholder="Password" icon="lock" />
        <a href="#" className="forgot-password-link">Forgot password?</a>
        <button type="submit" className="login-button">Log In</button>
      </form>
      <p className="signup-prompt">
        Don&apos;t have an account? <a href="/signup" className="signup-link">Sign up</a>
      </p>
    </div>
  );
};

export default Login;
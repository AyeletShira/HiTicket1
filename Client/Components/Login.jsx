
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../CSS/Login.module.css";
import { sendRequest } from "../src/RequestApi";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [logout, setLogout] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    fullName: "",
    role: "client",
  });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = isRegister ? "/users/register" : "/users/login";

    const body = isRegister
      ? {
        email: formData.email,
        password: formData.password,
        fullName: formData.fullName,
        role: formData.role,
      }
      : { email: formData.email, password: formData.password };

    const res = await sendRequest({ method: "POST", url, body });

    if (res.status === "SUCCESS") {
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data));
      localStorage.setItem("showLogout", true);
      setLogout(true);

      alert(
        isRegister
          ? "ההרשמה הצליחה! 🎉"
          : `${res.data.name} ברוכה הבאה! התחברת בהצלחה ✨`
      );

      navigate("/hiticket");
    } else {
      setError("שגיאה. ודאי שכל הפרטים מולאו נכון.");
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>{isRegister ? "הרשמה" : "התחברות"}</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        {isRegister && (
          <input
            type="text"
            name="fullName"
            placeholder="שם מלא"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
        )}
        <input
          type="email"
          name="email"
          placeholder="אימייל"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="סיסמה"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <button type="submit" className={styles.button}>
          {isRegister ? "צור חשבון" : "התחבר"}
        </button>
        {error && <p className={styles.error}>{error}</p>}
      </form>
      <p className={styles.toggle} onClick={toggleMode}>
        {isRegister ? "כבר יש לך חשבון? התחבר" : "אין לך חשבון? הרשם"}
      </p>
    </div>
  );
}

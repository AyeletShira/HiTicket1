import { useEffect } from "react";
import styles from "../CSS/CheckOut.module.css";

export default function CheckOut({
  eventTitle,
  heldSeats,
  userDetails,
  setUserDetails,
  error,
  setError,
  isStored,
  isLogin,
  setIsLogin
}) {
  useEffect(() => {
    setError("");
  }, [userDetails, setError]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setUserDetails(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    setError("");
  };

  const handleCheckbox = (e) => {
    setIsLogin(e.target.checked);
    setError("");
  };

  return (
    <div className={styles.container}>
      <form className={styles.form}>
        <h2>פרטי התחברות</h2>

        <label>שם מלא</label>
        <input
          name="fullName"
          value={userDetails.fullName}
          onChange={handleChange}
          required
        />

        <label>אימייל</label>
        <input
          type="email"
          name="email"
          value={userDetails.email}
          onChange={handleChange}
          required
        />

        {!isStored && (
          <>
            <label>סיסמה</label>
            <input
              type="password"
              name="password"
              value={userDetails.password}
              onChange={handleChange}
              required
            />

            <label>
              <input
                type="checkbox"
                checked={isLogin}
                onChange={handleCheckbox}
              />
              אני כבר רשום/ה לאתר
            </label>
          </>
        )}

        {error && <p className={styles.error}>{error}</p>}
      </form>
    </div>
  );
}

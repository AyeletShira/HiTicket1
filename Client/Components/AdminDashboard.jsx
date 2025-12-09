import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Notifications from "./Notifications";
import styles from "../CSS/AdminDashboard.module.css";
import { useLocalStorage } from "usehooks-ts";
import { FaUserCircle } from "react-icons/fa";

export default function AdminDashboard() {
  const [user] = useLocalStorage("user", null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/hiticket");
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.setItem("showLogout", false);
    navigate("/hiticket");
  };

  if (!user) return null;

  return (
    <div className={styles.dashboardContainer}>
      <header className={styles.header}>
        <div className={styles.profileContainer}>

          <button
            className={styles.profileIcon}
            onClick={() => setShowDropdown(prev => !prev)}
          >
            <FaUserCircle />
            {unreadCount > 0 && (
              <span className={styles.notificationBadge}>{unreadCount}</span>
            )}
          </button>

          {showDropdown && (
            <div className={styles.profileDropdown}>
              <span>שלום, {user.fullName || user.name}</span>
              <button onClick={handleLogout}>התנתקות</button>
            </div>
          )}
        </div>
      </header>

      <main className={styles.main}>
        <Notifications onUnreadCountChange={setUnreadCount} />
      </main>
    </div>
  );
}

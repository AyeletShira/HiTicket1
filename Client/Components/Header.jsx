import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, UserPlus, PlusCircle } from "lucide-react";
import styles from "../CSS/Home.module.css";
import AddEventForm from "./AddEventForm";
import Notifications from "./Notifications";
import { sendRequest } from "../src/RequestApi";

export default function Header() {
  const [showForm, setShowForm] = useState(false);
  const showLogout = localStorage.getItem("showLogout") === "true";
  const user =JSON.parse(localStorage.getItem("user"))|| null;
  const [showLogoutIcon, setShowLogoutIcon] = useState(showLogout);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationsRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchUnreadCount() {
      const res = await sendRequest({
        method: "GET",
        url: "/users/notifications",
        skipAuth: false
      });

      if (res.status === "SUCCESS") {
        const notifs = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setUnreadCount(notifs.length);
      }
    }

    if (user && (user.role === "eventManager" || user.role === "client")) {
      fetchUnreadCount();
    }
  }, [user]);

  const logoutfunc = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.setItem("showLogout", false);
    setShowLogoutIcon(false);
    navigate("/hiticket");
  };

  const handleAdminChange = (e) => {
    const value = e.target.value;
    if (value === "admin") navigate("/admin");
    else if (value === "user") navigate("/hiticket");
  };

  return (
    <nav className={styles.nav}>
      <div className={styles.headerContentFlex}>
        {/* ימין: שלום + התראות */}
        <div className={styles.headerRight}>
          {showLogout && (
            <>
              <span className={styles.userName}>שלום, {user.name}</span>

              {user.role === "admin" && (
                <select
                  className={styles.adminSelect}
                  defaultValue="choose"
                  onChange={handleAdminChange}
                >
                  <option disabled value="choose">בחר תצוגה</option>
                  <option value="admin">ניהול</option>
                  <option value="user">משתמש רגיל</option>
                </select>
              )}

              {(user.role === "eventManager" || user.role === "client") && (
                <div className={styles.notificationWrapper}>
                  <button
                    className={`${styles.link} ${styles.notificationsBtn}`}
                    onClick={() => setShowNotifications(!showNotifications)}
                  >
                    <span className={styles.iconWrapper}>
                      🔔
                      {unreadCount > 0 && (
                        <span className={styles.notificationCount}>
                          {unreadCount}
                        </span>
                      )}
                    </span>
                    הודעות חדשות
                  </button>

                  {showNotifications && (
                    <div
                      ref={notificationsRef}
                      className={styles.notificationsPopup}
                    >
                      <Notifications onUnreadCountChange={setUnreadCount} />
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* שמאל: פרסום + התנתקות */}
        <div className={styles.headerLeft}>
          {showLogout ? (
            <>
              <button
                className={`${styles.link} ${styles.logout}`}
                onClick={logoutfunc}
              >
                <LogOut size={22} className={styles.icon} />
                התנתק
              </button>

              <button
                className={`${styles.link} ${styles.publishBtn}`}
                onClick={() => setShowForm(true)}
              >
                <PlusCircle size={18} className={styles.icon} />
                לפרסום אירוע
              </button>
            </>
          ) : (
            <Link
              to="/hiticket/register/login"
              className={`${styles.link} ${styles.login}`}
            >
              <UserPlus size={18} className={styles.icon} />
              הרשמה / התחברות
            </Link>
          )}
        </div>
      </div>

      {showForm && <AddEventForm onClose={() => setShowForm(false)} />}
    </nav>
  );
}

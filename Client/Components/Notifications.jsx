// Notifications.jsx
import { useEffect, useState, useRef } from "react";
import { sendRequest } from "../src/RequestApi";
import "../CSS/Notifications.css";
import { FaCheckCircle, FaTimesCircle, FaShekelSign, FaBell } from "react-icons/fa";
import PaymentForm from "../Components/PaymentFormEvent";
import Modal from "../Components/Modal"; // הוספת פופאפ

export default function Notifications({ onUnreadCountChange }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [prices, setPrices] = useState({});
  const [paymentEventId, setPaymentEventId] = useState(null);
  const paymentFormRef = useRef();

  useEffect(() => {
    async function fetchNotifications() {
      const res = await sendRequest({
        method: "GET",
        url: "/users/notifications",
        skipAuth: false
      });

      if (res.status === "SUCCESS") {
        const notifs = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setNotifications(notifs);
        if (onUnreadCountChange) onUnreadCountChange(notifs.length);
      }
      setLoading(false);
    }

    fetchNotifications();
  }, [onUnreadCountChange]);

  function handlePriceChange(eventId, value) {
    setPrices(prev => ({ ...prev, [eventId]: value }));
  }

  async function handleApprove(eventId) {
    const price = prices[eventId];
    if (!price) return;

    const confirmed = window.confirm(`לאשר את האירוע במחיר ₪${price}?`);
    if (!confirmed) return;

    const res = await sendRequest({
      method: "PUT",
      url: `/events/approve/${eventId}`,
      body: { price: Number(price) },
      skipAuth: false
    });

    alert(res.status === "SUCCESS" ? "האירוע אושר בהצלחה" : "שגיאה באישור האירוע");

    if (res.status === "SUCCESS") {
      setNotifications(prev => prev.filter(n => n.eventId !== eventId));
      if (onUnreadCountChange) onUnreadCountChange(prev => prev - 1);
    }
  }

  async function handleReject(eventId) {
    const res = await sendRequest({
      method: "DELETE",
      url: `/events/reject/${eventId}`,
      skipAuth: false
    });

    alert(res.status === "SUCCESS" ? "האירוע נדחה" : "שגיאה בדחיית האירוע");

    if (res.status === "SUCCESS") {
      setNotifications(prev => prev.filter(n => n.eventId !== eventId));
      if (onUnreadCountChange) onUnreadCountChange(prev => prev - 1);
    }
  }

  function openPaymentForm(eventId) {
    setPaymentEventId(eventId);
  }

  function closePaymentForm() {
    setPaymentEventId(null);
  }

  async function handlePaymentSubmit(eventId) {
    const res = await sendRequest({
      method: "PUT",
      url: `/events/paymentDone/${eventId}`,
      skipAuth: false
    });

    if (res.status === "SUCCESS") {
      alert("התשלום אושר בהצלחה");
      setNotifications(prev => prev.filter(n => n.eventId !== eventId));
      if (onUnreadCountChange) onUnreadCountChange(prev => prev - 1);
      closePaymentForm();
    } else {
      alert("שגיאה באישור התשלום");
    }
  }

  const handlePayment = () => {
    const isValid = paymentFormRef.current?.submitForm();
    if (!isValid) return;
    handlePaymentSubmit(paymentEventId);
  };

  if (loading) return <p>טוען הודעות...</p>;
  function parseNotificationMessage(message) {
    // דוגמה לפיצול ידני
    // message: 'price:"150"  title:"האירוע שלי"'
    const priceMatch = message.match(/price:"([^"]+)"/);
    const titleMatch = message.match(/title:"([^"]+)"/);

    return {
      price: priceMatch ? priceMatch[1] : null,
      title: titleMatch ? titleMatch[1] : null,
    };
  }
  const { price, title } = parseNotificationMessage(notifications.find(n => n.eventId === paymentEventId)?.message || '');

  return (
    <div className="notifications-container">
      <h2 className="title">
        <FaBell style={{ marginLeft: "8px", color: "#004999" }} />
        הודעות
      </h2>

      <ul className="notifications-list">
        {notifications.length === 0 && <li className="no-notifications">אין הודעות להצגה</li>}

        {notifications.map((n, i) => (
          <li key={n._id || i} className="notification-item">
            <div className="message">{n.message}</div>

            {n.type === "approvalRequest" && (
              <div className="buttons">
                <p>המחיר נע בין 10,000 ל־50,000 ש״ח:</p>
                <label className="priceInputWrapper">
                  <FaShekelSign className="icon" />
                  <input
                    type="number"
                    placeholder=" :מחיר בש״ח"
                    value={prices[n.eventId] || ""}
                    onChange={e => handlePriceChange(n.eventId, e.target.value)}
                    className="priceInput"
                    min="10000"
                    max="50000"
                  />
                </label>

                <button
                  className="approve"
                  disabled={
                    !prices[n.eventId] || prices[n.eventId] < 10000 || prices[n.eventId] > 50000
                  }
                  onClick={() => handleApprove(n.eventId)}
                >
                  <FaCheckCircle style={{ marginLeft: "5px" }} />
                  מאשר
                </button>

                <button className="reject" onClick={() => handleReject(n.eventId)}>
                  <FaTimesCircle style={{ marginLeft: "5px" }} />
                  לא מאשר
                </button>
              </div>
            )}

            {n.type === "eventUpdate" && (
              <button className="payBtn" onClick={() => openPaymentForm(n.eventId)}>
                סגור עסקה
              </button>
            )}
          </li>
        ))}
      </ul>

      <Modal isOpen={paymentEventId !== null} onClose={closePaymentForm}>
        {paymentEventId && (
          <>
            {/* <PaymentForm
              eventTitle={notifications.find(n => n.eventId === paymentEventId)?.message || ""}
              ref={paymentFormRef}
            /> */}

            <PaymentForm
              eventTitle={title || 'אירוע חדש'}
              eventPrice={price || 20000}
              ref={paymentFormRef}
            />

            <div style={{ marginTop: "10px", textAlign: "center" }}>
              <button onClick={handlePayment}>אשר תשלום</button>
              <button onClick={closePaymentForm} style={{ marginRight: "10px" }}>
                ביטול
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

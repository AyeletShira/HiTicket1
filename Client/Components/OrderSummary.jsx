import styles from "../CSS/OrderSummary.module.css";
import { TicketIcon, ShekelIcon } from "./icons"; // נניח שאייקונים מוגדרים

export default function OrderSummary({ heldSeats, eventTitle }) {
  const totalPrice = heldSeats.reduce((sum, seat) => sum + (seat.price || 0), 0);

  return (
    <aside className={styles.summaryBox}>
      <h2 className={styles.title}>סיכום הזמנה</h2>
      <p className={styles.event}><strong>אירוע:</strong> {eventTitle}</p>

      <div className={styles.section}>
        <h3>🎫 כרטיסים</h3>
        <ul className={styles.seatList}>
          {heldSeats.map((seat, index) => (
            <span  key={index}>
              שורה {seat.row}, מושב {seat.number} — {seat.price} ₪
           </span>
          ))}
        </ul>
      </div>

      <div className={styles.totalLine}>
        <span>סה"כ לתשלום: <strong>{totalPrice} ₪</strong></span>
      </div>
    </aside>
  );
}

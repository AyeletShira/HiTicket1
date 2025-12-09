import { useNavigate, useParams } from "react-router-dom";
import styles from "../CSS/Hall.module.css";

export default function PurchaseHall({ hallDetails, loading , showSeats }) {
  const { hallid } = useParams();
  const navigate = useNavigate();


  const { numRows = 0, seatsPerRow = 0 } = hallDetails;

  return (
    <div>
      <div className={styles.stage}>במה</div>

      <div
        className={styles.hall}
        style={{
          gridTemplateRows: `repeat(${numRows}, 1fr)`,
          gridTemplateColumns: `repeat(${seatsPerRow}, 1fr)`,
        }}
        onClick={showSeats}
      >
        <div className={styles.hallText}>אולם</div>
        {loading && <p>טוען...</p>}
      </div>
    </div>
  );
}

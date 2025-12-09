import styles from "../CSS/SeatPreview.module.css";

export default function SeatPreview({ seat, eventTitle, position }) {
  if (!seat) return null;

  const style = {
    top: position.y,
    left: position.x,
  };

  return (
    <div className={styles.previewBox} style={style}>
      <div className={styles.triangle}></div>
      <div className={styles.header}>בחרו כרטיס</div>
      <div className={styles.subheader}>
        שורה {seat.row} מושב {seat.number} 🎫
      </div>
      <div className={styles.info}>
        {eventTitle} <br />
        {seat.price} ₪
      </div>
    </div>
  );
}

// import React, { useState, useImperativeHandle, forwardRef } from "react";
// import styles from "../CSS/PaymentForm.module.css";

// const PaymentForm = forwardRef(({ eventTitle, heldSeats }, ref) => {
//   const [card, setCard] = useState({ number: "", expiry: "", cvv: "" });
//   const [errors, setErrors] = useState({});

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setCard(prev => ({ ...prev, [name]: value }));
//     setErrors(prev => ({ ...prev, [name]: "" }));
//   };

//   const validate = () => {
//     const newErrors = {};
//     if (!/^\d{16}$/.test(card.number)) newErrors.number = "מספר כרטיס חייב להכיל 16 ספרות";
//     if (!/^\d{2}\/\d{2}$/.test(card.expiry)) newErrors.expiry = "פורמט תוקף לא תקין (לדוג' 08/26)";
//     if (!/^\d{3}$/.test(card.cvv)) newErrors.cvv = "CVV חייב להכיל 3 ספרות";
//     return newErrors;
//   };

//   // הפונקציה שתתבצע בלחיצה על הכפתור חיצוני
//   const submitForm = () => {
//     const validationErrors = validate();
//     if (Object.keys(validationErrors).length > 0) {
//       setErrors(validationErrors);
//       return;
//     }
//     alert("התשלום עבר בהצלחה!");
//     console.log("כרטיס אשראי:", card);
//   };

//   // חשיפת הפונקציה submitForm ל-ref
//   useImperativeHandle(ref, () => ({
//     submitForm
//   }));

//   const totalPrice = heldSeats.reduce((sum, seat) => sum + (seat.price || 0), 0);

//   return (
//     <div className={styles.container}>
//       <h2>תשלום עבור {eventTitle}</h2>

//       <p><strong>סה"כ לתשלום: {totalPrice} ₪</strong></p>

//       <form className={styles.form} onSubmit={e => { e.preventDefault(); submitForm(); }}>
//         <label>מספר כרטיס:</label>
//         <input
//           name="number"
//           value={card.number}
//           onChange={handleChange}
//           maxLength={16}
//           required
//         />
//         {errors.number && <p className={styles.error}>{errors.number}</p>}

//         <label>תוקף (MM/YY):</label>
//         <input
//           name="expiry"
//           value={card.expiry}
//           onChange={handleChange}
//           placeholder="08/26"
//           required
//         />
//         {errors.expiry && <p className={styles.error}>{errors.expiry}</p>}

//         <label>CVV:</label>
//         <input
//           name="cvv"
//           value={card.cvv}
//           onChange={handleChange}
//           maxLength={3}
//           required
//         />
//         {errors.cvv && <p className={styles.error}>{errors.cvv}</p>}

//         {/* הכפתור הישן תוכל למחוק, כי כפתור החיצוני יפעיל את submitForm */}
//       </form>
//     </div>
//   );
// });

import React, { forwardRef, useImperativeHandle, useState } from "react";
import { FaCreditCard, FaCalendarAlt, FaLock } from "react-icons/fa";
import styles from "../CSS/PaymentForm.module.css";

const PaymentForm = forwardRef(({ heldSeats, eventTitle }, ref) => {
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCard((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!/^\d{16}$/.test(card.number)) newErrors.number = "מספר כרטיס חייב להכיל 16 ספרות";
    if (!/^\d{2}\/\d{2}$/.test(card.expiry)) newErrors.expiry = "פורמט תוקף לא תקין (לדוג' 08/26)";
    if (!/^\d{3,4}$/.test(card.cvv)) newErrors.cvv = "CVV חייב להכיל 3 או 4 ספרות";
    return newErrors;
  };

  useImperativeHandle(ref, () => ({
    submitForm() {
      const validationErrors = validate();
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return false;
      }
      console.log("פרטי כרטיס:", card);
      return true;
    }
  }));

  const totalPrice = heldSeats.reduce((sum, seat) => sum + (seat.price || 0), 0);

  return (
    <div className={styles.container}>
      <h2>תשלום עבור {eventTitle}</h2>
      <p><strong>סה"כ לתשלום: {totalPrice} ₪</strong></p>

      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <div className={styles.inputGroup}>
          <label htmlFor="number">מספר כרטיס:</label>
          <div className={styles.inputWithIcon}>
            <FaCreditCard className={styles.icon} />
            <input
              id="number"
              name="number"
              value={card.number}
              onChange={handleChange}
              maxLength={16}
              placeholder="16 ספרות"
              required
            />
          </div>
          {errors.number && <p className={styles.error}>{errors.number}</p>}
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="expiry">תוקף (MM/YY):</label>
          <div className={styles.inputWithIcon}>
            <FaCalendarAlt className={styles.icon} />
            <input
              id="expiry"
              name="expiry"
              value={card.expiry}
              onChange={handleChange}
              placeholder="08/26"
              required
            />
          </div>
          {errors.expiry && <p className={styles.error}>{errors.expiry}</p>}
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="cvv">CVV:</label>
          <div className={styles.inputWithIcon}>
            <FaLock className={styles.icon} />
            <input
              id="cvv"
              name="cvv"
              type="password"
              value={card.cvv}
              onChange={handleChange}
              maxLength={3}
              placeholder="3 ספרות"
              required
            />
          </div>
          {errors.cvv && <p className={styles.error}>{errors.cvv}</p>}
        </div>
      </form>
    </div>
  );
});

export default PaymentForm;


// PaymentForm.jsx
import React, { useState, useImperativeHandle, forwardRef } from "react";
import styles from "../CSS/PaymentFormEvent.module.css";

const PaymentForm = forwardRef(({ eventTitle, eventPrice }, ref) => {
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCard(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!/^\d{16}$/.test(card.number)) newErrors.number = "מספר כרטיס חייב להכיל 16 ספרות";
    if (!/^\d{2}\/\d{2}$/.test(card.expiry)) newErrors.expiry = "פורמט תוקף לא תקין (לדוג' 08/26)";
    if (!/^\d{3}$/.test(card.cvv)) newErrors.cvv = "CVV חייב להכיל 3 ספרות";
    return newErrors;
  };

  // השינוי העיקרי - פונקציית submitForm מחזירה true/false
const submitForm = () => {
  const validationErrors = validate();
  if (Object.keys(validationErrors).length > 0) {
    setErrors(validationErrors);
    return false;
  }
  console.log("כרטיס אשראי:", card);
  return true;
};


  useImperativeHandle(ref, () => ({
    submitForm
  }));

  // const totalPrice = heldSeats.reduce((sum, seat) => sum + (seat.price || 0), 0);

  return (
    <div className={styles.container}>
      <h2>תשלום עבור {eventTitle}</h2>
      <p><strong>סה"כ לתשלום: {eventPrice} ₪</strong></p>

      <form className={styles.form} onSubmit={e => { e.preventDefault(); submitForm(); }}>
        <label>מספר כרטיס:</label>
        <input
          name="number"
          value={card.number}
          onChange={handleChange}
          maxLength={16}
          required
        />
        {errors.number && <p className={styles.error}>{errors.number}</p>}

        <label>תוקף (MM/YY):</label>
        <input
          name="expiry"
          value={card.expiry}
          onChange={handleChange}
          placeholder="08/26"
          required
        />
        {errors.expiry && <p className={styles.error}>{errors.expiry}</p>}

        <label>CVV:</label>
        <input
          name="cvv"
          value={card.cvv}
          onChange={handleChange}
          maxLength={3}
          required
        />
        {errors.cvv && <p className={styles.error}>{errors.cvv}</p>}
      </form>
    </div>
  );
});

export default PaymentForm;

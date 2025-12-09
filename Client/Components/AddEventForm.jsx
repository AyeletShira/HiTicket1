import { useState, useEffect } from "react";
import styles from "../CSS/AddEventForm.module.css";
import { sendRequest } from "../src/RequestApi";
import {
  FaUser,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaShekelSign,
  FaImage,
  FaAlignLeft,
} from "react-icons/fa";

export default function AddEventForm({ onClose }) {
  const [formData, setFormData] = useState({
    title: "",
    performer: "",
    date: "",
    hallId: "",
    description: "",
    seatPrice: "",
    imageUrl: "",
  });

  const [hallsList, setHallsList] = useState([]);
  const [imageName, setImageName] = useState("");
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    async function fetchHalls() {
      try {
        const res = await sendRequest({ method: "GET", url: "/halls/getNames" });
        if (Array.isArray(res.data)) setHallsList(res.data);
      } catch (err) {
        console.error("Error fetching halls:", err);
      }
    }
    fetchHalls();
    document.body.classList.add("modal-open");
    return () => document.body.classList.remove("modal-open");
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, imageUrl: reader.result }));
      setPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.hallId) return alert("יש לבחור אולם");
     try {
     const res = await sendRequest({
        method: "POST",
        url: "/events/add",
        // body: { ...formData, seatPrice: Number(formData.seatPrice) },
        body: {
          title: formData.title,
          performer: formData.performer,
          date: formData.date,
          hall: formData.hallId,
          description: formData.description,
          seatPrice: Number(formData.seatPrice),
          imageUrl: formData.imageUrl
        },
        skipAuth: false
      });
      if (res.status === 201 || res.status === "SUCCESS") {
        alert("האירוע נשלח לאישור מנהל.");
        onClose();
      } else {
        alert("שגיאה: " + res.error?.message);
      }
    } catch (err) {
      alert("שגיאה כללית ביצירת האירוע.");
    }
  };

  return (
    <div
      className={styles.modalOverlay}
      onClick={(e) => {
        if (e.target.classList.contains(styles.modalOverlay)) onClose();
      }}
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <h2>פרסום אירוע</h2>

        <div className={styles.field}>
          <FaUser className={styles.icon} />
          <input name="title" placeholder="כותרת" onChange={handleChange} required />
        </div>

        <div className={styles.field}>
          <FaUser className={styles.icon} />
          <input name="performer" placeholder="מופיע" onChange={handleChange} />
        </div>

        <div className={styles.field}>
          <FaCalendarAlt className={styles.icon} />
          <input
            type="date"
            name="date"
            min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
            onChange={handleChange}
            required
          />
        </div>

        <div className={styles.field}>
          <FaMapMarkerAlt className={styles.icon} />
          <select name="hallId" onChange={handleChange} required>
            <option value="">בחר אולם</option>
            {hallsList.map((h, idx) => (
              <option key={idx} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <FaShekelSign className={styles.icon} />
          <input
            type="number"
            name="seatPrice"
            placeholder="מחיר כרטיס (₪)"
            onChange={handleChange}
            required
            min="0"
          />
        </div>

        <div className={styles.field}>
          <FaImage className={styles.icon} />
          <input type="file" accept="image/*" onChange={handleImageUpload} />
        </div>

        {preview && (
          <div className={styles.imagePreview}>
            <img src={preview} alt="תצוגה מקדימה" />
          </div>
        )}

        <div className={styles.field}>
          <FaAlignLeft className={styles.icon} />
          <textarea name="description" placeholder="תיאור האירוע" onChange={handleChange} />
        </div>

        <div className={styles.actions}>
          <button type="submit">שלח</button>
          <button type="button" onClick={onClose}>ביטול</button>
        </div>
      </form>
    </div>
  );
}

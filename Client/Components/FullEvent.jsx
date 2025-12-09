import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import styles from "../CSS/Event.module.css";
import { sendRequest } from "../src/RequestApi";

export default function FullEvent() {
  const { id } = useParams();
  const [eventDetails, setEventDetails] = useState(null);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [eventStarted, setEventStarted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvent = async () => {
      const res = await sendRequest({ method: "GET", url: `/events/${id}` });
      if (res.status === "SUCCESS") {
        setEventDetails(res.data);
      } else {
        setError("אירוע לא נמצא או שיש בעיית הרשאה.");
      }
    };
    fetchEvent();
  }, [id]);

  useEffect(() => {
    if (!eventDetails) return;

    const calculateTimeLeft = () => {
      const targetDate = new Date(eventDetails.date);
      const now = new Date();
      const diff = targetDate - now;
      if (diff <= 0) {
        setEventStarted(true);
        return null;
      }
      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      };
    };

    const timer = setInterval(() => {
      const tl = calculateTimeLeft();
      setTimeLeft(tl);
      if (!tl) clearInterval(timer);
    }, 1000);

    return () => clearInterval(timer);
  }, [eventDetails]);

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!eventDetails) return <p>טוען אירוע...</p>;

  const openHall = () => {
    navigate(`/hiticket/purchase/${eventDetails.hall._id}`, {
      state: {
        eventId: eventDetails._id,
        title: eventDetails.title,
      },
    });
  };

  return (
    <div className={styles.flipCard}>
      <div className={styles.flipInner}>
        {/* צד קדמי */}
        <div className={styles.flipFront}>
          {eventDetails.imageUrl && (
            <img
              src={eventDetails.imageUrl}
              alt="תמונה מהאירוע"
              className={styles.eventImage}
            />
          )}

          <div className={styles.eventContent}>
            <h3>{eventDetails.title}</h3>

            {!eventStarted && timeLeft && (
              <div className={styles.countdown}>
                <div><strong>{timeLeft.days}</strong><br />ימים</div>
                <div><strong>{timeLeft.hours}</strong><br />שעות</div>
                <div><strong>{timeLeft.minutes}</strong><br />דקות</div>
                <div><strong>{timeLeft.seconds}</strong><br />שניות</div>
              </div>
            )}

            {eventStarted && (
              <div className={styles.startedMessage}>האירוע התחיל!!! ההרשמה נגמרה...</div>
            )}

            <p>{eventDetails.description}</p>
            <p><strong>מיקום:</strong> {eventDetails.hall?.name} – {eventDetails.hall?.location}</p>
            <p><strong>תאריך:</strong> {new Date(eventDetails.date).toLocaleDateString()}</p>
            <p><strong>שעה:</strong> {new Date(eventDetails.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>

        {/* צד אחורי */}
        {!eventStarted && (
          <div className={styles.flipBack}>
             {eventDetails.imageUrl && (
            <img
              src={eventDetails.imageUrl}
              alt="תמונה מהאירוע"
              className={styles.eventImage}
            />
          )}
            <button onClick={openHall}>לחץ כאן לקניית כרטיס!</button>
          </div>
        )}
      </div>
    </div>
  );
}

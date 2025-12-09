import styles from "../CSS/Event.module.css"; // אל תשכחי ליצור את הקובץ הזה

export default function Event({ eventDetails, openFullEvent }) {
    return (
        <div
            className={styles.eventItem}
            style={{ backgroundImage: `url(${eventDetails.imageUrl})` }}
            onClick={() => openFullEvent(eventDetails._id)}
        >
            <div className={styles.overlay}>
                <h3>{eventDetails.title}</h3>
                <p>{eventDetails.description}</p>
                <p><strong>מיקום:</strong> {eventDetails.hall?.name} – {eventDetails.hall?.location}</p>
                <p><strong>תאריך:</strong> {new Date(eventDetails.date).toLocaleDateString()}</p>
            </div>
        </div>
    );
}

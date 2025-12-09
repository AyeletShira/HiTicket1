import { useEffect, useState } from "react";
import styles from "../CSS/SeatTimer.module.css";

export default function SeatHoldTimer({ trigger, trigger_stop, onStop, startTime, onExpire, durationMinutes = 15 }) {
    const [secondsLeft, setSecondsLeft] = useState(null);
    useEffect(() => {
        if (!trigger) return;
    }, [trigger])

    useEffect(() => {
        if (trigger_stop) {
            onStop();
            return;
        }
    }, [trigger_stop])

    useEffect(() => {
        if (!startTime) return;

        const endTime = startTime + durationMinutes * 60 * 1000;

        const update = () => {
            const now = Date.now();
            const diff = Math.max(0, Math.floor((endTime - now) / 1000));
            setSecondsLeft(diff);

            if (diff <= 0) {
                onExpire();
            }
        };

        update();
        const interval = setInterval(update, 1000);

        return () => clearInterval(interval);
    }, [startTime]);

    if (!startTime || secondsLeft === null) return null;

    const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const seconds = String(secondsLeft % 60).padStart(2, '0');

    return (
        <div className={styles.timer}>
            זמן שנותר לשמירת המושב עד לתשלום: <strong>{minutes}:{seconds}</strong>
        </div>
    );
}

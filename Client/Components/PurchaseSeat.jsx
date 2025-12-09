import { useEffect, useState } from "react";
import styles from "../CSS/SeatMap.module.css";
import SeatPreview from "./SeatPreview";
import SeatHoldTimer from "./SeatHoldTimer";
import { sendRequest } from "../src/RequestApi";
import { useLocalStorage } from 'usehooks-ts';
import { toast } from "react-toastify";

export default function PurchaseSeat({
  eventId,
  eventTitle,
  heldSeats,
  setHeldSeats,
  pendingSeats,
  setPendingSeats,
  setShowContinue
}) {
  const [seats, setSeats] = useState([]);
  const [maxRow, setMaxRow] = useState(0);
  const [maxSeat, setMaxSeat] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hoveredSeat, setHoveredSeat] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ x: 0, y: 0 });
  const [loadingSeats, setLoadingSeats] = useState([]);
  const [holdStartTime, setHoldStartTime] = useLocalStorage(`holdStartTime_${eventId}`, null);

  useEffect(() => {
    setShowContinue(heldSeats.length === 0 && pendingSeats.length === 0)
  }, [pendingSeats, heldSeats]);

  useEffect(() => {
    fetchSeats();
  }, []);

  const releaseAllSeats = async () => {
    for (let seat of heldSeats) {
      try {
        await sendRequest({
          method: "PUT",
          url: `/events/${eventId}/unhold-seat`,
          body: { row: seat.row, number: seat.number },
          skipAuth: false,
        });
      } catch (err) {
        console.error(`שגיאה בשחרור המושב ${seat.row}-${seat.number}:`, err);
      }
    }
    setHeldSeats([]);
    setHoldStartTime(null);
  };

  const fetchSeats = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await sendRequest({
        method: "GET",
        url: `/events/${eventId}/seats`,
      });

      if (res.status === "SUCCESS") {
        const fetchedSeats = res.data;
        setSeats(fetchedSeats);
        const rows = fetchedSeats.map(s => s.row);
        const numbers = fetchedSeats.map(s => s.number);
        setMaxRow(Math.max(...rows));
        setMaxSeat(Math.max(...numbers));
      }
    } catch (err) {
      console.error("Error fetching seats:", err);
    }
    setLoading(false);
  };

  const renderSeat = (row, number) => {
    const seat = seats.find(s => s.row === row && s.number === number);
    if (!seat) {
      return <div key={`${row}-${number}`} className={styles.empty}></div>;
    }

    const seatKey = `${row}-${number}`;
    const isHeld = heldSeats.some(s => s.row === row && s.number === number);
    const isPending = pendingSeats.includes(seatKey);
    const isAvailable = (seat.isAvailable || isHeld);
    const isLoading = loadingSeats.includes(seatKey);

    const handleMouseEnter = (e) => {
      const rect = e.target.getBoundingClientRect();
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const scrollX = window.scrollX || document.documentElement.scrollLeft;

      setHoveredSeat(seat);
      setHoverPosition({
        x: rect.left + rect.width / 2 + scrollX,
        y: rect.top + scrollY - 10,
      });
    };

    const handleMouseLeave = () => {
      setHoveredSeat(null);
    };

    const toggleSeatSelection = async () => {
      if (loadingSeats.includes(seatKey)) return;
      setLoadingSeats(prev => [...prev, seatKey]);

      if (isHeld) {
        try {
          const res = await sendRequest({
            method: "PUT",
            url: `/events/${eventId}/unhold-seat`,
            body: { row, number },
            skipAuth: false,
          });

          if (res.status === "SUCCESS") {
            setHeldSeats(prev => prev.filter(s => !(s.row === row && s.number === number)));
          } else {
            alert("נכשל בביטול ההחזקה: " + res.error.message);
          }
        } catch (err) {
          console.error("Error releasing seat:", err);
        } finally {
          setLoadingSeats(prev => prev.filter(k => k !== seatKey));
        }
        return;
      }

      if (isPending) {
        setPendingSeats(prev => prev.filter(k => k !== seatKey));
        setLoadingSeats(prev => prev.filter(k => k !== seatKey));
        return;
      }

      try {
        const res = await sendRequest({
          method: "PUT",
          url: `/events/${eventId}/hold-seat`,
          body: { row, number },
          skipAuth: false,
        });

        if (res.status === "SUCCESS") {
          const seatWithPrice = {
            row,
            number,
            price: 50, // או מחיר דינמי אם יש
          };

          setHeldSeats(prev => [...prev, seatWithPrice]);

          if (heldSeats.length === 0) {
            setHoldStartTime(Date.now());
          }
        } else {
          setPendingSeats(prev => [...prev, seatKey]);
         toast.error(res.error);
        }
      } catch (err) {
        console.error("Error holding seat:", err);
        setPendingSeats(prev => [...prev, seatKey]);
      } finally {
        setLoadingSeats(prev => prev.filter(k => k !== seatKey));
      }
    };

    return (
      <button
        key={seatKey}
        className={`
          ${isAvailable ? styles.seat : styles.seatUnavailable}
          ${isHeld ? styles.seatHeld : ''}
          ${isPending ? styles.seatPending : ''}
        `}

        disabled={!isAvailable || isLoading}
        onClick={toggleSeatSelection}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {isLoading ? (
          <span className={styles.loader}></span>
        ) : !isAvailable ? (
          "x"
        ) : isHeld || isPending ? (
          "✔"
        ) : (
          seat.number
        )}
      </button>
    );
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>בחרו מושב</h2>
      <SeatHoldTimer
        trigger={holdStartTime != null}
        trigger_stop={heldSeats.length === 0}
        onStop={() => { setHoldStartTime(null); }}
        startTime={holdStartTime}
        onExpire={releaseAllSeats}
      />

      {loading ? (
        <p>טוען מושבים...</p>
      ) : (
        <div className={styles.seatGrid}>
          {[...Array(maxRow)].map((_, rowIndex) => (
            <div className={styles.rowWithLabel} key={rowIndex}>
              <div className={styles.rowLabel}>{rowIndex + 1}</div>
              <div className={styles.row}>
                {[...Array(maxSeat)].map((_, seatIndex) =>
                  renderSeat(rowIndex + 1, seatIndex + 1)
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {hoveredSeat && (
        <SeatPreview
          seat={hoveredSeat}
          eventTitle={eventTitle || "האירוע"}
          position={hoverPosition}
        />
      )}
    </div>
  );
}

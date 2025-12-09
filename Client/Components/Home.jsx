
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import styles from "../CSS/Home.module.css";
import { sendRequest } from "../src/RequestApi";
import Event from "./Event";
import FullEvent from "./FullEvent";

export default function Home() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [lastId, setLastId] = useState(null);
    const [hasMore, setHasMore] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const handleScroll = () => {
            if (
                window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 &&
                !loading &&
                hasMore
            ) {
                fetchEvents();
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [loading, lastId, hasMore]);

    const fetchEvents = async () => {
        if (loading || !hasMore) return;
        setLoading(true);
        try {
            const url = lastId ? `/events?lastId=${lastId}` : '/events';
            const res = await sendRequest({ method: 'GET', url });

            if (res.status === 'SUCCESS') {
                if (res.data.length === 0) {
                    setHasMore(false);
                } else {
                    setEvents(prev => [...prev, ...res.data]);
                    setLastId(res.data[res.data.length - 1]._id);
                }
            }
        } catch (err) {
            console.error('Error fetching events:', err);
        }
        setLoading(false);
    };

    const openFullEvent = (eventId) => {
        navigate(`events/${eventId}`);
    };

    return (
        <div className={styles.container}>
            <main className={styles.main}>
                <h1 className={styles.heading}>הופעות קרובות</h1>
                <div className={styles.eventsGrid}>
                    {events.map((e) => (
                        <Event key={e._id} eventDetails={e} openFullEvent={openFullEvent} />
                    ))}
                    {!hasMore && <p>אין עוד אירועים</p>}
                </div>
                <Outlet />
            </main>
        </div>
    );
}

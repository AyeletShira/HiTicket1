// import { useParams, useLocation } from "react-router-dom";
// import { useState, useEffect, useRef } from "react";
// import styles from "../CSS/Hall.module.css";
// import { sendRequest } from "../src/RequestApi";
// import PurchaseHall from "./PurchaseHall";
// import PurchaseSeat from "./PurchaseSeat";
// import CheckOut from "./CheckOut";
// import PaymentForm from "./PaymentForm";
// import OrderSummary from "./OrderSummary";
// import { useLocalStorage } from 'usehooks-ts';

// export default function PurchaseContainer() {
//   const { hallid } = useParams();
//   const location = useLocation();
//   const { eventId, title } = location.state || {};

//   const [loading, setLoading] = useState(false);
//   const [hallDetails, setHallDetails] = useState({});
//   const [onHall, setOnHall] = useState(true);
//   const [heldSeats, setHeldSeats] = useLocalStorage(`heldSeats_${eventId}`, []);
//   const [pendingSeats, setPendingSeats] = useState([]);
//   const [showSignup, setShowSignup] = useState(false);
//   const [showContinue, setShowContinue] = useState(false);
//   const [userDetails, setUserDetails] = useState({ fullName: "", email: "", password: "" });
//   const [isStored, setStored] = useState(false);
//   const [isLogin, setIsLogin] = useState(false);
//   const [error, setError] = useState("");
//   const [showPayment, setShowPayment] = useState(false);

//   // ref לטופס התשלום
//   const paymentFormRef = useRef(null);

//   const savedUser = JSON.parse(localStorage.getItem("user"));

//   useEffect(() => {
//     fetchHall();
//     if (savedUser) {
//       setStored(true);
//       setUserDetails({
//         fullName: savedUser.name || "",
//         email: savedUser.email || "",
//         password: ""
//       });
//     }
//   }, []);

//   const fetchHall = async () => {
//     if (loading) return;
//     setLoading(true);
//     try {
//       const res = await sendRequest({ method: 'GET', url: `/halls/${hallid}/size` });
//       if (res.status === 'SUCCESS') setHallDetails(res.data);
//     } catch (err) {
//       console.error('Error fetching hall size:', err);
//     }
//     setLoading(false);
//   };

//   const showSeats = () => setOnHall(false);

//   const tryHeldPending = async () => {
//     if (pendingSeats.length === 0 || loading) return;
//     setLoading(true);
//     try {
//       const res = await sendRequest({
//         method: "PUT",
//         url: `/events/${eventId}/hold-seats`,
//         body: {
//           seats: pendingSeats.map(key => {
//             const [row, number] = key.split("-").map(Number);
//             return { row, number };
//           })
//         }
//       });

//       if (res.status === "SUCCESS") {
//         const { newlyHeld } = res.data;
//         const accepted = pendingSeats.map(key => {
//           const [row, number] = key.split("-").map(Number);
//           return newlyHeld.find(s => s.row === row && s.number === number) && {
//             row,
//             number,
//             price: 50
//           };
//         }).filter(Boolean);
//         setHeldSeats([...heldSeats, ...accepted]);
//         setPendingSeats([]);
//       }
//     } catch (err) {
//       console.error("Error holding seats:", err);
//     }
//     setLoading(false);
//   };

//   const registerLogin = async () => {
//     const { fullName, email, password } = userDetails;
//     if (!fullName || !email || (!isStored && !password)) {
//       setError("יש למלא את כל השדות");
//       return;
//     }
//     try {
//       const endpoint = isLogin ? "/users/login" : "/users/register";
//       const res = await sendRequest({
//         method: "POST",
//         url: endpoint,
//         body: userDetails,
//         skipAuth: true,
//       });
//       if (res.status === "SUCCESS") {
//         const { token } = res.data;
//         localStorage.setItem("token", token);
//         localStorage.setItem("user", JSON.stringify(res.data));
//         setShowPayment(true);
//       } else {
//         setError("האימות נכשל, נא לבדוק את הפרטים.");
//       }
//     } catch (err) {
//       alert(err);
//       setError("שגיאה בשרת, נסה שוב מאוחר יותר.");
//     }
//   };

//   const buyTickets = async () => {
//     if (loading || heldSeats.length === 0) return;
//     setLoading(true);

//     try {
//       const res = await sendRequest({
//         method: 'POST',
//         url: '/tickets',
//         body: {
//           eventId: eventId,
//           seats: heldSeats.map(seat => ({
//             row: seat.row,
//             number: seat.number,
//             price: seat.price || 50, // ודא שמועבר price
//           }))
//         },
//         skipAuth: false
//       });

//       if (res.status === 'SUCCESS' || res.status === 201) {
//         console.log("כרטיסים נוצרו:", res.data);
//         // לדוגמה, אפשר לנקות את הכיסאות ולנווט למסך סיום
//         setHeldSeats([]);
//         // אפשרות: ניווט
//         // navigate("/confirmation");
//       } else {
//         console.error("שגיאה ביצירת כרטיסים:", res);
//       }

//     } catch (err) {
//       console.error('שגיאה בשרת:', err);
//     }

//     setLoading(false);
//   };

//   const continueSignIn = async () => {
//     if (!showSignup) {
//       await tryHeldPending();
//       setShowSignup(true);
//       return;
//     }
//     if (!isStored) {
//       await registerLogin();
//     } else if (!showPayment) {
//       setShowPayment(true);
//     } else {
//       // כשכפתור נלחץ בטופס התשלום - מפעיל את submit של הטופס דרך ה-ref
//       if (paymentFormRef.current) {
//         paymentFormRef.current.submitForm();
//         await buyTickets()
//       }
//     }
//   };

//   const layout = (formComponent) => (
//     <div className={styles.flexContainer}>
//       <div className={styles.formContainer}>{formComponent}</div>
//       <OrderSummary eventTitle={title} heldSeats={heldSeats} />
//     </div>
//   );

//   return (
//     <div className={styles.container}>
//       <main className={styles.main}>
//         {showPayment ? (
//           layout(<PaymentForm ref={paymentFormRef} heldSeats={heldSeats} eventTitle={title} />)
//         ) : !showSignup ? (
//           <>
//             <h1 className={styles.heading}>תפסו מקום ב{hallDetails.name}</h1>
//             {onHall ? (
//               <PurchaseHall hallDetails={hallDetails} loading={loading} showSeats={showSeats} />
//             ) : (
//               <PurchaseSeat
//                 eventId={eventId}
//                 eventTitle={title}
//                 heldSeats={heldSeats}
//                 setHeldSeats={setHeldSeats}
//                 pendingSeats={pendingSeats}
//                 setPendingSeats={setPendingSeats}
//                 setShowContinue={setShowContinue}
//               />
//             )}
//           </>
//         ) : (
//           layout(
//             <CheckOut
//               eventTitle={title}
//               heldSeats={heldSeats}
//               userDetails={userDetails}
//               setUserDetails={setUserDetails}
//               error={error}
//               setError={setError}
//               isStored={isStored}
//               isLogin={isLogin}
//               setIsLogin={setIsLogin}
//             />
//           )
//         )}
//       </main>

//       {(
//         <button
//           className={styles.continueButton}
//           onClick={continueSignIn}
//           disabled={!showSignup && heldSeats.length === 0 && pendingSeats.length === 0}
//         >
//           {!showPayment ? (
//             !showSignup
//               ? heldSeats.length === 0 && pendingSeats.length === 0
//                 ? "לא נבחרו מושבים"
//                 : "הרשם"
//               : "לתשלום"
//           ) : (
//             "סיים הזמנה"
//           )}
//         </button>

//       )}
//     </div>
//   );
// }

import { useParams, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import styles from "../CSS/Hall.module.css";
import { sendRequest } from "../src/RequestApi";
import PurchaseHall from "./PurchaseHall";
import PurchaseSeat from "./PurchaseSeat";
import CheckOut from "./CheckOut";
import PaymentForm from "./PaymentForm";
import OrderSummary from "./OrderSummary";
import { useLocalStorage } from 'usehooks-ts';
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";


export default function PurchaseContainer() {
  const navigate = useNavigate();
  const { hallid } = useParams();
  const location = useLocation();
  const { eventId, title } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [hallDetails, setHallDetails] = useState({});
  const [onHall, setOnHall] = useState(true);
  const [heldSeats, setHeldSeats] = useLocalStorage(`heldSeats_${eventId}`, []);
  const [pendingSeats, setPendingSeats] = useState([]);
  const [showSignup, setShowSignup] = useState(false);
  const [userDetails, setUserDetails] = useState({ fullName: "", email: "", password: "" });
  const [isStored, setStored] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [error, setError] = useState("");
  const [showPayment, setShowPayment] = useState(false);

  const paymentFormRef = useRef(null);
  const savedUser = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchHall();
    if (savedUser) {
      setStored(true);
      setUserDetails({
        fullName: savedUser.name || "",
        email: savedUser.email || "",
        password: ""
      });
    }
  }, []);

  const fetchHall = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await sendRequest({ method: 'GET', url: `/halls/${hallid}/size` });
      if (res.status === 'SUCCESS') setHallDetails(res.data);
    } catch (err) {
      console.error('Error fetching hall size:', err);
    }
    setLoading(false);
  };

  const showSeats = () => setOnHall(false);

  const tryHeldPending = async () => {
    if (pendingSeats.length === 0 || loading) return;
    setLoading(true);
    try {
      const res = await sendRequest({
        method: "PUT",
        url: `/events/${eventId}/hold-seats`,
        body: {
          seats: pendingSeats.map(key => {
            const [row, number] = key.split("-").map(Number);
            return { row, number };
          })
        }
      });

      if (res.status === "SUCCESS") {
        const { newlyHeld } = res.data;
        const accepted = pendingSeats.map(key => {
          const [row, number] = key.split("-").map(Number);
          return newlyHeld.find(s => s.row === row && s.number === number) && {
            row,
            number,
            price: 50
          };
        }).filter(Boolean);
        setHeldSeats([...heldSeats, ...accepted]);
        setPendingSeats([]);
      }
    } catch (err) {
      console.error("Error holding seats:", err);
    }
    setLoading(false);
  };

  const registerLogin = async () => {
    const { fullName, email, password } = userDetails;
    if (!fullName || !email || (!isStored && !password)) {
      setError("יש למלא את כל השדות");
      return;
    }
    try {
      const endpoint = isLogin ? "/users/login" : "/users/register";
      const res = await sendRequest({
        method: "POST",
        url: endpoint,
        body: userDetails,
        skipAuth: true,
      });
      if (res.status === "SUCCESS") {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data));
        // const { token } = res.data;
        // localStorage.setItem("token", token);
        // localStorage.setItem("user", JSON.stringify(res.data));
        setShowPayment(true);
      } else {
        setError("האימות נכשל, נא לבדוק את הפרטים.");
      }
    } catch (err) {
      alert(err);
      setError("שגיאה בשרת, נסה שוב מאוחר יותר.");
    }
  };


  const buyTickets = async () => {
    if (loading || heldSeats.length === 0) return;
    setLoading(true);
    try {
      const res = await sendRequest({
        method: 'POST',
        url: '/tickets',
        body: {
          eventId: eventId,
          seats: heldSeats.map(seat => ({
            row: seat.row,
            number: seat.number,
            price: seat.price || 50,
          }))
        },
        skipAuth: false,
        sendSessionId: true
      });
      if (res.status === 'SUCCESS' || res.status === 201) {

        const boughtSeats = [...heldSeats]; // שמירת העתק
        setHeldSeats([]); // אחר כך לרוקן

        const confirmationId = res.data?.confirmationId || 'לא ידוע';
        toast.success(`🎉 הכרטיסים נקנו בהצלחה! מספר אישור: ${confirmationId}`);
        setTimeout(() => {
          navigate('/hiticket/purchase/confirmation', {
            state: {
              confirmationId,
              tickets: boughtSeats,
              buyerName: savedUser.name,
            },
          });
        }, 6000);

      }
      else {
        console.error("שגיאה ביצירת כרטיסים:", res);
        toast.error("אירעה שגיאה בעת רכישת הכרטיסים. נסי שוב.");
      }
    } catch (err) {
      console.error('שגיאה בשרת:', err);
      toast.error("שגיאת שרת בעת רכישת כרטיסים.");
    }
    setLoading(false);
  };


  const continueSignIn = async () => {
    if (!showSignup) {
      await tryHeldPending();
      if(heldSeats.length>0){
      setShowSignup(true);

      }
      else{
        setShowSignup(false);
        toast.error("המושבים שבחרת משאירים מושב בודד")
      }
      return;
    }
    if (!isStored && !showPayment) {
      await registerLogin();
    } else if (isStored) {



      setShowPayment(true);

    }
    if (showPayment) {
      if (paymentFormRef.current) {
        const valid = paymentFormRef.current.submitForm();
        if (valid) await buyTickets();
      }
    }
  };

  const layout = (formComponent) => (
    <div className={styles.flexContainer}>
      <div className={styles.formContainer}>{formComponent}</div>
      <OrderSummary eventTitle={title} heldSeats={heldSeats} />
    </div>
  );

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        {showPayment ? (
          layout(<PaymentForm ref={paymentFormRef} heldSeats={heldSeats} eventTitle={title} />)
        ) : !showSignup ? (
          <>
            <h1 className={styles.heading}>תפסו מקום ב{hallDetails.name}</h1>
            {onHall ? (
              <PurchaseHall hallDetails={hallDetails} loading={loading} showSeats={showSeats} />
            ) : (
              <PurchaseSeat
                eventId={eventId}
                eventTitle={title}
                heldSeats={heldSeats}
                setHeldSeats={setHeldSeats}
                pendingSeats={pendingSeats}
                setPendingSeats={setPendingSeats}
                setShowContinue={() => { }}
              />
            )}
          </>
        ) : (
          layout(
            <CheckOut
              eventTitle={title}
              heldSeats={heldSeats}
              userDetails={userDetails}
              setUserDetails={setUserDetails}
              error={error}
              setError={setError}
              isStored={isStored}
              isLogin={isLogin}
              setIsLogin={setIsLogin}
            />
          )
        )}
      </main>

      <button
        className={styles.continueButton}
        onClick={continueSignIn}
        disabled={!showSignup && heldSeats.length === 0 && pendingSeats.length === 0}
      >
        {!showPayment ? (
          !showSignup
            ? heldSeats.length === 0 && pendingSeats.length === 0
              ? "לא נבחרו מושבים"
              : "הרשם"
            : "לתשלום"
        ) : (
          "סיים הזמנה"
        )}
      </button>
    </div>
  );
}

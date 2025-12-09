import { useRef, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import styles from '../CSS/Confirmation.module.css';

export default function Confirmation() {
  const location = useLocation();
  const navigate = useNavigate();

  const { confirmationId, tickets = [], buyerName = "לקוח יקר" } = location.state || {};
  const contentRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (!confirmationId || tickets.length === 0) {
      navigate('/hiticket');
    }
  }, [confirmationId, tickets, navigate]);

  if (!confirmationId || tickets.length === 0) return null;

  const handleDownload = async () => {
    if (!contentRef.current) return;
    setIsDownloading(true);

    await new Promise(r => setTimeout(r, 100));

    const canvas = await html2canvas(contentRef.current, {
      scale: 2,
      useCORS: true,
      scrollY: -window.scrollY,
    });
    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF('p', 'pt', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    const imgProps = pdf.getImageProperties(imgData);
    const imgHeight = (imgProps.height * pdfWidth) / imgProps.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;
    }

    pdf.save(`confirmation_${confirmationId}.pdf`);
    setIsDownloading(false);
  };

  return (
    <div className={styles.container}>
      <div ref={contentRef} className={styles.pdfContent}>
        <h1 className={styles.heading}>אישור רכישה</h1>
        <p><strong>מספר אישור:</strong> {confirmationId}</p>
        <p><strong>שם המזמין:</strong> {buyerName}</p>

        <h2>פרטי המושבים:</h2>
        <table className={styles.ticketTable}>
          <thead>
            <tr>
              <th>שורה</th>
              <th>כיסא</th>
              <th>מחיר (₪)</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket, i) => (
              <tr key={i}>
                <td>{ticket.row}</td>
                <td>{ticket.number}</td>
                <td>{ticket.price}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className={styles.totalPrice}>
          <strong>סך כל התשלום: </strong>
          {tickets.reduce((sum, t) => sum + t.price, 0)} ₪
        </p>
      </div>

      {!isDownloading && (
        <>
          <button className={styles.downloadButton} onClick={handleDownload}>
            📄 הורד אישור PDF
          </button>
          <button
            className={styles.downloadButton}
            onClick={() => navigate("/hiticket")}
            style={{ marginTop: "1rem" }}
          >
            ⬅ חזרה לעמוד הבית
          </button>
        </>
      )}
    </div>
  );
}


import { Outlet } from 'react-router-dom';
import styles from '../CSS/Home.module.css';

export default function PurchaseLayout() {
  return (
    <div className={styles.container}>

      <main className={styles.main}>
        <Outlet />
      </main>

    </div>
  );
}

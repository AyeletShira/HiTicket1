// Components/Layout.jsx
import Header from './Header';
import Footer from './Footer';
import { Outlet } from 'react-router-dom';
import styles from '../CSS/Home.module.css';

export default function HomeLayout() {
   
  
  return (
    <div className={styles.container}>
      <Header/>
      <main className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

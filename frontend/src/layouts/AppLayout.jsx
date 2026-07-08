import { useState } from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import Header from '../components/Header/Header';
import styles from './AppLayout.module.css';

function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box className={styles.shell}>
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <Box className={styles.main}>
        <Header onToggleSidebar={() => setMobileOpen(!mobileOpen)} />
        <Box component="main" className={styles.content}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export default AppLayout;

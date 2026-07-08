import { Avatar, Box, Button, Chip, Stack, Typography, IconButton } from '@mui/material';
import { FiLogOut, FiMenu } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import NotificationBell from '../NotificationBell/NotificationBell';
import { useAuth } from '../../context/AuthContext';
import styles from './Header.module.css';

function Header({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className={styles.header}>
      <IconButton 
        color="inherit" 
        aria-label="open drawer" 
        edge="start" 
        onClick={onToggleSidebar}
        className={styles.menuButton}
      >
        <FiMenu />
      </IconButton>
      <Box className={styles.spacer} />
      <Stack direction="row" alignItems="center" spacing={1.2} className={styles.headerRight}>
        <NotificationBell />
        <Chip size="small" label={user?.roleName || 'Employee'} color="primary" variant="outlined" className={styles.roleChip} />
        <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: 14 }}>
          {(user?.EmployeeName || user?.Email || 'U').slice(0, 1)}
        </Avatar>
        <Box className={styles.userText}>
          <strong>{user?.EmployeeName || 'User'}</strong>
          <span>{user?.DepartmentName || user?.Email || 'HR Portal'}</span>
        </Box>
        <Button variant="outlined" size="small" startIcon={<FiLogOut />} onClick={handleLogout} className={styles.logoutBtn}>Logout</Button>
      </Stack>
    </header>
  );
}

export default Header;

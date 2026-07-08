import { Badge, IconButton, Menu, MenuItem, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { FiBell } from 'react-icons/fi';
import { notificationApi } from '../../api/services';

function NotificationBell() {
  const [anchor, setAnchor] = useState(null);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationApi.list(true).then((res) => {
      const data = res.data || [];
      setItems(data);
      setUnreadCount(data.length);
    }).catch(() => {
      setItems([]);
      setUnreadCount(0);
    });
  }, []);

  const handleClick = (event) => {
    setAnchor(event.currentTarget);
    if (unreadCount > 0) {
      Promise.all(items.map((item) => notificationApi.markRead(item.NotificationID)))
        .then(() => {
          setUnreadCount(0);
        })
        .catch((err) => console.error('Failed to mark notifications read:', err));
    }
  };

  const handleClose = () => {
    setAnchor(null);
    setItems([]);
  };

  return (
    <>
      <IconButton onClick={handleClick}>
        <Badge badgeContent={unreadCount} color="error"><FiBell /></Badge>
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={handleClose} PaperProps={{ sx: { width: 320 } }}>
        {items.slice(0, 8).map((item) => (
          <MenuItem key={item.NotificationID} sx={{ whiteSpace: 'normal' }}>
            <Typography variant="body2">{item.NotificationText}</Typography>
          </MenuItem>
        ))}
        {!items.length && <MenuItem><Typography variant="body2" color="text.secondary">No unread notifications</Typography></MenuItem>}
      </Menu>
    </>
  );
}

export default NotificationBell;

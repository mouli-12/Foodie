import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Box, Typography, Paper, CircularProgress } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';

const ItemsPage = () => {
  const { user } = useAuth();
  const emailId = user?.email;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ 1. Fetch all orders for this user
  const fetchUserOrders = async () => {
    try {
      const res = await axios.get(`http://localhost:8080/api/orders/user/${emailId}`);
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to fetch user orders', err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ 2. Poll status of each order every 5s
  const refreshStatuses = async () => {
    try {
      const updated = await Promise.all(
        orders.map(async (order) => {
          const statusRes = await axios.get(
            `http://localhost:8080/api/orders/${order.orderId}/status`
          );
          return { ...order, status: statusRes.data.status };
        })
      );
      setOrders(updated);
    } catch (err) {
      console.error('Status refresh failed', err);
    }
  };

  useEffect(() => {
    if (!emailId) return;
    fetchUserOrders();
  }, [emailId]);

  useEffect(() => {
    if (orders.length === 0) return;
    const interval = setInterval(refreshStatuses, 5000);
    return () => clearInterval(interval);
  }, [orders]);

  if (loading) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        My Orders
      </Typography>
      {orders.length === 0 && <Typography>No orders found.</Typography>}

      {orders.map((order) => (
        <Paper key={order.orderId} sx={{ p: 2, mb: 2 }}>
          <Typography variant="h6">
            {order.restaurantName} – ₹{order.totalAmount}
          </Typography>
          <Typography variant="body2">Order ID: {order.orderId}</Typography>
          <Typography variant="body1" sx={{ mt: 1 }}>
            Status: <strong>{order.status}</strong>
          </Typography>

          <Box sx={{ mt: 1 }}>
            {order.items.map((item) => (
              <Typography key={item.itemId} variant="body2">
                • {item.itemName} × {item.quantity}
              </Typography>
            ))}
          </Box>
        </Paper>
      ))}
    </Box>
  );
};

export default ItemsPage;

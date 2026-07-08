import { Box, Button, Card, CardContent, Stack, TextField, Typography, IconButton, InputAdornment, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiLock, FiUserCheck, FiEye, FiEyeOff, FiSun, FiMoon } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/services';
import styles from './Login.module.css';

function Login() {
  const { register, handleSubmit, getValues } = useForm();
  const [mode, setMode] = useState('sso');
  const [showPassword, setShowPassword] = useState(false);
  const [theme, setTheme] = useState('dark');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  // Reset password state
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const onSubmit = async (values) => {
    try {
      await login(values, mode);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleForgotPasswordClick = async () => {
    const enteredIdentifier = getValues('email');
    if (!enteredIdentifier) {
      toast.error('Please enter your Email or Employee ID first to reset your password.');
      return;
    }
    
    setResetEmail(enteredIdentifier);
    setResetCode('');
    setNewPassword('');
    setResetLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: enteredIdentifier });
      toast.success(res.data?.message || 'Verification code sent to your registered email.');
      setResetStep(2);
      setShowResetDialog(true);
    } catch (error) {
      toast.error(error.message || 'Failed to send verification code.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleSendCode = async () => {
    if (!resetEmail) {
      toast.error('Email is required');
      return;
    }
    setResetLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: resetEmail });
      toast.success(res.data?.message || 'Verification code sent to your email.');
      setResetStep(2);
    } catch (error) {
      toast.error(error.message || 'Failed to send verification code.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetCode || !newPassword) {
      toast.error('Verification code and new password are required');
      return;
    }
    setResetLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: resetEmail,
        code: resetCode,
        newPassword: newPassword
      });
      toast.success(res.data?.message || 'Password reset successfully!');
      setShowResetDialog(false);
    } catch (error) {
      toast.error(error.message || 'Failed to reset password.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <Box className={`${styles.page} ${theme === 'light' ? styles.light : styles.dark}`}>
      <IconButton 
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} 
        sx={{ 
          position: 'absolute', 
          top: 16, 
          right: 16, 
          color: theme === 'light' ? '#0f172a' : '#ffffff', 
          bgcolor: theme === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.08)', 
          zIndex: 10,
          '&:hover': { 
            bgcolor: theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)' 
          } 
        }}
      >
        {theme === 'light' ? <FiMoon /> : <FiSun />}
      </IconButton>
      <div className={styles.wrap}>
        <section className={styles.panel}>
          <img className={styles.logo} src="/my_workplace_simple_logo.svg" alt="MY WORKPLACE" />
          <Typography variant="h1" sx={{ fontWeight: 800, letterSpacing: '0.5px' }}>MY WORKPLACE</Typography>
          <br></br>
          <Typography mt={1.5} sx={{ lineHeight: 1.6 }}>
            Centralized employee service desk for Payroll, Leave, Benefits, Compliance, HR Administration, and employee relations.
          </Typography>
          <br></br>
          <Stack direction="row" spacing={1} mt={3} sx={{ flexWrap: 'wrap' }}>
            {['SLA Tracking', 'Workflow Routing', 'CSAT', 'Knowledge Base'].map((item) => <span className={styles.pill} key={item}>{item}</span>)}
          </Stack>
        </section>

        <section className={styles.signinPanel}>
          <Card className={styles.card}>
            <CardContent sx={{ p: 0 }}>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>Sign in</Typography>
              <br></br>
              <Typography variant="body2" color="text.secondary" mt={2} mb={3}>
                Use {mode === 'sso' ? 'LMEL SSO for employees' : 'HR credentials for HR Executive, Manager, HR Head, Admin, and Super Admin.'}
              </Typography>
              <br></br>
              <Stack direction="row" spacing={1} mb={3}>
                <Button 
                  variant={mode === 'sso' ? 'contained' : 'outlined'} 
                  onClick={() => setMode('sso')}
                  startIcon={<FiUserCheck />}
                >
                  Employee Login
                </Button>
                <br></br>
                <Button 
                  variant={mode === 'profile' ? 'contained' : 'outlined'} 
                  onClick={() => setMode('profile')}
                  startIcon={<FiLock />}
                >
                  HR Login
                </Button>
              </Stack>
              <br></br>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Stack spacing={2}>
                  {mode === 'sso' ? (
                    <>
                      <TextField label="Email" type="email" {...register('email', { required: true })} />
                      <TextField 
                        label="Password" 
                        type={showPassword ? 'text' : 'password'} 
                        {...register('password', { required: true })} 
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                      <Typography 
                        component="a" 
                        href="http://45.114.143.183:83/auth/forgot-password" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        sx={{ cursor: 'pointer', fontSize: '0.85rem', color: 'primary.main', textDecoration: 'none', alignSelf: 'flex-end', mt: -1 }}
                      >
                        Forgot Password?
                      </Typography>
                    </>
                  ) : (
                    <>
                      <TextField label="Email" type="text" {...register('email', { required: true })} />
                      <TextField 
                        label="Password" 
                        type={showPassword ? 'text' : 'password'} 
                        {...register('password', { required: true })} 
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                      <Typography 
                        onClick={handleForgotPasswordClick} 
                        sx={{ cursor: 'pointer', fontSize: '0.85rem', color: 'primary.main', alignSelf: 'flex-end', mt: -1 }}
                      >
                        Forgot Password?
                      </Typography>
                    </>
                  )}
                  <Button type="submit" variant="contained" size="large" sx={{ mt: 1 }} disabled={loading}>
                    Login
                  </Button>
                </Stack>
              </form>
            </CardContent>
          </Card>
        </section>
      </div>

      <Dialog open={showResetDialog} onClose={() => !resetLoading && setShowResetDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Forgot Password</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            {resetStep === 1 ? (
              <>
                <Typography variant="body2" color="text.secondary">
                  Enter your email address to receive a password reset verification code.
                </Typography>
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  disabled={resetLoading}
                />
              </>
            ) : (
              <>
                <Typography variant="body2" color="text.secondary">
                  A verification code has been sent to <strong>{resetEmail}</strong>. Please enter the code and set your new password.
                </Typography>
                <TextField
                  label="Verification Code"
                  type="text"
                  fullWidth
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  disabled={resetLoading}
                  inputProps={{ maxLength: 6 }}
                />
                <TextField
                  label="New Password"
                  type={showResetPassword ? 'text' : 'password'}
                  fullWidth
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={resetLoading}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowResetPassword(!showResetPassword)} edge="end">
                          {showResetPassword ? <FiEyeOff /> : <FiEye />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                />
              </>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowResetDialog(false)} disabled={resetLoading}>Cancel</Button>
          {resetStep === 1 ? (
            <Button onClick={handleSendCode} variant="contained" disabled={resetLoading}>
              {resetLoading ? 'Sending...' : 'Send Code'}
            </Button>
          ) : (
            <Button onClick={handleResetPassword} variant="contained" disabled={resetLoading}>
              {resetLoading ? 'Resetting...' : 'Reset Password'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Login;

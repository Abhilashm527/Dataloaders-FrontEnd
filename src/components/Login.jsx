// src/components/Login.jsx
import React, { useState } from 'react';
import { Input, Button, Typography, Space, message } from 'antd';
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

const { Title, Text } = Typography;

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const from = '/mock-nexus';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async () => {
    const newErrors = { email: '', password: '' };

    if (!email) newErrors.email = 'Please enter your email';
    else if (!validateEmail(email)) newErrors.email = 'Please enter a valid email';
    if (!password) newErrors.password = 'Please enter your password';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    setErrors(newErrors);
    if (newErrors.email || newErrors.password) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: '#fefefe',
        fontFamily: 'Inter, Arial, Helvetica, sans-serif',
      }}
    >
      {/* Left Section - Login Form */}
      <div
        style={{
          flex: '0 0 480px',
          background: '#fff',
          padding: '80px 50px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Logo */}
        <div style={{ marginBottom: 60 }}>
          <Space align="center" style={{ marginBottom: 8 }}>
            <div
              style={{
                width: 40,
                height: 40,
                background: '#3574f0',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: 20,
              }}
            >
              ⚡
            </div>
            <Title
              level={2}
              style={{ margin: 0, fontSize: 32, fontWeight: 600, color: 'black' }}
            >
              NEW APP
            </Title>
          </Space>
          <Text style={{ display: 'block', color: '#666', fontSize: 14, marginTop: 4 }}>
            Simplifying Integrations, Empowering Innovation.
          </Text>
        </div>

        {/* Form */}
        <div style={{ flex: 1 }}>
          <Title level={3} style={{ marginBottom: 8, fontSize: 30, fontWeight: 600,color: '#595959' }}>
            Sign in to your account
          </Title>
          <Text style={{ display: 'block', marginBottom: 40, color: '#666', fontSize: 14 }}>
            Welcome back! Please enter your details.
          </Text>

          {/* Email Field */}
          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                display: 'block',
                color: '#595959',
                fontSize: 13,
                marginBottom: 8,
              }}
            >
              Email
            </label>
            <Input
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors({ ...errors, email: '' });
              }}
              placeholder="Enter your Email"
              status={errors.email ? 'error' : ''}
              style={{
                borderRadius: 0,
                fontSize: 13,
                height: 30,
              }}
            />
            {errors.email && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.email}</Text>}
          </div>

          {/* Password Field */}
          <div style={{ marginBottom: 32 }}>
            <label
              style={{
                display: 'block',
                fontSize: 13,
                color: '#595959',
                marginBottom: 8,
              }}
            >
              Password
            </label>
            <Input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors({ ...errors, password: '' });
              }}
              placeholder="Enter your Password"
              status={errors.password ? 'error' : ''}
              suffix={
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: 'pointer', color: '#999' }}
                >
                  {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                </span>
              }
              style={{
                borderRadius: 0,
                fontSize: 13,
                height: 30,
              }}
            />
            {errors.password && (
              <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.password}</Text>
            )}
          </div>

          <Button
            type="primary"
            block
            loading={loading}
            onClick={handleSubmit}
            disabled={!email || !password}
            style={{
              height: 30,
              fontSize: 13,
              background: email && password ? '#3574f0' : '#e8e8e8',
              border: 'none',
              color: email && password ? 'white' : '#999',
              borderRadius: 0,
              cursor: email && password ? 'pointer' : 'not-allowed',
              marginBottom: 24,
            }}
            onMouseDown={(e) => e.currentTarget.style.outline = 'none'}
            onFocus={(e) => e.currentTarget.style.outline = 'none'}
          >
            Sign in
          </Button>

         
          <div style={{ textAlign: 'center' }}>
            <Text style={{ color: '#666', fontSize: 13 }}>Don't have an account? </Text>
              <a
              onClick={() => navigate('/signup')}
              style={{
                color: '#3574f0',
                fontSize: 13,
                textDecoration: 'none',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Create one 
            </a>
          </div>

          <div style={{ textAlign: 'center' }}>
            <a
              href="#"
              style={{
                color: '#3574f0',
                fontSize: 13,
                textDecoration: 'underline',
                fontWeight: 100,
              }}
            >
              Forgot Password
            </a>
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(180deg, #5B9FFF 0%, #4A7FE8 100%)',
          color: 'white',
          padding: '60px 80px',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <div style={{ maxWidth: 900, width: '100%', position: 'relative', zIndex: 1 }}>
          <div
            style={{
              background: 'rgba(0, 0, 0, 0.1)',
              borderRadius: 12,
              marginBottom: 60,
              boxShadow: '0 30px 60px rgba(0,0,0,0.2)',
              transform: 'perspective(1000px) rotateY(-5deg)',
              height: 450,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 16 }}>
              Platform Preview
            </Text>
          </div>

          <Title
            level={1}
            style={{
              color: 'white',
              marginBottom: 20,
              fontSize: 42,
              fontWeight: 600,
              lineHeight: 1.2,
            }}
          >
            Your Partner in Process Efficiency
          </Title>
          <Text
            style={{
              fontSize: 18,
              color: 'rgba(255,255,255,0.95)',
              display: 'block',
              lineHeight: 1.6,
            }}
          >
            PlatformNx is tailored for the modern enterprise—manage tasks effectively. With our
            plugin store, variable, and resource support, reduce repetitive tasks and focus on
            automation.
          </Text>

          <div
            style={{
              display: 'flex',
              gap: 8,
              justifyContent: 'center',
              marginTop: 40,
            }}
          >
            <div
              style={{ width: 8, height: 4, background: 'rgba(255,255,255,0.4)', borderRadius: 2 }}
            ></div>
            <div style={{ width: 32, height: 4, background: 'white', borderRadius: 2 }}></div>
            <div
              style={{ width: 8, height: 4, background: 'rgba(255,255,255,0.4)', borderRadius: 2 }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// src/components/Signup.jsx
import React, { useState } from 'react';
import { Input, Button, Typography, Space, message } from 'antd';
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import VerifyEmail from './VerifyEmail';

const { Title, Text } = Typography;

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [showVerify, setShowVerify] = useState(false);
  const [userEmail, setUserEmail] = useState('');


  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validate = () => {
    const newErrors = {};

    if (!formData.firstName) {
      newErrors.firstName = 'Please enter your firstName';
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = 'firstName must be at least 2 characters';
    }
    if (!formData.lastName) {
      newErrors.lastName = 'Please enter your lastName';
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = 'lastName must be at least 2 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Please enter your email';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Please enter your password';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
  if (!validate()) return;

  setLoading(true);
  const signupData = {
    firstName: formData.firstName,
    lastName: formData.lastName,
    email: formData.email,
    password: formData.password,
  };

  const result = await signup(signupData);
  setLoading(false);

  if (result.success) {
    // ✅ Instead of navigating away, show verify screen
    setUserEmail(formData.email);
    setShowVerify(true);
  } else {
    message.error(result.error || 'Signup failed');
  }
};


  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setErrors({ ...errors, [field]: '' });
  };

  const isFormValid = () => {
    return (
      formData.firstName &&
      formData.lastName &&
      formData.email &&
      formData.password &&
      formData.confirmPassword
    );
  };
  if (showVerify) {
  return (
    <VerifyEmail
      email={userEmail}
      onBackToLogin={() => navigate('/login')}
    />
  );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        background: '#fefefe',
        fontFamily: 'Inter, Arial, Helvetica, sans-serif',
      }}
    >
      {/* Left Section - Signup Form */}
      <div
        style={{
          flex: '0 0 480px',
          background: '#fff',
          padding: '50px 50px',
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          maxHeight: '100vh',
        }}
      >
        {/* Logo */}
        <div style={{ marginBottom: 20 }}>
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
          <Title level={3} style={{ marginBottom: 8, fontSize: 28, fontWeight: 600, color: '#595959' }}>
            Create your account
          </Title>
          <Text style={{ display: 'block', marginBottom: 24, color: '#666', fontSize: 14 }}>
            Get started with Mock API today.
          </Text>

          {/* FirstName */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              First Name
            </label>
            <Input
              value={formData.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              placeholder="Enter your first name"
              status={errors.name ? 'error' : ''}
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
            {errors.firstName && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.firstName}</Text>}
          </div>

          {/* LastName */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              Last Name
            </label>
            <Input
              value={formData.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              placeholder="Enter your last name"
              status={errors.name ? 'error' : ''}
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
            {errors.lastName && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.lastName}</Text>}
          </div>

          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              Email
            </label>
            <Input
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="Enter your email"
              status={errors.email ? 'error' : ''}
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
            {errors.email && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.email}</Text>}
          </div>

          {/* Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#595959', marginBottom: 6 }}>
              Password
            </label>
            <Input
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => handleChange('password', e.target.value)}
              placeholder="Create a password (min 8 characters)"
              status={errors.password ? 'error' : ''}
              suffix={
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: 'pointer', color: '#999' }}
                >
                  {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                </span>
              }
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
            {errors.password && <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.password}</Text>}
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#595959', marginBottom: 6 }}>
              Confirm Password
            </label>
            <Input
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={(e) => handleChange('confirmPassword', e.target.value)}
              placeholder="Confirm your password"
              status={errors.confirmPassword ? 'error' : ''}
              suffix={
                <span
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ cursor: 'pointer', color: '#999' }}
                >
                  {showConfirmPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                </span>
              }
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
            {errors.confirmPassword && (
              <Text style={{ color: '#ff4d4f', fontSize: 12 }}>{errors.confirmPassword}</Text>
            )}
          </div>

          {/* Submit */}
          <Button
            type="primary"
            block
            loading={loading}
            onClick={handleSubmit}
            disabled={!isFormValid()}
            style={{
              height: 32,
              fontSize: 13,
              background: isFormValid() ? '#3574f0' : '#e8e8e8',
              border: 'none',
              color: isFormValid() ? 'white' : '#999',
              borderRadius: 0,
              cursor: isFormValid() ? 'pointer' : 'not-allowed',
              marginBottom: 20,
            }}
          >
            Create Account
          </Button>

          <div style={{ textAlign: 'center' }}>
            <Text style={{ color: '#666', fontSize: 13 }}>Already have an account? </Text>
            <a
              onClick={() => navigate('/login')}
              style={{
                color: '#3574f0',
                fontSize: 13,
                textDecoration: 'none',
                cursor: 'pointer',
              }}
            >
              Sign in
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
            Your Personal API Workspace
          </Title>
          <Text
            style={{
              fontSize: 18,
              color: 'rgba(255,255,255,0.95)',
              display: 'block',
              lineHeight: 1.6,
            }}
          >
            Start building better APIs with Mock API. Manage environments, test endpoints,
            and automate your workflow—all in one place.
          </Text>
        </div>
      </div>
    </div>
  );
}

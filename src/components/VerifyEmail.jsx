import React from 'react';
import { Typography, Button } from 'antd';
const { Title, Text } = Typography;

export default function VerifyEmail({ email, onBackToLogin }) {
  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f9f9f9',
        fontFamily: 'Inter, Arial, sans-serif',
      }}
    >
      <div
        style={{
          background: '#fff',
          padding: '60px 80px',
          textAlign: 'center',
          borderRadius: 8,
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          maxWidth: 500,
        }}
      >
        <Title level={2} style={{ marginBottom: 16 }}>
          Please Verify Your Email
        </Title>
        <Text style={{ display: 'block', color: '#595959', fontSize: 15, marginBottom: 24 }}>
          We’ve sent a verification link to <b>{email}</b>.
          <br />
          Please check your inbox and click the link to activate your account.
        </Text>

        <Button
          type="primary"
          onClick={onBackToLogin}
          style={{
            background: '#3574f0',
            border: 'none',
            fontWeight: 500,
            height: 38,
            borderRadius: 0
          }}
            onMouseDown={(e) => e.currentTarget.style.outline = 'none'}
            onFocus={(e) => e.currentTarget.style.outline = 'none'}
        >
          Back to Login
        </Button>
      </div>
    </div>
  );
}

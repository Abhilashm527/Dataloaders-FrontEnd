import React, { useState } from 'react';
import { Button, Modal, Input, message } from 'antd';
import { 
  KeyOutlined,
  SafetyOutlined,
  LockOutlined,
  EyeInvisibleOutlined,
  EyeOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

export default function SecuritySettings() {
  const { changePassword } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: ''
  });
  
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    setErrors({ ...errors, [field]: '' });
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Please enter your current password';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'Please enter new password';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChangePassword = async () => {
    if (!validate()) return;

    try {
      setLoading(true);
      
      // Your changePassword just returns the updatedPassword object on success
      // and throws an error on failure
      await changePassword(formData);
      
      // If we get here, it was successful (no error thrown)
      // The success message is already shown by AuthContext
      handleClose(); // Auto-close on success
      
    } catch (error) {
      // Error message is already shown by AuthContext
      console.error('Error updating password:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setFormData({
      currentPassword: '',
      newPassword: ''
    });
    setErrors({});
    setShowCurrentPassword(false);
    setShowNewPassword(false);
  };

  const isFormValid = () => {
    return formData.currentPassword && formData.newPassword;
  };

  return (
    <div>
      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 24, color: '#262626' }}>
        Security
      </h2>

      {/* Change Password */}
      <div style={{
        marginBottom: 12,
        padding: 14,
        background: '#fff',
        border: '1px solid #f0f0f0',
        borderRadius: 6,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <KeyOutlined style={{ fontSize: 18, color: '#1677ff' }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#262626' }}>
              Change Password
            </div>
            <div style={{ fontSize: 11, color: '#8c8c8c' }}>
              Update your password regularly to keep your account secure
            </div>
          </div>
        </div>
        <Button 
          size="small"
          onClick={() => setIsModalOpen(true)}
          style={{
            height: 32,
            fontSize: 13,
            borderRadius: 0
          }}
        >
          Change
        </Button>
      </div>

      {/* Two-Factor Authentication */}
      <div style={{
        marginBottom: 12,
        padding: 14,
        background: '#fff',
        border: '1px solid #f0f0f0',
        borderRadius: 6,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <SafetyOutlined style={{ fontSize: 18, color: '#52c41a' }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#262626' }}>
              Two-Factor Authentication
            </div>
            <div style={{ fontSize: 11, color: '#8c8c8c' }}>
              Add an extra layer of security to your account
            </div>
          </div>
        </div>
        <Button 
          type="primary" 
          size="small"
          style={{
            height: 32,
            fontSize: 13,
            background: '#3574f0',
            borderRadius: 0
          }}
        >
          Enable
        </Button>
      </div>

      {/* Active Sessions */}
      <div style={{
        padding: 14,
        background: '#fff',
        border: '1px solid #f0f0f0',
        borderRadius: 6,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <LockOutlined style={{ fontSize: 18, color: '#ff4d4f' }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#262626' }}>
              Active Sessions
            </div>
            <div style={{ fontSize: 11, color: '#8c8c8c' }}>
              View and manage your active sessions
            </div>
          </div>
        </div>
        <Button 
          size="small"
          style={{
            height: 32,
            fontSize: 13,
            borderRadius: 0
          }}
        >
          View Sessions
        </Button>
      </div>

      {/* Change Password Modal */}
      <Modal
        title="Change Password"
        open={isModalOpen}
        onCancel={handleClose}
        width={400}
        footer={
          <div style={{ 
            display: 'flex', 
            justifyContent: 'flex-end', 
            gap: 8
          }}>
            <Button
              onClick={handleClose}
              disabled={loading}
              style={{
                height: 32,
                fontSize: 13,
                background: '#e8e8e8',
                border: 'none',
                color: '#595959',
                borderRadius: 0,
                paddingLeft: 20,
                paddingRight: 20
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              loading={loading}
              onClick={handleChangePassword}
              disabled={!isFormValid()}
              style={{
                height: 32,
                fontSize: 13,
                background: isFormValid() ? '#3574f0' : '#e8e8e8',
                border: 'none',
                color: isFormValid() ? 'white' : '#999',
                borderRadius: 0,
                cursor: isFormValid() ? 'pointer' : 'not-allowed',
                paddingLeft: 20,
                paddingRight: 20
              }}
            >
              Change Password
            </Button>
          </div>
        }
      >
        <div style={{ paddingTop: 16 }}>
          {/* Current Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              Current Password
            </label>
            <Input
              type={showCurrentPassword ? 'text' : 'password'}
              value={formData.currentPassword}
              onChange={(e) => handleChange('currentPassword', e.target.value)}
              placeholder="Enter current password"
              status={errors.currentPassword ? 'error' : ''}
              suffix={
                <span
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={{ cursor: 'pointer', color: '#999' }}
                >
                  {showCurrentPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                </span>
              }
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
            {errors.currentPassword && (
              <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
                {errors.currentPassword}
              </div>
            )}
          </div>

          {/* New Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              New Password
            </label>
            <Input
              type={showNewPassword ? 'text' : 'password'}
              value={formData.newPassword}
              onChange={(e) => handleChange('newPassword', e.target.value)}
              placeholder="Enter new password (min 8 characters)"
              status={errors.newPassword ? 'error' : ''}
              suffix={
                <span
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  style={{ cursor: 'pointer', color: '#999' }}
                >
                  {showNewPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                </span>
              }
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
            {errors.newPassword && (
              <div style={{ color: '#ff4d4f', fontSize: 12, marginTop: 4 }}>
                {errors.newPassword}
              </div>
            )}
          </div>

          {/* Info Box */}
          <div style={{
            padding: 12,
            background: '#f0f5ff',
            border: '1px solid #adc6ff',
            borderRadius: 4,
            marginTop: 24
          }}>
            <div style={{ fontSize: 12, color: '#595959', marginBottom: 4, fontWeight: 500 }}>
              Password Requirements:
            </div>
            <ul style={{ 
              margin: 0, 
              paddingLeft: 20, 
              fontSize: 11, 
              color: '#8c8c8c',
              lineHeight: 1.8
            }}>
              <li>At least 8 characters long</li>
              <li>Mix of letters and numbers recommended</li>
              <li>Avoid using common passwords</li>
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
}
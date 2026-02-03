// src/pages/ProfileInformation.jsx
import React, { useState, useEffect } from 'react';
import { Button, Input, Avatar, message, Space } from 'antd';
import {
  UserOutlined,
  CameraOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

export default function ProfileInformation() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
  });
  const [loading, setLoading] = useState(false);

  // Initialize form values when user data loads
  useEffect(() => {
    if (user) {
      setFormValues({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phoneNumber || '',
      });
    }
  }, [user]);

  // Update input value when user types
  const handleChange = (field, value) => {
    setFormValues(prev => ({ ...prev, [field]: value }));
    if (!isEditing) setIsEditing(true);
  };

  // Save all changes
  const handleSave = async () => {
    try {
      setLoading(true);
      await updateUser(formValues);
  //    message.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      message.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // Cancel changes and revert to original values
  const handleCancel = () => {
    setFormValues({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phoneNumber: user?.phoneNumber || '',
    });
    setIsEditing(false);
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 24, color: '#262626' }}>
        Profile
      </h2>

      {/* Avatar Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <div style={{ position: 'relative' }}>
          <Avatar
            size={64}
            icon={<UserOutlined />}
            style={{
              backgroundColor: '#d9d9d9',
              fontSize: 24,
              color: '#595959'
            }}
          >
            {user?.firstName?.charAt(0)?.toUpperCase() || 'U'}
          </Avatar>
          <div
            style={{
              position: 'absolute',
              bottom: -2,
              right: -2,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: '#fff',
              border: '1px solid #d9d9d9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <CameraOutlined style={{ fontSize: 10, color: '#595959' }} />
          </div>
        </div>
        <div>
          <Button
            type="link"
            size="small"
            style={{ padding: 0, height: 'auto', fontSize: 13, color: '#1677ff' }}
          >
            Upload Photo
          </Button>
          <div style={{ fontSize: 11, color: '#8c8c8c', marginTop: 2 }}>
            Photos help your teammates recognize you
          </div>
        </div>
      </div>

      {/* Form */}
      <div>
        {/* First and Last Name */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              * First Name
            </label>
            <Input
              value={formValues.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              placeholder="Enter first name"
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              * Last Name
            </label>
            <Input
              value={formValues.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              placeholder="Enter last name"
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
          </div>
        </div>

        {/* Email and Phone */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <div>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              Email
            </label>
            <Input
              value={user?.email || ''}
              disabled
              style={{ 
                borderRadius: 0, 
                fontSize: 13, 
                height: 30,
                color: '#8c8c8c',
                background: '#fafafa'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', color: '#595959', fontSize: 13, marginBottom: 6 }}>
              Phone
            </label>
            <Input
              value={formValues.phoneNumber}
              onChange={(e) => handleChange('phoneNumber', e.target.value)}
              placeholder="Enter phone number"
              style={{ borderRadius: 0, fontSize: 13, height: 30 }}
            />
          </div>
        </div>

        {/* Save/Cancel Buttons - Always visible */}
        <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
          <Space size={8} style={{display:"flex",justifyContent:"end"}}>
            <Button
              onClick={handleCancel}
              disabled={!isEditing || loading}
              style={{
                height: 32,
                fontSize: 13,
                background: !isEditing ? '#e8e8e8' : '#fff',
                border: !isEditing ? 'none' : '1px solid #ff4d4f',
                color: !isEditing ? '#999' : '#ff4d4f',
                borderRadius: 0,
                cursor: !isEditing ? 'not-allowed' : 'pointer',
                paddingLeft: 20,
                paddingRight: 20
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              loading={loading}
              onClick={handleSave}
              disabled={!isEditing}
              style={{
                height: 32,
                fontSize: 13,
                background: isEditing ? '#3574f0' : '#e8e8e8',
                border: 'none',
                color: isEditing ? 'white' : '#999',
                borderRadius: 0,
                cursor: isEditing ? 'pointer' : 'not-allowed',
                paddingLeft: 20,
                paddingRight: 20
              }}
            >
              Save
            </Button>
          </Space>
        </div>
      </div>
    </div>
  );
}
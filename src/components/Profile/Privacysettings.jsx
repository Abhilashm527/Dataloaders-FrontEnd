import React from 'react';
import { Card, Button } from 'antd';

export default function PrivacySettings() {
  return (
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8, color: '#262626' }}>
        Privacy
      </h2>
      <p style={{ fontSize: 14, color: '#8c8c8c', marginBottom: 24 }}>
        Data and privacy settings
      </p>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
              Download Your Data
            </div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>
              Get a copy of all your data
            </div>
          </div>
          <Button>Download</Button>
        </div>
      </Card>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
              Account Visibility
            </div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>
              Control who can see your profile
            </div>
          </div>
          <Button>Manage</Button>
        </div>
      </Card>

      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: '#ff4d4f' }}>
              Delete Account
            </div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>
              Permanently delete your account and all data
            </div>
          </div>
          <Button danger>Delete Account</Button>
        </div>
      </Card>
    </div>
  );
}
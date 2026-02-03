import React from 'react';
import { Card, Button, Divider } from 'antd';

export default function NotificationSettings() {
  return (
    <div>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8, color: '#262626' }}>
        Notifications
      </h2>
      <p style={{ fontSize: 14, color: '#8c8c8c', marginBottom: 24 }}>
        Email and push preferences
      </p>

      <Card title="Email Notifications" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
                Workspace Invitations
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                Get notified when you're invited to a workspace
              </div>
            </div>
            <Button size="small" type="primary">Enabled</Button>
          </div>
          <Divider style={{ margin: 0 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
                Environment Changes
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                Get notified about environment updates
              </div>
            </div>
            <Button size="small" type="primary">Enabled</Button>
          </div>
          <Divider style={{ margin: 0 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
                Weekly Digest
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                Receive a weekly summary of your activity
              </div>
            </div>
            <Button size="small">Disabled</Button>
          </div>
        </div>
      </Card>

      <Card title="Push Notifications">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
                Browser Notifications
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                Receive push notifications in your browser
              </div>
            </div>
            <Button size="small" danger>Disabled</Button>
          </div>
          <Divider style={{ margin: 0 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
                Desktop Notifications
              </div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                Show desktop notifications for important updates
              </div>
            </div>
            <Button size="small" danger>Disabled</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
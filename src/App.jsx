// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider } from './components/context/AuthContext';
import { SpaceProvider } from './components/context/SpaceContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './components/Login';
import Signup from './components/Signup';
import MockNexusWelcome from './components/MockNexusWelcome';
import MockApiPage from './components/MockApiPage';
import EnvironmentSettings from './components/EnvironmentSettings';
import WorkspaceSettings from './components/Workspace/WorkspaceSettings';
import Profile from './components/Profile/Profile';
import PipelinesPage from './components/Application/PipelinesPage';
import ApplicationListPage from './components/Application/ApplicationListPage';
import ApplicationDetailPage from './components/Application/ApplicationDetailPage';
import HomePage from './components/HomePage';
import DataTablePage from './components/DataTable/DataTablePage';

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#3574f0',
          borderRadius: 1,              // Global border radius for all components
          borderRadiusLG: 1,            // Large border radius
          borderRadiusSM: 1,            // Small border radius
          borderRadiusXS: 1,            // Extra small border radius
        },
      }}
    >
      <AuthProvider>
        <SpaceProvider>
          <Router>
            <Routes>
              {/* Login Route */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Protected Routes */}
              <Route
                path="/mock-nexus"
                element={
                  <ProtectedRoute>
                    <MockNexusWelcome />
                  </ProtectedRoute>
                }
              />

              {/* Mock API Route */}
              <Route
                path="/mockapi"
                element={
                  <ProtectedRoute>
                    <MockApiPage />
                  </ProtectedRoute>
                }
              />

              {/* Environment Route */}
              <Route
                path="/environment"
                element={
                  <ProtectedRoute>
                    <EnvironmentSettings />
                  </ProtectedRoute>
                }
              />

              {/* Pipelines Route - NEW */}
              <Route
                path="/pipelines"
                element={
                  <ProtectedRoute>
                    <PipelinesPage />
                  </ProtectedRoute>
                }
              />

              {/* Workspace Route */}
              <Route
                path="/workspaces"
                element={
                  <ProtectedRoute>
                    <WorkspaceSettings />
                  </ProtectedRoute>
                }
              />

              {/* Profile Route */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* Applications Routes */}
              <Route
                path="/applications"
                element={
                  <ProtectedRoute>
                    <ApplicationListPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/applications/:applicationId"
                element={
                  <ProtectedRoute>
                    <ApplicationDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Data Tables Route */}
              <Route
                path="/data-tables"
                element={
                  <ProtectedRoute>
                    <DataTablePage />
                  </ProtectedRoute>
                }
              />

              {/* Apps Route - placeholder */}
              <Route
                path="/apps"
                element={
                  <ProtectedRoute>
                    <div>Apps Page - Coming Soon</div>
                  </ProtectedRoute>
                }
              />

              {/* Settings Route - placeholder */}
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <div>Settings Page - Coming Soon</div>
                  </ProtectedRoute>
                }
              />

              {/* Home Route */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <HomePage />
                  </ProtectedRoute>
                }
              />

              {/* Catch all - redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </SpaceProvider>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { TestCreationProvider } from './context/TestCreationContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateTest from './pages/CreateTest';
import AddQuestions from './pages/AddQuestions';
import PreviewPublish from './pages/PreviewPublish';
import TestTracking from './pages/TestTracking';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <TestCreationProvider>
          <Routes>
            {/* Public Route */}
            <Route path="/login" element={<Login />} />

            {/* Private Routes wrapped in Layout */}
            <Route
              path="/dashboard"
              element={
                <Layout>
                  <Dashboard />
                </Layout>
              }
            />
            <Route
              path="/create-test"
              element={
                <Layout>
                  <CreateTest />
                </Layout>
              }
            />
            <Route
              path="/add-questions/:testId"
              element={
                <Layout>
                  <AddQuestions />
                </Layout>
              }
            />
            <Route
              path="/preview-publish/:testId"
              element={
                <Layout>
                  <PreviewPublish />
                </Layout>
              }
            />
            <Route
              path="/test-tracking"
              element={
                <Layout>
                  <TestTracking />
                </Layout>
              }
            />

            {/* Fallback routes */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </TestCreationProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;

import React from 'react';
import { Router, Route, Redirect, Switch } from 'wouter';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';
import { Login } from '../pages/auth/Login';
import { Callback } from '../pages/auth/Callback';
import { Dashboard } from '../pages/dashboard/Dashboard';
import { Projects } from '../pages/projects/Projects';
import { Events } from '../pages/events/Events';
import { Attendance } from '../pages/attendance/Attendance';
import { Surveys } from '../pages/surveys/Surveys';
import { Reports } from '../pages/reports/Reports';

export const AppRouter: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Switch>
          <Route path="/">{() => <Redirect to="/login" />}</Route>
          <Route path="/login">{() => <Login />}</Route>
          <Route path="/auth/callback">{() => <Callback />}</Route>
          <Route path="/dashboard">
            {() => (
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            )}
          </Route>
          <Route path="/projects">
            {() => (
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            )}
          </Route>
          <Route path="/events">
            {() => (
              <ProtectedRoute>
                <Events />
              </ProtectedRoute>
            )}
          </Route>
          <Route path="/attendance">
            {() => (
              <ProtectedRoute>
                <Attendance />
              </ProtectedRoute>
            )}
          </Route>
          <Route path="/surveys">
            {() => (
              <ProtectedRoute>
                <Surveys />
              </ProtectedRoute>
            )}
          </Route>
          <Route path="/reports">
            {() => (
              <ProtectedRoute requiredRole="DOCENTE_COORDINADOR">
                <Reports />
              </ProtectedRoute>
            )}
          </Route>
          <Route>{() => <Redirect to="/login" />}</Route>
        </Switch>
      </AuthProvider>
    </Router>
  );
};

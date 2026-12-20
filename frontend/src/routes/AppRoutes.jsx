import React from 'react';
import { Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { ProtectedRoute } from '../components/layout/ProtectedRoute';
import { TrainerLayout } from '../components/layout/TrainerLayout';
import { ClientLayout } from '../components/layout/ClientLayout';
import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { PortalAuthSelector } from '../pages/auth/PortalAuthSelector';
import { TrainerDashboard } from '../pages/trainer/TrainerDashboard';
import { ClientManagement } from '../pages/trainer/ClientManagement';
import { ClientDetailPage } from '../pages/trainer/ClientDetailPage';
import { TrainerProfilePage } from '../pages/trainer/TrainerProfilePage';
import { DietMacroManagerPage } from '../pages/trainer/DietMacroManagerPage';
import { ClientDashboard } from '../pages/client/ClientDashboard';
import { ClientProgressPage } from '../pages/client/ClientProgressPage';
import { ClientProfilePage } from '../pages/client/ClientProfilePage';
import { NutritionPage } from '../pages/client/NutritionPage';
import { FindTrainersPage } from '../pages/client/FindTrainersPage';
import { CalculatorsPage } from '../pages/client/CalculatorsPage';

function LoginGateway() {
  const [searchParams] = useSearchParams();
  const roleParam = (searchParams.get('role') || '').toUpperCase();
  if (roleParam === 'TRAINER') return <Navigate to="/trainer/login" replace />;
  if (roleParam === 'CLIENT') return <Navigate to="/client/login" replace />;
  return <PortalAuthSelector mode="login" />;
}

function RegisterGateway() {
  const [searchParams] = useSearchParams();
  const invite = searchParams.get('invite') || '';
  const roleParam = (searchParams.get('role') || '').toUpperCase();
  if (invite) {
    return <Navigate to={`/client/register?invite=${encodeURIComponent(invite)}`} replace />;
  }
  if (roleParam === 'TRAINER') return <Navigate to="/trainer/register" replace />;
  if (roleParam === 'CLIENT') return <Navigate to="/client/register" replace />;
  return <PortalAuthSelector mode="register" />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Marketing Website */}
      <Route path="/" element={<LandingPage />} />

      {/* Separated Trainer Auth Routes */}
      <Route path="/trainer/login" element={<LoginPage portal="TRAINER" />} />
      <Route path="/trainer/register" element={<RegisterPage portal="TRAINER" />} />

      {/* Separated Client Auth Routes */}
      <Route path="/client/login" element={<LoginPage portal="CLIENT" />} />
      <Route path="/client/register" element={<RegisterPage portal="CLIENT" />} />

      {/* Legacy/Generic Auth Gateways -> Portal Selector */}
      <Route path="/login" element={<LoginGateway />} />
      <Route path="/register" element={<RegisterGateway />} />

      {/* Trainer Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['TRAINER']} redirectTo="/trainer/login" />}>
        <Route element={<TrainerLayout />}>
          <Route path="/trainer/dashboard" element={<TrainerDashboard />} />
          <Route path="/trainer/clients" element={<ClientManagement />} />
          <Route path="/trainer/clients/:id" element={<ClientDetailPage />} />
          <Route path="/trainer/diet-manager" element={<DietMacroManagerPage />} />
          <Route path="/trainer/profile" element={<TrainerProfilePage />} />
        </Route>
      </Route>

      {/* Client Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['CLIENT']} redirectTo="/client/login" />}>
        <Route element={<ClientLayout />}>
          <Route path="/client/dashboard" element={<ClientDashboard />} />
          <Route path="/client/trainers" element={<FindTrainersPage />} />
          <Route path="/client/progress" element={<ClientProgressPage />} />
          <Route path="/client/diet" element={<NutritionPage />} />
          <Route path="/client/calculators" element={<CalculatorsPage />} />
          <Route path="/client/profile" element={<ClientProfilePage />} />
        </Route>
      </Route>

      {/* Fallback Catch-All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AuthShell from "./layouts/AuthShell";
import AppLayout from "./layouts/AppLayout";
import DiarioPage from "./pages/Diario";
import EnfermeiroPage from "./pages/Enfermeiro";
import HabitosPage from "./pages/Habitos";
import InicioPage from "./pages/Inicio";
import MomentoPazPage from "./pages/MomentoPaz";
import PerfilPage from "./pages/Perfil";
import Inicio from "./routes/Inicio";
import LayoutInstalar from "./routes/LayoutInstalar";
import ProtectedRoute from "./routes/ProtectedRoute";
import RedirecionarPendencias from "./routes/RedirecionarPendencias";
import RequerAdmin from "./routes/RequerAdmin";

// Telas pouco usadas (e o painel do enfermeiro) só são baixadas quando abertas.
// O service worker guarda todos os arquivos do build, então funcionam offline.
const Instalar = lazy(() => import("./pages/Instalar"));
const Planos = lazy(() => import("./pages/Planos"));
const SerPremium = lazy(() => import("./pages/SerPremium"));
const Auditoria = lazy(() => import("./pages/admin/Auditoria"));
const AuditoriaDetalhe = lazy(() => import("./pages/admin/AuditoriaDetalhe"));
const Pendencias = lazy(() => import("./pages/admin/Pendencias"));
const UsuarioDetalhe = lazy(() => import("./pages/admin/UsuarioDetalhe"));
const Usuarios = lazy(() => import("./pages/admin/Usuarios"));
const VisaoGeral = lazy(() => import("./pages/admin/VisaoGeral"));

export default function App() {
  return (
    <Routes>
      <Route element={<AuthShell />}>
        <Route path="/login" />
        <Route path="/cadastro" />
      </Route>

      {/* pública: instalar o app (PWA) com ou sem login */}
      <Route path="/instalar" element={<LayoutInstalar />}>
        <Route index element={<Instalar />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/inicio" element={<InicioPage />} />
          <Route path="/diario" element={<DiarioPage />} />
          <Route path="/habitos" element={<HabitosPage />} />
          <Route path="/meditacao" element={<MomentoPazPage />} />
          {/* cada seção confere o plano; o back também recusa com 403 */}
          <Route path="/enfermeiro" element={<EnfermeiroPage />} />
          <Route path="/perfil" element={<PerfilPage />} />
          <Route path="/planos" element={<Planos />} />
          <Route path="/planos/premium" element={<SerPremium />} />

          {/* endereços antigos */}
          <Route path="/dicas" element={<Navigate to="/meditacao?secao=autocuidado" replace />} />
          <Route path="/duvidas" element={<Navigate to="/enfermeiro?secao=duvidas" replace />} />
          <Route path="/medicamentos" element={<Navigate to="/enfermeiro?secao=medicamentos" replace />} />

          {/* Painel do enfermeiro (o back exige ADMIN em /admin/**) */}
          <Route element={<RequerAdmin />}>
            <Route path="/admin" element={<VisaoGeral />} />
            <Route path="/admin/pendencias" element={<Pendencias />} />
            <Route path="/admin/auditoria" element={<Auditoria />} />
            <Route path="/admin/auditoria/:id" element={<AuditoriaDetalhe />} />
            <Route path="/admin/usuarios" element={<Usuarios />} />
            <Route path="/admin/usuarios/:id" element={<UsuarioDetalhe />} />
            <Route path="/admin/duvidas" element={<RedirecionarPendencias tipo="duvidas" />} />
            <Route path="/admin/solicitacoes" element={<RedirecionarPendencias tipo="solicitacoes" />} />
            <Route path="/admin/resumo" element={<Navigate to="/admin" replace />} />
            <Route path="/admin/notificacoes" element={<Navigate to="/admin/pendencias" replace />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

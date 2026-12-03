import { Navigate, Route, Routes } from "react-router-dom";
import AuthShell from "./layouts/AuthShell";
import AppLayout from "./layouts/AppLayout";
import DiarioPage from "./pages/Diario";
import EnfermeiroPage from "./pages/Enfermeiro";
import HabitosPage from "./pages/Habitos";
import InicioPage from "./pages/Inicio";
import Instalar from "./pages/Instalar";
import MomentoPazPage from "./pages/MomentoPaz";
import PerfilPage from "./pages/Perfil";
import Planos from "./pages/Planos";
import SerPremium from "./pages/SerPremium";
import Pendencias from "./pages/admin/Pendencias";
import UsuarioDetalhe from "./pages/admin/UsuarioDetalhe";
import Usuarios from "./pages/admin/Usuarios";
import VisaoGeral from "./pages/admin/VisaoGeral";
import Inicio from "./routes/Inicio";
import LayoutInstalar from "./routes/LayoutInstalar";
import ProtectedRoute from "./routes/ProtectedRoute";
import RedirecionarPendencias from "./routes/RedirecionarPendencias";
import RequerAdmin from "./routes/RequerAdmin";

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

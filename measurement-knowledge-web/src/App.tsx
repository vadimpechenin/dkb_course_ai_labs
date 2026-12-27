import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import DevicesPage from "./pages/DevicesPage";
import ExpertSelectionPage from "./pages/ExpertSelectionPage";
import KnowledgeBasePage from "./pages/KnowledgeBasePage";
import NotFoundPage from "./pages/NotFoundPage";
import PartsPage from "./pages/PartsPage";
import { ROUTES } from "./utils/constants";

function LayoutRoute() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LayoutRoute />}>
          <Route path={ROUTES.dashboard} element={<DashboardPage />} />
          <Route path={ROUTES.expert} element={<ExpertSelectionPage />} />
          <Route path={ROUTES.parts} element={<PartsPage />} />
          <Route path={ROUTES.devices} element={<DevicesPage />} />
          <Route path={ROUTES.knowledge} element={<KnowledgeBasePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

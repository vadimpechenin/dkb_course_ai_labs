import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";

import RequireAuth from "./components/auth/RequireAuth";
import AppLayout from "./components/layout/AppLayout";
import AttemptResultPage from "./pages/AttemptResultPage";
import AttemptRunPage from "./pages/AttemptRunPage";
import AttemptsPage from "./pages/AttemptsPage";
import DashboardPage from "./pages/DashboardPage";
import DevicesPage from "./pages/DevicesPage";
import ExpertSelectionPage from "./pages/ExpertSelectionPage";
import KnowledgeBasePage from "./pages/KnowledgeBasePage";
import LabTaskCardPage from "./pages/LabTaskCardPage";
import LabTasksPage from "./pages/LabTasksPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import PartsPage from "./pages/PartsPage";
import StudentsPage from "./pages/StudentsPage";
import UsersPage from "./pages/UsersPage";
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
        <Route path={ROUTES.login} element={<LoginPage />} />
        <Route element={<LayoutRoute />}>
          <Route path={ROUTES.dashboard} element={<DashboardPage />} />
          <Route path={ROUTES.expert} element={<ExpertSelectionPage />} />
          <Route path={ROUTES.parts} element={<PartsPage />} />
          <Route path={ROUTES.devices} element={<DevicesPage />} />
          <Route path={ROUTES.knowledge} element={<KnowledgeBasePage />} />

          <Route element={<RequireAuth />}>
            <Route path={ROUTES.labTasks} element={<LabTasksPage />} />
            <Route path={`${ROUTES.labTasks}/:taskId`} element={<LabTaskCardPage />} />
            <Route path={ROUTES.labAttempts} element={<AttemptsPage />} />
            <Route
              path={`${ROUTES.labAttempts}/:attemptId`}
              element={<AttemptResultPage />}
            />
          </Route>

          <Route element={<RequireAuth roles={["STUDENT"]} />}>
            <Route
              path={`${ROUTES.labAttempts}/:attemptId/run`}
              element={<AttemptRunPage />}
            />
          </Route>

          <Route element={<RequireAuth roles={["TEACHER", "ADMIN"]} />}>
            <Route path={ROUTES.labStudents} element={<StudentsPage />} />
          </Route>

          <Route element={<RequireAuth roles={["ADMIN"]} />}>
            <Route path={ROUTES.labUsers} element={<UsersPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminRoute } from './components/AdminRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { GuidancePage } from './pages/GuidancePage';
import { HomePage } from './pages/HomePage';
import { SectionPage } from './pages/SectionPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <Layout>
                <HomePage />
              </Layout>
            }
          />
          <Route
            path="/goc-tu-van"
            element={
              <Layout>
                <GuidancePage />
              </Layout>
            }
          />
          <Route
            path="/video-cam-hung"
            element={
              <Layout>
                <SectionPage sectionKey="video_cam_hung" />
              </Layout>
            }
          />
          <Route
            path="/san-pham"
            element={
              <Layout>
                <SectionPage sectionKey="san_pham" />
              </Layout>
            }
          />
          <Route
            path="/tuyen-sinh"
            element={
              <Layout>
                <SectionPage sectionKey="tuyen_sinh" />
              </Layout>
            }
          />
          <Route
            path="/video-tu-hoc"
            element={
              <Layout>
                <SectionPage sectionKey="video_tu_hoc" />
              </Layout>
            }
          />
          <Route
            path="/sach"
            element={
              <Layout>
                <SectionPage sectionKey="sach" />
              </Layout>
            }
          />
          <Route
            path="/hoat-dong"
            element={
              <Layout>
                <SectionPage sectionKey="hoat_dong" />
              </Layout>
            }
          />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import CreateReelPage from './pages/CreateReelPage';
import StoryEditorPage from './pages/StoryEditorPage';
import ReelPreviewPage from './pages/ReelPreviewPage';
import MyStoriesPage from './pages/MyStoriesPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/create" element={<CreateReelPage />} />
          <Route path="/editor/:id" element={<StoryEditorPage />} />
          <Route path="/preview/:id" element={<ReelPreviewPage />} />
          <Route path="/stories" element={<MyStoriesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

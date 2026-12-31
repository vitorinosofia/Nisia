import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RequireAuth } from './components/RequireAuth';
import { Home } from './pages/Home';
import { Auth } from './pages/Auth';
import { Analise } from './pages/Analysis';
import { Result } from './pages/Result';
import { ResumeAdapt } from './pages/ResumeAdapt';
import { ResumeAdaptResult } from './pages/ResumeAdaptResult';
import { Jobs } from './pages/Jobs';
import { JobDetail } from './pages/JobDetail';
import { MyApplications } from './pages/MyApplications';
import { Advisor } from './pages/Advisor';
import { Tracks } from './pages/Tracks';
import { PracticeLabPage } from './pages/PracticeLabPage';
import { TrilhaDetalhe } from './pages/TrackDetail';
import { CompanyJobApplications } from './pages/companies/CompanyJobApplications';
import { Cursos } from './pages/Courses';
import { ResumeBuilder } from './pages/ResumeBuilder';
import { Perfil } from './pages/Profile';
import {
  CompanyAuth,
  CompanyDashboard,
  CompanyHome,
  CompanyJobs,
  CompanyJobEditor,
  CompanyProfile,
  CompanyTalentProfile,
  CompanyTalentMessage,
  CompanyTalents,
} from './pages/companies';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/curriculo/criar" element={<Navigate to="/curriculo/montar" replace />} />
          <Route path="/" element={<Home />} />
          <Route path="/entrar" element={<Auth />} />
          <Route path="/analise" element={<RequireAuth><Analise /></RequireAuth>} />
          <Route path="/resultado" element={<RequireAuth><Result /></RequireAuth>} />
          <Route path="/curriculo/montar" element={<RequireAuth><ResumeBuilder /></RequireAuth>} />
          <Route path="/curriculo/adaptar" element={<RequireAuth><ResumeAdapt /></RequireAuth>} />
          <Route path="/curriculo/adaptar/resultado" element={<RequireAuth><ResumeAdaptResult /></RequireAuth>} />
          <Route path="/vagas" element={<Jobs />} />
          <Route path="/vagas/detalhes/:id" element={<JobDetail />} />
          <Route path="/minhas-candidaturas" element={<RequireAuth><MyApplications /></RequireAuth>} />
          <Route path="/consultor" element={<Advisor />} />
          <Route path="/trilhas" element={<Tracks />} />
          <Route
            path="/provas-praticas"
            element={
              <RequireAuth>
                <PracticeLabPage />
              </RequireAuth>
            }
          />
          <Route path="/trilhas/provas-praticas" element={<Navigate to="/provas-praticas" replace />} />
          <Route path="/trilhas/:slug" element={<TrilhaDetalhe />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route
            path="/empresas/vagas/:id/candidaturas"
            element={
              <RequireAuth>
                <CompanyJobApplications />
              </RequireAuth>
            }
          />
          <Route path="/cursos/:slug" element={<TrilhaDetalhe />} />
          <Route
            path="/perfil"
            element={
              <RequireAuth>
                <Perfil />
              </RequireAuth>
            }
          />
          <Route path="/empresas" element={<CompanyHome />} />
          <Route path="/empresas/entrar" element={<CompanyAuth />} />
          <Route path="/empresas/cadastro" element={<CompanyAuth />} />
          <Route path="/empresas/dashboard" element={<RequireAuth><CompanyDashboard /></RequireAuth>} />
          <Route path="/empresas/perfil" element={<RequireAuth><CompanyProfile /></RequireAuth>} />
          <Route path="/empresas/talentos" element={<RequireAuth><CompanyTalents /></RequireAuth>} />
          <Route path="/empresas/talentos/:id" element={<RequireAuth><CompanyTalentProfile /></RequireAuth>} />
          <Route path="/empresas/talentos/:id/mensagem" element={<RequireAuth><CompanyTalentMessage /></RequireAuth>} />
          <Route path="/empresas/vagas" element={<RequireAuth><CompanyJobs /></RequireAuth>} />
          <Route path="/empresas/vagas/nova" element={<RequireAuth><CompanyJobEditor /></RequireAuth>} />
          <Route path="/empresas/vagas/:id" element={<RequireAuth><CompanyJobEditor /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
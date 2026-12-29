import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Auth } from './pages/Auth';
import { Analise } from './pages/Analysis';
import { Result } from './pages/Result';
import { ResumeAdapt } from './pages/ResumeAdapt';
import { ResumeAdaptResult } from './pages/ResumeAdaptResult';
import { Jobs } from './pages/Jobs';
import { Consultor } from './pages/Advisor';
import { Tracks } from './pages/Tracks';
import { TrilhaDetalhe } from './pages/TrackDetail';
import { Cursos } from './pages/Courses';
import { ResumeBuilder } from './pages/ResumeBuilder';

import { Perfil } from './pages/Profile';
import {
  CompanyAuth,
  CompanyDashboard,
  CompanyHome,
  CompanyJobEditor,
  CompanyTalentProfile,
  CompanyTalentMessage,
  CompanyTalents,
} from './pages/Companies';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
       
<Route path="/curriculo/criar" element={<ResumeBuilder />} />
          <Route path="/" element={<Home />} />
          <Route path="/entrar" element={<Auth />} />
          <Route path="/analise" element={<Analise />} />
          <Route path="/resultado" element={<Result />} />
          <Route path="/curriculo/montar" element={<Perfil />} />
          <Route path="/curriculo/adaptar" element={<ResumeAdapt />} />
          <Route path="/curriculo/adaptar/resultado" element={<ResumeAdaptResult />} />
          <Route path="/vagas" element={<Jobs />} />
          <Route path="/consultor" element={<Consultor />} />
          <Route path="/trilhas" element={<Tracks />} />
          <Route path="/trilhas/:slug" element={<TrilhaDetalhe />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route path="/cursos/:slug" element={<TrilhaDetalhe />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/empresas" element={<CompanyHome />} />
          <Route path="/empresas/entrar" element={<CompanyAuth />} />
          <Route path="/empresas/cadastro" element={<CompanyAuth />} />
          <Route path="/empresas/dashboard" element={<CompanyDashboard />} />
          <Route path="/empresas/talentos" element={<CompanyTalents />} />
          <Route path="/empresas/talentos/:id" element={<CompanyTalentProfile />} />
          <Route path="/empresas/talentos/:id/mensagem" element={<CompanyTalentMessage />} />
          <Route path="/empresas/vagas/nova" element={<CompanyJobEditor />} />
          <Route path="/empresas/vagas/:id" element={<CompanyJobEditor />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
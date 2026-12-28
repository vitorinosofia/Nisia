import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Auth } from './pages/Auth';
import { Analise } from './pages/Analysis';
import { Resultado } from './pages/Result';
import { Vagas } from './pages/Jobs';
import { Tracks } from './pages/Tracks';
import { TrilhaDetalhe } from './pages/TrackDetail';
import { Cursos } from './pages/Courses';
import { Perfil } from './pages/Profile';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/entrar" element={<Auth />} />
          <Route path="/analise" element={<Analise />} />
          <Route path="/resultado" element={<Resultado />} />
          <Route path="/vagas" element={<Vagas />} />
          <Route path="/trilhas" element={<Tracks />} />
          <Route path="/trilhas/:slug" element={<TrilhaDetalhe />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route path="/cursos/:slug" element={<TrilhaDetalhe />} />
          <Route path="/perfil" element={<Perfil />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
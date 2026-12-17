import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Analise } from './pages/Analise';
import { Resultado } from './pages/Resultado';
import { Vagas } from './pages/Vagas';
import { Trilhas } from './pages/Trilhas';
import { Cursos } from './pages/Cursos';
import { Perfil } from './pages/Perfil';

export function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/analise" element={<Analise />} />
          <Route path="/resultado" element={<Resultado />} />
          <Route path="/vagas" element={<Vagas />} />
          <Route path="/trilhas" element={<Trilhas />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route path="/perfil" element={<Perfil />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
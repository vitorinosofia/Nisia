import { useEffect, useState } from 'react';
import { CheckCircle2, Play, Sparkles, Terminal, XCircle } from 'lucide-react';
import type { DesafioAula, ResultadoTeste } from '../types/tracks';

interface MiniTerminalProps {
  aulaId: string;
  desafio: DesafioAula;
  onAprovado: () => void;
}

export function MiniTerminal({ aulaId, desafio, onAprovado }: MiniTerminalProps) {
  const [codigo, setCodigo] = useState(desafio.codigoInicial);
  const [resultados, setResultados] = useState<ResultadoTeste[] | null>(null);
  const [dicasMostradas, setDicasMostradas] = useState(0);

  useEffect(() => {
    setCodigo(desafio.codigoInicial);
    setResultados(null);
    setDicasMostradas(0);
  }, [aulaId, desafio.codigoInicial]);

  function executar() {
    try {
      const res = desafio.validar(codigo);
      setResultados(res);
      if (res.length > 0 && res.every((r) => r.passou)) onAprovado();
    } catch (err) {
      setResultados([
        { passou: false, descricao: err instanceof Error ? err.message : 'Erro ao executar.' },
      ]);
    }
  }

  return (
    <section className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[18px] overflow-hidden">
      <div className="bg-[#32112D] text-[#FAF6F0] px-4 py-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
          <Terminal className="w-4 h-4 text-[#9CC322]" />
          Mini terminal · {desafio.linguagem}
        </span>
      </div>

      <div className="p-4 bg-[#FAF6F0] border-b border-[#DACECA] text-xs sm:text-sm text-[#251823]">
        {desafio.enunciado}
      </div>

      <textarea
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
        rows={8}
        spellCheck={false}
        className="w-full bg-[#32112D] text-[#FAF6F0] font-mono text-xs p-4 focus:outline-none"
      />

      <div className="p-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DACECA]">
        <button
          type="button"
          disabled={dicasMostradas >= desafio.dicas.length}
          onClick={() => setDicasMostradas((d) => d + 1)}
          className="nisia-btn-secondary disabled:opacity-40"
        >
          <Sparkles className="w-4 h-4 text-[#6B0F62]" />
          <span>Dica IA ({dicasMostradas}/{desafio.dicas.length})</span>
        </button>

        <button type="button" onClick={executar} className="nisia-btn-primary">
          <Play className="w-4 h-4" />
          <span>Executar testes</span>
        </button>
      </div>

      {dicasMostradas > 0 && (
        <div className="px-4 pb-4 space-y-2">
          {desafio.dicas.slice(0, dicasMostradas).map((dica, i) => (
            <div key={i} className="bg-[#F4E7F1] rounded-[12px] p-3 text-xs text-[#251823]">
              <strong>Dica #{i + 1}:</strong> {dica}
            </div>
          ))}
        </div>
      )}

      {resultados && (
        <div className="px-4 pb-4 space-y-2">
          {resultados.map((r, i) => (
            <div
              key={i}
              className={`rounded-[12px] p-3 text-xs flex items-start gap-2 ${
                r.passou ? 'bg-[#EFF5D7] text-[#354707]' : 'bg-[#FCEBD9] text-[#6D310D]'
              }`}
            >
              {r.passou ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />}
              <span>{r.descricao}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
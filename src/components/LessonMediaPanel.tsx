import { useState } from 'react';
import { Headphones, Square, Video, Volume2 } from 'lucide-react';
import type { Aula } from '../types/tracks';

export function LessonMediaPanel({ aula }: { aula: Aula }) {
  const [falando, setFalando] = useState(false);

  function alternarNarracao() {
    if (!('speechSynthesis' in window)) return;
    if (falando) {
      window.speechSynthesis.cancel();
      setFalando(false);
      return;
    }
    const texto = [aula.titulo, aula.resumo, ...aula.secoes.map((s) => `${s.titulo}. ${s.texto}`)].join('. ');
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = 'pt-BR';
    fala.onend = () => setFalando(false);
    fala.onerror = () => setFalando(false);
    setFalando(true);
    window.speechSynthesis.speak(fala);
  }

  return (
    <div className="space-y-4">
      <div className="bg-[#F4E7F1] border border-[#DACECA] rounded-[14px] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#6B0F62]">
          <Headphones className="w-4 h-4" />
          Áudio opcional ({aula.midia?.audioDuracao || 'leitura em voz alta'})
        </span>

        {aula.midia?.audioUrl ? (
          <audio controls preload="none" src={aula.midia.audioUrl} className="w-full" />
        ) : (
          <button
            type="button"
            onClick={alternarNarracao}
            className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-full px-3.5 py-1.5 text-xs font-extrabold text-[#251823] inline-flex items-center gap-1.5"
          >
            {falando ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{falando ? 'Parar' : 'Ouvir aula'}</span>
          </button>
        )}
      </div>

      {aula.midia?.videoEmbedUrl && (
        <div className="bg-[#FFFDFA] border border-[#1F1F1F] rounded-[16px] overflow-hidden">
          <div className="px-4 py-2 bg-[#FAF6F0] border-b border-[#DACECA] flex items-center gap-2 text-xs font-extrabold">
            <Video className="w-4 h-4 text-[#6B0F62]" />
            <span>Vídeo explicativo</span>
          </div>
          <div className="aspect-video bg-[#32112D]">
            <iframe
              src={aula.midia.videoEmbedUrl}
              title={aula.titulo}
              className="w-full h-full"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
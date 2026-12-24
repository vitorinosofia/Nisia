import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useTrackProgress(slug: string) {
  const [concluidas, setConcluidas] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | undefined>();

  useEffect(() => {
    let ativo = true;
    const chaveLocal = `nisia_trilha_${slug}`;

    async function carregar() {
      const local: string[] = JSON.parse(localStorage.getItem(chaveLocal) || '[]');
      if (ativo) setConcluidas(local);

      const { data: auth } = await supabase.auth.getUser();
      const uid = auth.user?.id;
      if (!ativo || !uid) return;
      setUserId(uid);

      const { data } = await supabase
        .from('track_progress')
        .select('completed_steps')
        .eq('user_id', uid)
        .eq('track_slug', slug)
        .maybeSingle();

      if (ativo && Array.isArray(data?.completed_steps)) {
        setConcluidas(data.completed_steps);
        localStorage.setItem(chaveLocal, JSON.stringify(data.completed_steps));
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [slug]);

  async function alternarAula(aulaId: string, forcarConcluir = false) {
    const jaExiste = concluidas.includes(aulaId);
    if (forcarConcluir && jaExiste) return;

    const atualizadas = jaExiste
      ? concluidas.filter((id) => id !== aulaId)
      : [...concluidas, aulaId];

    setConcluidas(atualizadas);
    localStorage.setItem(`nisia_trilha_${slug}`, JSON.stringify(atualizadas));

    if (userId) {
      await supabase.from('track_progress').upsert(
        {
          user_id: userId,
          track_slug: slug,
          completed_steps: atualizadas,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,track_slug' }
      );
    }
  }

  return { concluidas, alternarAula };
}
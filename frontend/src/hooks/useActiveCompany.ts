import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export interface ActiveCompany {
  id: string;
  owner_id: string;
  name: string;
  location: string | null;
  website: string | null;
  tagline: string | null;
}

export function useActiveCompany() {
  const [company, setCompany] = useState<ActiveCompany | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadCompany = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const user = auth.user;
      if (!user) {
        setUserId(null);
        setCompany(null);
        setErrorMsg('Entre na conta empresarial para gerenciar vagas.');
        return null;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from('companies')
        .select('id,owner_id,name,location,website,tagline')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (error) throw error;
      const resolved = (data as ActiveCompany | null) ?? null;
      setCompany(resolved);
      return resolved;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao carregar empresa.';
      setErrorMsg(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const ensureCompany = useCallback(async (): Promise<ActiveCompany> => {
    const { data: auth, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    const user = auth.user;
    if (!user) throw new Error('Entre na conta empresarial antes de publicar.');

    const { data: existing, error: selectError } = await supabase
      .from('companies')
      .select('id,owner_id,name,location,website,tagline')
      .eq('owner_id', user.id)
      .maybeSingle();
    if (selectError) throw selectError;
    if (existing) {
      const resolved = existing as ActiveCompany;
      setCompany(resolved);
      setUserId(user.id);
      return resolved;
    }

    const { data: created, error: insertError } = await supabase
      .from('companies')
      .insert({
        owner_id: user.id,
        name: 'Lumina Tech',
        tagline: 'Conta empresarial Nísia',
      })
      .select('id,owner_id,name,location,website,tagline')
      .single();
    if (insertError) throw insertError;

    const resolved = created as ActiveCompany;
    setCompany(resolved);
    setUserId(user.id);
    return resolved;
  }, []);

  useEffect(() => {
    void loadCompany();
  }, [loadCompany]);

  return { company, userId, loading, errorMsg, reloadCompany: loadCompany, ensureCompany };
}
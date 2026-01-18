'use client';

import { useState, useEffect, useCallback } from 'react';

import { supabase } from 'src/lib/supabase';

// ----------------------------------------------------------------------

export interface CurrentUser {
  id: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  bio: string | null;
  jobTitle: string | null;
  company: string | null;
  location: string | null;
  role?: string;
}

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();

      if (!authUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Buscar perfil do usuario na tabela users
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      // Buscar role do usuario na organizacao
      const { data: membership } = await supabase
        .from('organization_members')
        .select('role')
        .eq('user_id', authUser.id)
        .eq('is_active', true)
        .single();

      const displayName = profile?.display_name
        || `${profile?.first_name || ''} ${profile?.last_name || ''}`.trim()
        || authUser.email?.split('@')[0]
        || 'Usuario';

      setUser({
        id: authUser.id,
        email: authUser.email || '',
        displayName,
        photoURL: profile?.avatar_url || null,
        firstName: profile?.first_name || null,
        lastName: profile?.last_name || null,
        phone: profile?.phone || null,
        bio: profile?.bio || null,
        jobTitle: profile?.job_title || null,
        company: profile?.company || null,
        location: profile?.location || null,
        role: membership?.role || 'member',
      });
    } catch (error) {
      console.error('Erro ao buscar usuario:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();

    // Escutar mudancas de autenticacao
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchUser();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchUser]);

  const refetch = useCallback(() => {
    setLoading(true);
    fetchUser();
  }, [fetchUser]);

  return { user, loading, refetch };
}

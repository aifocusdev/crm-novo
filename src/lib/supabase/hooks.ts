'use client';

import type { User } from '@supabase/supabase-js';
import type { Database } from 'src/types/supabase';

import { useState, useEffect } from 'react';

import { supabase } from './client';

// =====================================================
// SUPABASE HOOKS - AI FOCUS COMPANY CRM
// =====================================================

// Hook para pegar o usuário atual
export function useSupabaseUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Pegar usuário inicial
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Escutar mudanças de autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return { user, loading };
}

// Hook para pegar a organização do usuário
export function useUserOrganization() {
  const { user } = useSupabaseUser();
  const [organization, setOrganization] = useState<
    Database['public']['Tables']['organizations']['Row'] | null
  >(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setOrganization(null);
      setLoading(false);
      return;
    }

    const fetchOrganization = async () => {
      try {
        // Buscar membro da organização
        const { data: memberData } = await supabase
          .from('organization_members')
          .select('organization_id, role')
          .eq('user_id', user.id)
          .eq('is_active', true)
          .single();

        if (memberData) {
          // Buscar dados da organização
          const { data: orgData } = await supabase
            .from('organizations')
            .select('*')
            .eq('id', memberData.organization_id)
            .single();

          setOrganization(orgData);
        }
      } catch (error) {
        console.error('Error fetching organization:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrganization();
  }, [user]);

  return { organization, loading };
}

// Hook genérico para query com realtime
export function useSupabaseQuery<T = any>(
  tableName: keyof Database['public']['Tables'],
  options?: {
    select?: string;
    filter?: Record<string, any>;
    orderBy?: { column: string; ascending?: boolean };
    limit?: number;
    realtime?: boolean;
  }
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let query = supabase.from(tableName).select(options?.select || '*');

        // Aplicar filtros
        if (options?.filter) {
          Object.entries(options.filter).forEach(([key, value]) => {
            query = query.eq(key, value);
          });
        }

        // Aplicar ordenação
        if (options?.orderBy) {
          query = query.order(options.orderBy.column, {
            ascending: options.orderBy.ascending ?? true,
          });
        }

        // Aplicar limite
        if (options?.limit) {
          query = query.limit(options.limit);
        }

        const { data: queryData, error: queryError } = await query;

        if (queryError) throw queryError;

        setData(queryData as T[]);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Configurar realtime se habilitado
    if (options?.realtime) {
      const channel = supabase
        .channel(`realtime-${tableName}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: tableName,
          },
          () => {
            fetchData();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }

    return undefined;
  }, [tableName, options]);

  return { data, loading, error, refetch: () => setLoading(true) };
}

// Hook para mutation (insert, update, delete)
export function useSupabaseMutation<T = any>(tableName: keyof Database['public']['Tables']) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const insert = async (data: Partial<T>) => {
    setLoading(true);
    setError(null);
    try {
      const { data: insertData, error: insertError } = await supabase
        .from(tableName)
        .insert([data] as any)
        .select()
        .single();

      if (insertError) throw insertError;

      return insertData;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const update = async (id: string, data: Partial<T>) => {
    setLoading(true);
    setError(null);
    try {
      const { data: updateData, error: updateError } = await supabase
        .from(tableName)
        .update(data as any)
        .eq('id', id)
        .select()
        .single();

      if (updateError) throw updateError;

      return updateData;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const { error: deleteError } = await supabase.from(tableName).delete().eq('id', id);

      if (deleteError) throw deleteError;

      return true;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { insert, update, remove, loading, error };
}

// Hook para storage (upload de arquivos)
export function useSupabaseStorage(bucket: string) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const upload = async (path: string, file: File) => {
    setUploading(true);
    setError(null);
    try {
      const { data, error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

      if (uploadError) throw uploadError;

      // Gerar URL pública
      const {
        data: { publicUrl },
      } = supabase.storage.from(bucket).getPublicUrl(data.path);

      return { path: data.path, publicUrl };
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const remove = async (path: string) => {
    setUploading(true);
    setError(null);
    try {
      const { error: deleteError } = await supabase.storage.from(bucket).remove([path]);

      if (deleteError) throw deleteError;

      return true;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setUploading(false);
    }
  };

  return { upload, remove, uploading, error };
}

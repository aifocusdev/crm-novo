'use client';

import type { ReactNode } from 'react';

import { useMemo, useState, useEffect, useContext, useCallback, createContext } from 'react';

import { supabase } from 'src/lib/supabase';

// ----------------------------------------------------------------------

export interface Organization {
  id: string;
  name: string;
  slug?: string;
  logo_url?: string;
  settings?: Record<string, any>;
  created_at: string;
}

interface OrganizationContextType {
  organization: Organization | null;
  organizationId: string;
  loading: boolean;
  error: Error | null;
  setOrganization: (org: Organization | null) => void;
  refetch: () => Promise<void>;
}

// ID padrao para desenvolvimento (sera substituido pela organizacao real)
const DEFAULT_ORG_ID = 'temp-org-id';

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

// ----------------------------------------------------------------------

interface OrganizationProviderProps {
  children: ReactNode;
}

export function OrganizationProvider({ children }: OrganizationProviderProps) {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchOrganization = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Verificar se usuario esta autenticado
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Usuario nao autenticado - usar org padrao
        setOrganization({
          id: DEFAULT_ORG_ID,
          name: 'Organizacao Padrao',
          created_at: new Date().toISOString(),
        });
        return;
      }

      // Buscar organizacao do usuario
      const { data: membership, error: memberError } = await supabase
        .from('organization_members')
        .select(`
          organization_id,
          role,
          organizations (
            id,
            name,
            slug,
            logo_url,
            settings,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .single();

      if (memberError || !membership) {
        // Usuario sem organizacao - criar uma padrao ou usar temp
        console.log('Usuario sem organizacao, usando padrao');
        setOrganization({
          id: DEFAULT_ORG_ID,
          name: 'Minha Organizacao',
          created_at: new Date().toISOString(),
        });
        return;
      }

      // Organizacao encontrada
      const org = membership.organizations as unknown as Organization;
      setOrganization(org);
    } catch (err: any) {
      console.error('Erro ao buscar organizacao:', err);
      setError(err);
      // Fallback para org padrao
      setOrganization({
        id: DEFAULT_ORG_ID,
        name: 'Organizacao Padrao',
        created_at: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrganization();

    // Escutar mudancas de autenticacao
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchOrganization();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchOrganization]);

  const value = useMemo<OrganizationContextType>(
    () => ({
      organization,
      organizationId: organization?.id || DEFAULT_ORG_ID,
      loading,
      error,
      setOrganization,
      refetch: fetchOrganization,
    }),
    [organization, loading, error, fetchOrganization]
  );

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
}

// ----------------------------------------------------------------------

export function useOrganization(): OrganizationContextType {
  const context = useContext(OrganizationContext);

  if (context === undefined) {
    // Se nao estiver dentro do provider, retornar valores padrao
    return {
      organization: null,
      organizationId: DEFAULT_ORG_ID,
      loading: false,
      error: null,
      setOrganization: () => {},
      refetch: async () => {},
    };
  }

  return context;
}

// ----------------------------------------------------------------------

// Hook simplificado que so retorna o ID
export function useOrganizationId(): string {
  const { organizationId } = useOrganization();
  return organizationId;
}

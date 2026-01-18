'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// TYPES
// =====================================================

export interface UserProfile {
  id: string;
  email: string;
  display_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  job_title?: string | null;
  company?: string | null;
  location?: string | null;
  website?: string | null;
  social_links?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    instagram?: string;
  } | null;
  timezone?: string | null;
  language?: string | null;
  created_at: string;
  updated_at?: string | null;
  organization_id?: string | null;
}

export interface UserProfileUpdate {
  display_name?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  avatar_url?: string;
  bio?: string;
  job_title?: string;
  company?: string;
  location?: string;
  website?: string;
  social_links?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    instagram?: string;
  };
  timezone?: string;
  language?: string;
}

export interface OrganizationMember {
  id: string;
  user_id: string;
  organization_id: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  is_active: boolean;
  joined_at: string;
}

// =====================================================
// PROFILE SERVICE
// =====================================================

export const profileService = {
  // Obter perfil do usuario atual
  async getCurrentProfile(): Promise<UserProfile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return null;

      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('Erro ao buscar perfil:', error);
        return null;
      }

      return {
        ...data,
        email: user.email || data.email,
      } as UserProfile;
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
      return null;
    }
  },

  // Atualizar perfil do usuario
  async updateProfile(updates: UserProfileUpdate): Promise<UserProfile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error('Usuario nao autenticado');

      console.log('Atualizando perfil do usuario:', user.id, updates);

      const { data, error } = await supabase
        .from('users')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar perfil:', error.message, error.code, error.details);
        throw error;
      }

      console.log('Perfil atualizado com sucesso:', data);

      return {
        ...data,
        email: user.email || data.email,
      } as UserProfile;
    } catch (error: any) {
      console.error('Erro ao atualizar perfil:', error?.message || error);
      throw error;
    }
  },

  // Upload de avatar
  async uploadAvatar(file: File): Promise<string | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error('Usuario nao autenticado');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = fileName;

      console.log('Iniciando upload do avatar:', { fileName, filePath, fileSize: file.size, fileType: file.type });

      // Upload do arquivo
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (uploadError) {
        console.error('Erro ao fazer upload:', uploadError.message, uploadError);
        throw uploadError;
      }

      console.log('Upload concluido:', uploadData);

      // Obter URL publica
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      console.log('URL publica gerada:', publicUrl);

      // Atualizar perfil com nova URL
      const updatedProfile = await this.updateProfile({ avatar_url: publicUrl });
      console.log('Perfil atualizado:', updatedProfile);

      return publicUrl;
    } catch (error: any) {
      console.error('Erro ao fazer upload do avatar:', error?.message || error);
      throw error;
    }
  },

  // Obter organizacao do usuario
  async getUserOrganization(): Promise<any | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return null;

      const { data: member, error: memberError } = await supabase
        .from('organization_members')
        .select(`
          *,
          organizations:organization_id (
            id,
            name,
            slug,
            logo,
            plan,
            created_at
          )
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (memberError) {
        console.error('Erro ao buscar organizacao:', memberError);
        return null;
      }

      return {
        membership: member,
        organization: member?.organizations,
      };
    } catch (error) {
      console.error('Erro ao buscar organizacao:', error);
      return null;
    }
  },

  // Alterar senha
  async changePassword(newPassword: string): Promise<boolean> {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        console.error('Erro ao alterar senha:', error);
        throw error;
      }

      return true;
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      throw error;
    }
  },

  // Obter estatisticas do usuario
  async getUserStats(): Promise<{
    totalTasks: number;
    completedTasks: number;
    totalProposals: number;
    acceptedProposals: number;
    totalContracts: number;
    activeContracts: number;
  }> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        return {
          totalTasks: 0,
          completedTasks: 0,
          totalProposals: 0,
          acceptedProposals: 0,
          totalContracts: 0,
          activeContracts: 0,
        };
      }

      // Buscar estatisticas em paralelo
      const [
        { count: totalTasks },
        { count: completedTasks },
        { count: totalProposals },
        { count: acceptedProposals },
        { count: totalContracts },
        { count: activeContracts },
      ] = await Promise.all([
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('assigned_to', user.id),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('assigned_to', user.id).eq('status', 'done'),
        supabase.from('proposals').select('*', { count: 'exact', head: true }).eq('created_by', user.id),
        supabase.from('proposals').select('*', { count: 'exact', head: true }).eq('created_by', user.id).eq('status', 'accepted'),
        supabase.from('contracts').select('*', { count: 'exact', head: true }).eq('created_by', user.id),
        supabase.from('contracts').select('*', { count: 'exact', head: true }).eq('created_by', user.id).eq('status', 'active'),
      ]);

      return {
        totalTasks: totalTasks || 0,
        completedTasks: completedTasks || 0,
        totalProposals: totalProposals || 0,
        acceptedProposals: acceptedProposals || 0,
        totalContracts: totalContracts || 0,
        activeContracts: activeContracts || 0,
      };
    } catch (error) {
      console.error('Erro ao buscar estatisticas:', error);
      return {
        totalTasks: 0,
        completedTasks: 0,
        totalProposals: 0,
        acceptedProposals: 0,
        totalContracts: 0,
        activeContracts: 0,
      };
    }
  },

  // Obter atividades recentes do usuario
  async getRecentActivities(limit: number = 10): Promise<any[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return [];

      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Erro ao buscar atividades:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Erro ao buscar atividades:', error);
      return [];
    }
  },
};

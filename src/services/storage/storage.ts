'use client';

import { supabase } from 'src/lib/supabase';

// =====================================================
// STORAGE SERVICE
// =====================================================

export type StorageBucket = 'avatars' | 'logos' | 'documents' | 'attachments' | 'contracts' | 'proposals';

interface UploadResult {
  path: string;
  publicUrl: string;
  fullPath: string;
}

export const storageService = {
  // Upload de arquivo
  async upload(
    bucket: StorageBucket,
    file: File,
    path?: string
  ): Promise<UploadResult> {
    // Gerar nome único para o arquivo
    const fileExt = file.name.split('.').pop();
    const fileName = path || `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Erro no upload:', error);
      throw new Error(error.message);
    }

    // Obter URL pública
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return {
      path: data.path,
      publicUrl: urlData.publicUrl,
      fullPath: `${bucket}/${data.path}`,
    };
  },

  // Upload de imagem com redimensionamento (se necessário)
  async uploadImage(
    bucket: StorageBucket,
    file: File,
    options?: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
    }
  ): Promise<UploadResult> {
    // Por enquanto, faz upload direto
    // TODO: Implementar redimensionamento no cliente se necessário
    return this.upload(bucket, file);
  },

  // Upload de avatar
  async uploadAvatar(userId: string, file: File): Promise<string> {
    const result = await this.upload('avatars', file, `${userId}/avatar`);
    return result.publicUrl;
  },

  // Upload de logo de empresa
  async uploadCompanyLogo(companyId: string, file: File): Promise<string> {
    const result = await this.upload('logos', file, `companies/${companyId}/logo`);
    return result.publicUrl;
  },

  // Upload de documento
  async uploadDocument(
    entityType: 'contract' | 'proposal' | 'company' | 'contact',
    entityId: string,
    file: File
  ): Promise<UploadResult> {
    const bucket = entityType === 'contract' ? 'contracts' :
                   entityType === 'proposal' ? 'proposals' : 'documents';
    const path = `${entityType}s/${entityId}/${file.name}`;
    return this.upload(bucket, file, path);
  },

  // Upload de anexo genérico
  async uploadAttachment(file: File, folder?: string): Promise<UploadResult> {
    const path = folder ? `${folder}/${file.name}` : undefined;
    return this.upload('attachments', file, path);
  },

  // Deletar arquivo
  async delete(bucket: StorageBucket, path: string): Promise<boolean> {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);

    if (error) {
      console.error('Erro ao deletar arquivo:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Listar arquivos em uma pasta
  async list(bucket: StorageBucket, folder: string): Promise<{
    name: string;
    id: string;
    created_at: string;
    metadata: any;
  }[]> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(folder, {
        limit: 100,
        offset: 0,
        sortBy: { column: 'created_at', order: 'desc' },
      });

    if (error) {
      console.error('Erro ao listar arquivos:', error);
      return [];
    }

    return data || [];
  },

  // Obter URL pública de um arquivo
  getPublicUrl(bucket: StorageBucket, path: string): string {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return data.publicUrl;
  },

  // Obter URL assinada (para arquivos privados)
  async getSignedUrl(
    bucket: StorageBucket,
    path: string,
    expiresIn: number = 3600
  ): Promise<string> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) {
      console.error('Erro ao gerar URL assinada:', error);
      throw new Error(error.message);
    }

    return data.signedUrl;
  },

  // Download de arquivo
  async download(bucket: StorageBucket, path: string): Promise<Blob> {
    const { data, error } = await supabase.storage
      .from(bucket)
      .download(path);

    if (error) {
      console.error('Erro ao baixar arquivo:', error);
      throw new Error(error.message);
    }

    return data;
  },

  // Mover arquivo
  async move(
    bucket: StorageBucket,
    fromPath: string,
    toPath: string
  ): Promise<boolean> {
    const { error } = await supabase.storage
      .from(bucket)
      .move(fromPath, toPath);

    if (error) {
      console.error('Erro ao mover arquivo:', error);
      throw new Error(error.message);
    }

    return true;
  },

  // Copiar arquivo
  async copy(
    bucket: StorageBucket,
    fromPath: string,
    toPath: string
  ): Promise<boolean> {
    const { error } = await supabase.storage
      .from(bucket)
      .copy(fromPath, toPath);

    if (error) {
      console.error('Erro ao copiar arquivo:', error);
      throw new Error(error.message);
    }

    return true;
  },
};

// =====================================================
// HOOK PARA UPLOAD
// =====================================================

export function useUpload() {
  const uploadFile = async (
    bucket: StorageBucket,
    file: File,
    onProgress?: (progress: number) => void
  ): Promise<UploadResult> => {
    // Simular progresso (Supabase nao fornece progresso nativo)
    if (onProgress) {
      let progress = 0;
      onProgress(0);
      const interval = setInterval(() => {
        progress = Math.min(progress + 10, 90);
        onProgress(progress);
      }, 100);

      try {
        const result = await storageService.upload(bucket, file);
        clearInterval(interval);
        onProgress(100);
        return result;
      } catch (error) {
        clearInterval(interval);
        throw error;
      }
    }

    return storageService.upload(bucket, file);
  };

  return { uploadFile };
}

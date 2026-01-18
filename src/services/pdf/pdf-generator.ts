'use client';

import type { Contract } from '../contracts/contracts';
import type { Proposal, ProposalItem } from '../proposals/proposals';

import { jsPDF } from 'jspdf';

// =====================================================
// PDF GENERATOR SERVICE
// =====================================================

interface CompanyInfo {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  document?: string;
  logo_url?: string;
}

// Formatar moeda
function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

// Formatar data
function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('pt-BR');
}

export const pdfService = {
  // Gerar PDF de Proposta
  async generateProposalPDF(
    proposal: Proposal,
    companyInfo?: CompanyInfo,
    clientInfo?: CompanyInfo
  ): Promise<Blob> {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;

    // Título
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('PROPOSTA COMERCIAL', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Número da proposta
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nº: ${proposal.proposal_number}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 10;

    // Data
    doc.text(`Data: ${formatDate(proposal.issue_date)}`, pageWidth / 2, yPos, { align: 'center' });
    if (proposal.expiry_date) {
      yPos += 5;
      doc.text(`Validade: ${formatDate(proposal.expiry_date)}`, pageWidth / 2, yPos, { align: 'center' });
    }
    yPos += 15;

    // Linha separadora
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 10;

    // Dados da empresa (se fornecido)
    if (companyInfo) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('DE:', 20, yPos);
      doc.setFont('helvetica', 'normal');
      yPos += 5;
      doc.text(companyInfo.name, 20, yPos);
      if (companyInfo.address) {
        yPos += 4;
        doc.text(companyInfo.address, 20, yPos);
      }
      if (companyInfo.phone) {
        yPos += 4;
        doc.text(`Tel: ${companyInfo.phone}`, 20, yPos);
      }
      if (companyInfo.email) {
        yPos += 4;
        doc.text(`Email: ${companyInfo.email}`, 20, yPos);
      }
      yPos += 10;
    }

    // Dados do cliente
    if (clientInfo) {
      doc.setFont('helvetica', 'bold');
      doc.text('PARA:', 20, yPos);
      doc.setFont('helvetica', 'normal');
      yPos += 5;
      doc.text(clientInfo.name, 20, yPos);
      if (clientInfo.document) {
        yPos += 4;
        doc.text(`CNPJ/CPF: ${clientInfo.document}`, 20, yPos);
      }
      if (clientInfo.email) {
        yPos += 4;
        doc.text(`Email: ${clientInfo.email}`, 20, yPos);
      }
      yPos += 15;
    }

    // Título da proposta
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(proposal.title, 20, yPos);
    yPos += 10;

    // Descrição
    if (proposal.content) {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(proposal.content, pageWidth - 40);
      doc.text(lines, 20, yPos);
      yPos += lines.length * 5 + 10;
    }

    // Tabela de itens
    if (proposal.items && proposal.items.length > 0) {
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('ITENS:', 20, yPos);
      yPos += 8;

      // Header da tabela
      doc.setFontSize(9);
      doc.setFillColor(240, 240, 240);
      doc.rect(20, yPos - 4, pageWidth - 40, 8, 'F');
      doc.text('Descrição', 22, yPos);
      doc.text('Qtd', 120, yPos);
      doc.text('Valor Unit.', 140, yPos);
      doc.text('Total', 170, yPos);
      yPos += 8;

      // Itens
      doc.setFont('helvetica', 'normal');
      proposal.items.forEach((item: ProposalItem) => {
        if (yPos > 260) {
          doc.addPage();
          yPos = 20;
        }
        const desc = doc.splitTextToSize(item.description, 95);
        doc.text(desc, 22, yPos);
        doc.text(String(item.quantity), 120, yPos);
        doc.text(formatCurrency(item.unit_price), 140, yPos);
        doc.text(formatCurrency(item.total), 170, yPos);
        yPos += desc.length * 4 + 4;
      });

      yPos += 5;
    }

    // Totais
    doc.setDrawColor(200, 200, 200);
    doc.line(120, yPos, pageWidth - 20, yPos);
    yPos += 8;

    doc.setFontSize(10);
    doc.text('Subtotal:', 130, yPos);
    doc.text(formatCurrency(proposal.subtotal), 170, yPos);
    yPos += 6;

    if (proposal.discount > 0) {
      doc.text('Desconto:', 130, yPos);
      doc.text(`- ${formatCurrency(proposal.discount)}`, 170, yPos);
      yPos += 6;
    }

    if (proposal.tax > 0) {
      doc.text('Impostos:', 130, yPos);
      doc.text(formatCurrency(proposal.tax), 170, yPos);
      yPos += 6;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('TOTAL:', 130, yPos);
    doc.text(formatCurrency(proposal.total), 170, yPos);
    yPos += 15;

    // Termos e condições
    if (proposal.terms) {
      if (yPos > 240) {
        doc.addPage();
        yPos = 20;
      }
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('TERMOS E CONDIÇÕES:', 20, yPos);
      yPos += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const termsLines = doc.splitTextToSize(proposal.terms, pageWidth - 40);
      doc.text(termsLines, 20, yPos);
      yPos += termsLines.length * 4 + 10;
    }

    // Assinatura
    if (yPos > 240) {
      doc.addPage();
      yPos = 20;
    }
    yPos += 20;
    doc.setDrawColor(0, 0, 0);
    doc.line(20, yPos, 90, yPos);
    doc.line(pageWidth - 90, yPos, pageWidth - 20, yPos);
    yPos += 5;
    doc.setFontSize(9);
    doc.text('Empresa', 55, yPos, { align: 'center' });
    doc.text('Cliente', pageWidth - 55, yPos, { align: 'center' });

    return doc.output('blob');
  },

  // Gerar PDF de Contrato
  async generateContractPDF(
    contract: Contract,
    companyInfo?: CompanyInfo,
    clientInfo?: CompanyInfo
  ): Promise<Blob> {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;

    // Título
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('CONTRATO DE PRESTAÇÃO DE SERVIÇOS', pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Número do contrato
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nº: ${contract.contract_number}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 15;

    // Linha separadora
    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 15;

    // Partes
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('CONTRATANTE:', 20, yPos);
    doc.setFont('helvetica', 'normal');
    yPos += 5;
    if (clientInfo) {
      doc.text(clientInfo.name, 20, yPos);
      if (clientInfo.document) {
        yPos += 4;
        doc.text(`CNPJ/CPF: ${clientInfo.document}`, 20, yPos);
      }
    }
    yPos += 10;

    doc.setFont('helvetica', 'bold');
    doc.text('CONTRATADA:', 20, yPos);
    doc.setFont('helvetica', 'normal');
    yPos += 5;
    if (companyInfo) {
      doc.text(companyInfo.name, 20, yPos);
      if (companyInfo.document) {
        yPos += 4;
        doc.text(`CNPJ: ${companyInfo.document}`, 20, yPos);
      }
    }
    yPos += 15;

    // Objeto do contrato
    doc.setFont('helvetica', 'bold');
    doc.text('OBJETO:', 20, yPos);
    yPos += 6;
    doc.setFont('helvetica', 'normal');
    doc.text(contract.title, 20, yPos);
    yPos += 10;

    // Conteúdo
    if (contract.content) {
      const contentLines = doc.splitTextToSize(contract.content, pageWidth - 40);
      doc.text(contentLines, 20, yPos);
      yPos += contentLines.length * 5 + 10;
    }

    // Vigência
    doc.setFont('helvetica', 'bold');
    doc.text('VIGÊNCIA:', 20, yPos);
    yPos += 6;
    doc.setFont('helvetica', 'normal');
    doc.text(`Início: ${formatDate(contract.start_date)}`, 20, yPos);
    if (contract.end_date) {
      yPos += 5;
      doc.text(`Término: ${formatDate(contract.end_date)}`, 20, yPos);
    }
    yPos += 10;

    // Valor
    doc.setFont('helvetica', 'bold');
    doc.text('VALOR:', 20, yPos);
    yPos += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(formatCurrency(contract.contract_value), 20, yPos);
    yPos += 15;

    // Termos
    if (contract.terms) {
      if (yPos > 200) {
        doc.addPage();
        yPos = 20;
      }
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('CLÁUSULAS E CONDIÇÕES:', 20, yPos);
      yPos += 8;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const termsLines = doc.splitTextToSize(contract.terms, pageWidth - 40);
      doc.text(termsLines, 20, yPos);
      yPos += termsLines.length * 4 + 15;
    }

    // Data e local
    if (yPos > 240) {
      doc.addPage();
      yPos = 20;
    }
    yPos += 10;
    doc.setFontSize(10);
    const today = new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    doc.text(`Local e data: _________________, ${today}`, 20, yPos);
    yPos += 25;

    // Assinaturas
    doc.setDrawColor(0, 0, 0);
    doc.line(20, yPos, 90, yPos);
    doc.line(pageWidth - 90, yPos, pageWidth - 20, yPos);
    yPos += 5;
    doc.setFontSize(9);
    doc.text('CONTRATANTE', 55, yPos, { align: 'center' });
    doc.text('CONTRATADA', pageWidth - 55, yPos, { align: 'center' });

    return doc.output('blob');
  },

  // Download do PDF
  downloadPDF(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  // Abrir PDF em nova aba
  openPDF(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  },
};

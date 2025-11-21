import PDFDocument from 'pdfkit';

export interface ProposalForPdf {
  id: number;
  title: string;
  companyName: string;
  contactEmail?: string;
  tier: string;
  status: string;
  metrics?: {
    website?: number;
    tiktok?: number;
    instagram?: number;
    youtube?: number;
    discord?: number;
    facebook?: number;
    totalReach?: number;
  };
  proposalData?: {
    showName?: string;
    hosts?: string[];
  };
  createdAt?: string;
}

export function generateProposalPdf(proposal: ProposalForPdf): Buffer {
  const doc = new PDFDocument({ margin: 50 });
  const chunks: Buffer[] = [];

  doc.on('data', (chunk: Buffer) => chunks.push(chunk));

  // Title
  doc.fontSize(24).font('Helvetica-Bold').text(proposal.title, { align: 'center' });
  doc.moveDown(0.5);

  // Divider
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown();

  // Company Information Section
  doc.fontSize(14).font('Helvetica-Bold').text('Company Information');
  doc.fontSize(11).font('Helvetica');
  doc.text(`Company: ${proposal.companyName}`);
  doc.text(`Contact Email: ${proposal.contactEmail || 'N/A'}`);
  doc.moveDown();

  // Proposal Details Section
  doc.fontSize(14).font('Helvetica-Bold').text('Proposal Details');
  doc.fontSize(11).font('Helvetica');
  doc.text(`Tier: ${proposal.tier.charAt(0).toUpperCase() + proposal.tier.slice(1)}`);
  doc.text(`Status: ${proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}`);
  if (proposal.createdAt) {
    doc.text(`Created: ${new Date(proposal.createdAt).toLocaleDateString()}`);
  }
  doc.moveDown();

  // Show Information
  if (proposal.proposalData) {
    doc.fontSize(14).font('Helvetica-Bold').text('Show Information');
    doc.fontSize(11).font('Helvetica');
    doc.text(`Show Name: ${proposal.proposalData.showName || 'N/A'}`);
    if (proposal.proposalData.hosts && proposal.proposalData.hosts.length > 0) {
      doc.text(`Hosts: ${proposal.proposalData.hosts.join(', ')}`);
    }
    doc.moveDown();
  }

  // Metrics Section
  if (proposal.metrics) {
    doc.fontSize(14).font('Helvetica-Bold').text('Platform Metrics');
    doc.fontSize(11).font('Helvetica');

    const platformLabels: { [key: string]: string } = {
      website: 'Website',
      tiktok: 'TikTok',
      instagram: 'Instagram',
      youtube: 'YouTube',
      discord: 'Discord',
      facebook: 'Facebook',
    };

    for (const [platform, value] of Object.entries(proposal.metrics)) {
      if (platform !== 'totalReach' && value) {
        const label = platformLabels[platform] || platform;
        doc.text(`${label}: ${value.toLocaleString()}`);
      }
    }

    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text(`Total Reach: ${(proposal.metrics.totalReach || 0).toLocaleString()}`);
    doc.moveDown();
  }

  // Footer
  doc.fontSize(10).font('Helvetica').fillColor('#999999');
  doc.text(`Proposal ID: ${proposal.id}`, { align: 'center' });
  doc.text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });

  // Finalize
  doc.end();

  return Buffer.concat(chunks);
}

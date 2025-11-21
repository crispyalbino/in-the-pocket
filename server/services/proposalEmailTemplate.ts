import type { SponsorshipProposal } from "@shared/schema";

export function buildProposalEmailHtml(proposal: SponsorshipProposal): string {
  const hosts = (proposal.proposalData?.hosts as string[]) || [];
  const platformMetrics = proposal.metrics || {};

  // Format metrics as table rows
  const metricsRows = Object.entries(platformMetrics)
    .filter(([key]) => key !== "totalReach")
    .map(
      ([platform, value]) =>
        `<tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${platform}</td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${value?.toLocaleString() || "0"}</td></tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; }
    .header { background-color: #fff; padding: 20px; border-radius: 8px; margin-bottom: 20px; border: 1px solid #e5e7eb; }
    .show-name { font-size: 28px; font-weight: bold; color: #000; margin-bottom: 10px; }
    .section { background-color: #fff; padding: 20px; margin-bottom: 20px; border-radius: 8px; border: 1px solid #e5e7eb; }
    .section-title { font-size: 18px; font-weight: 600; margin-bottom: 15px; color: #1f2937; }
    .info-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
    .info-row:last-child { border-bottom: none; }
    .info-label { font-weight: 500; color: #6b7280; }
    .info-value { font-weight: 600; color: #1f2937; }
    .status-badge { display: inline-block; padding: 6px 12px; border-radius: 4px; font-size: 14px; font-weight: 500; }
    .status-draft { background-color: #f3f4f6; color: #6b7280; }
    .status-sent { background-color: #dbeafe; color: #1e40af; }
    .status-accepted { background-color: #dcfce7; color: #166534; }
    .status-rejected { background-color: #fee2e2; color: #991b1b; }
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    table th { background-color: #f3f4f6; padding: 10px 8px; text-align: left; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb; }
    .metric-total { font-weight: 600; color: #1f2937; }
    .hosts-list { margin-top: 10px; font-size: 14px; }
    .host-item { padding: 4px 0; color: #4b5563; }
    .footer { text-align: center; font-size: 12px; color: #9ca3af; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="show-name">In The Pocket</div>
      <p style="margin: 0; color: #6b7280;">Live Drumming Show</p>
    </div>

    <div class="section">
      <div class="section-title">Sponsorship Proposal</div>
      <div class="info-row">
        <span class="info-label">Company Name</span>
        <span class="info-value">${proposal.companyName}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Sponsorship Tier</span>
        <span class="info-value" style="text-transform: capitalize;">${proposal.tier}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Status</span>
        <span class="status-badge status-${proposal.status}" style="text-transform: capitalize;">${proposal.status}</span>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Platform Metrics</div>
      <table>
        <thead>
          <tr>
            <th>Platform</th>
            <th style="text-align: right;">Reach</th>
          </tr>
        </thead>
        <tbody>
          ${metricsRows}
          <tr>
            <td style="padding: 12px 8px; font-weight: 600; border-top: 2px solid #e5e7eb; color: #1f2937;">Total Reach</td>
            <td style="padding: 12px 8px; font-weight: 600; border-top: 2px solid #e5e7eb; text-align: right; color: #1f2937;">${platformMetrics.totalReach?.toLocaleString() || "0"}</td>
          </tr>
        </tbody>
      </table>
    </div>

    ${
      hosts.length > 0
        ? `
    <div class="section">
      <div class="section-title">Hosts</div>
      <div class="hosts-list">
        ${hosts.map((host) => `<div class="host-item">• ${host}</div>`).join("")}
      </div>
    </div>
    `
        : ""
    }

    <div class="footer">
      <p>This is a sponsorship proposal for In The Pocket. For questions, please reach out to our team.</p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

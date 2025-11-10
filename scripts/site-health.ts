#!/usr/bin/env tsx
/**
 * In The Pocket - Site Health Diagnostics
 * Generates comprehensive reports for monitoring site health
 */

import { promises as fs } from 'fs';
import path from 'path';

interface HealthCheck {
  name: string;
  status: 'PASS' | 'WARN' | 'FAIL';
  details: string;
}

interface HealthReport {
  timestamp: string;
  checks: HealthCheck[];
  summary: {
    total: number;
    passed: number;
    warnings: number;
    failed: number;
  };
}

async function checkFileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function runHealthChecks(): Promise<HealthReport> {
  const checks: HealthCheck[] = [];

  // Check: SEO Files
  const hasRobotsTxt = await checkFileExists('client/public/robots.txt');
  const hasSitemapXml = await checkFileExists('client/public/sitemap.xml');
  
  checks.push({
    name: 'SEO Files',
    status: (hasRobotsTxt && hasSitemapXml) ? 'PASS' : 'FAIL',
    details: `robots.txt: ${hasRobotsTxt ? '✓' : '✗'}, sitemap.xml: ${hasSitemapXml ? '✓' : '✗'}`
  });

  // Check: Page Components
  const requiredPages = [
    'Home', 'Watch', 'Episodes', 'Highlights', 'Hosts', 'Guests',
    'Schedule', 'Sponsors', 'Contact', 'Board', 'About', 'Press',
    'Privacy', 'Terms'
  ];
  
  const missingPages: string[] = [];
  for (const page of requiredPages) {
    const pageFile = `client/src/pages/${page}.tsx`;
    const exists = await checkFileExists(pageFile);
    if (!exists) {
      missingPages.push(page);
    }
  }
  
  checks.push({
    name: 'Page Components',
    status: missingPages.length === 0 ? 'PASS' : 'FAIL',
    details: missingPages.length === 0 
      ? `All ${requiredPages.length} pages exist`
      : `Missing pages: ${missingPages.join(', ')}`
  });

  // Check: Assets
  const hostPhotos = ['dorothea.png', 'jaime.png', 'darren.png'];
  const missingPhotos: string[] = [];
  for (const photo of hostPhotos) {
    const photoPath = `client/public/assets/hosts/${photo}`;
    const exists = await checkFileExists(photoPath);
    if (!exists) {
      missingPhotos.push(photo);
    }
  }
  
  checks.push({
    name: 'Host Photos',
    status: missingPhotos.length === 0 ? 'PASS' : 'WARN',
    details: missingPhotos.length === 0
      ? 'All host photos present'
      : `Missing: ${missingPhotos.join(', ')}`
  });

  // Check: Design Guidelines
  const hasDesignGuidelines = await checkFileExists('design_guidelines.md');
  checks.push({
    name: 'Design Guidelines',
    status: hasDesignGuidelines ? 'PASS' : 'WARN',
    details: hasDesignGuidelines ? 'design_guidelines.md exists' : 'design_guidelines.md missing'
  });

  // Check: Database Schema
  const hasSchema = await checkFileExists('shared/schema.ts');
  checks.push({
    name: 'Database Schema',
    status: hasSchema ? 'PASS' : 'FAIL',
    details: hasSchema ? 'schema.ts exists' : 'schema.ts missing'
  });

  // Calculate summary
  const summary = {
    total: checks.length,
    passed: checks.filter(c => c.status === 'PASS').length,
    warnings: checks.filter(c => c.status === 'WARN').length,
    failed: checks.filter(c => c.status === 'FAIL').length
  };

  return {
    timestamp: new Date().toISOString(),
    checks,
    summary
  };
}

async function generateReport() {
  console.log('🔍 Running In The Pocket Site Health Checks...\n');
  
  const report = await runHealthChecks();
  
  // Console output
  console.log('Health Check Results:');
  console.log('═'.repeat(60));
  
  for (const check of report.checks) {
    const icon = check.status === 'PASS' ? '✅' : check.status === 'WARN' ? '⚠️' : '❌';
    console.log(`${icon} ${check.name.padEnd(25)} ${check.details}`);
  }
  
  console.log('═'.repeat(60));
  console.log(`\nSummary: ${report.summary.passed}/${report.summary.total} passed, ` +
    `${report.summary.warnings} warnings, ${report.summary.failed} failed\n`);
  
  // Save JSON report
  const reportsDir = path.join(process.cwd(), 'reports');
  await fs.mkdir(reportsDir, { recursive: true });
  
  const jsonPath = path.join(reportsDir, 'site-health.json');
  await fs.writeFile(jsonPath, JSON.stringify(report, null, 2));
  console.log(`📄 Report saved to: ${jsonPath}`);
  
  // Generate markdown summary
  const mdLines = [
    '# Site Health Report',
    `Generated: ${new Date(report.timestamp).toLocaleString()}`,
    '',
    '## Summary',
    `- **Total Checks:** ${report.summary.total}`,
    `- **Passed:** ${report.summary.passed}`,
    `- **Warnings:** ${report.summary.warnings}`,
    `- **Failed:** ${report.summary.failed}`,
    '',
    '## Detailed Results',
    ''
  ];
  
  for (const check of report.checks) {
    const icon = check.status === 'PASS' ? '✅' : check.status === 'WARN' ? '⚠️' : '❌';
    mdLines.push(`### ${icon} ${check.name}`);
    mdLines.push(check.details);
    mdLines.push('');
  }
  
  const mdPath = path.join(reportsDir, 'site-health.md');
  await fs.writeFile(mdPath, mdLines.join('\n'));
  console.log(`📄 Markdown report saved to: ${mdPath}`);
  
  // Exit with error code if any checks failed
  process.exit(report.summary.failed > 0 ? 1 : 0);
}

generateReport().catch((error) => {
  console.error('Error running health checks:', error);
  process.exit(1);
});

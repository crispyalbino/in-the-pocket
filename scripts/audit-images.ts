import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { glob } from 'glob';

interface ImageIssue {
  file: string;
  line?: number;
  issue: string;
  severity: 'error' | 'warning';
}

async function auditImages() {
  console.log('🖼️  Auditing images...\n');
  
  const issues: ImageIssue[] = [];
  
  // Find all TSX files
  const files = await glob('client/src/**/*.tsx');
  
  console.log(`Scanning ${files.length} files for image issues...\n`);
  
  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    lines.forEach((line, index) => {
      // Check for <img> tags without alt
      if (/<img[^>]*>/.test(line) && !/<img[^>]*alt=/.test(line)) {
        issues.push({
          file,
          line: index + 1,
          issue: 'Image missing alt attribute',
          severity: 'error',
        });
      }
      
      // Check for images without width/height
      if (/<img[^>]*>/.test(line)) {
        const hasWidth = /width=/.test(line) || /className="[^"]*w-/.test(line);
        const hasHeight = /height=/.test(line) || /className="[^"]*h-/.test(line);
        
        if (!hasWidth || !hasHeight) {
          issues.push({
            file,
            line: index + 1,
            issue: 'Image missing explicit width/height (may cause CLS)',
            severity: 'warning',
          });
        }
      }
    });
  }
  
  // Check for large image files
  const imageFiles = await glob('client/public/**/*.{jpg,jpeg,png,gif,webp}');
  const maxSize = 500 * 1024; // 500KB
  
  for (const imagePath of imageFiles) {
    const stats = statSync(imagePath);
    if (stats.size > maxSize) {
      issues.push({
        file: imagePath,
        issue: `Large image file: ${Math.round(stats.size / 1024)}KB (consider optimization)`,
        severity: 'warning',
      });
    }
  }
  
  // Generate report
  const report = `Image Audit Report - ${new Date().toISOString()}\n${'='.repeat(60)}\n\n` +
    `Total Issues: ${issues.length}\n` +
    `Errors: ${issues.filter(i => i.severity === 'error').length}\n` +
    `Warnings: ${issues.filter(i => i.severity === 'warning').length}\n\n` +
    `${'='.repeat(60)}\n\n` +
    issues.map(issue => 
      `[${issue.severity.toUpperCase()}] ${issue.file}${issue.line ? `:${issue.line}` : ''}\n  ${issue.issue}\n`
    ).join('\n');
  
  writeFileSync('reports/images/images.txt', report);
  
  console.log(`✅ Image audit complete - ${issues.length} issues found`);
  console.log(`   Errors: ${issues.filter(i => i.severity === 'error').length}`);
  console.log(`   Warnings: ${issues.filter(i => i.severity === 'warning').length}`);
  console.log(`   Report saved to reports/images/images.txt\n`);
}

auditImages().catch(console.error);

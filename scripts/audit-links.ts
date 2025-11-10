import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFileSync } from 'fs';

const execAsync = promisify(exec);

const baseUrl = process.env.AUDIT_URL || 'http://localhost:5000';

async function checkLinks() {
  console.log('🔗 Checking for broken links...\n');
  
  const outputPath = 'reports/links/link-check.txt';
  
  try {
    const { stdout, stderr } = await execAsync(
      `npx blc ${baseUrl} -ro --filter-level 3 --exclude "/api/*" --exclude "https://www.youtube.com/*" --exclude "https://www.tiktok.com/*" --exclude "https://discord.*" --exclude "https://instagram.com/*"`
    );
    
    const output = `Link Check Report - ${new Date().toISOString()}\n${'='.repeat(60)}\n\n${stdout}\n${stderr}`;
    writeFileSync(outputPath, output);
    
    console.log(`✅ Link check complete - saved to ${outputPath}\n`);
  } catch (error: any) {
    const output = `Link Check Report - ${new Date().toISOString()}\n${'='.repeat(60)}\n\nError: ${error.message}\n\n${error.stdout || ''}\n${error.stderr || ''}`;
    writeFileSync(outputPath, output);
    console.log(`⚠️  Link check completed with issues - saved to ${outputPath}\n`);
  }
}

checkLinks().catch(console.error);

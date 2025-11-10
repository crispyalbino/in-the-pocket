import { exec } from 'child_process';
import { promisify } from 'util';
import { mkdirSync } from 'fs';

const execAsync = promisify(exec);

const routes = [
  { name: 'home', path: '/' },
  { name: 'watch', path: '/watch' },
  { name: 'episodes', path: '/episodes' },
  { name: 'episode-detail', path: '/episodes/s1-e1-premiere' },
  { name: 'highlights', path: '/highlights' },
  { name: 'hosts', path: '/hosts' },
  { name: 'guests', path: '/guests' },
  { name: 'schedule', path: '/schedule' },
  { name: 'sponsors', path: '/sponsors' },
  { name: 'contact', path: '/contact' },
  { name: 'board', path: '/board' },
  { name: 'about', path: '/about' },
];

const baseUrl = process.env.AUDIT_URL || 'http://localhost:5000';

async function auditAll() {
  console.log('♿ Running axe accessibility audits...\n');
  
  for (const route of routes) {
    const url = `${baseUrl}${route.path}`;
    const outputPath = `reports/axe/${route.name}/${Date.now()}-axe.json`;
    
    console.log(`\n🔍 Auditing: ${route.name} (${url})`);
    
    try {
      mkdirSync(`reports/axe/${route.name}`, { recursive: true });
      
      await execAsync(
        `npx axe ${url} --save ${outputPath} --timeout 10000`
      );
      
      console.log(`  ✅ Saved to ${outputPath}`);
    } catch (error: any) {
      // axe exits with code 2 if violations found, but still generates report
      if (error.code === 2) {
        console.log(`  ⚠️  Violations found - see ${outputPath}`);
      } else {
        console.error(`  ❌ Failed: ${error.message}`);
      }
    }
  }
  
  console.log('\n✨ Axe audits complete!\n');
}

auditAll().catch(console.error);

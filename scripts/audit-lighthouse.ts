import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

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

async function runLighthouse(url: string, formFactor: 'mobile' | 'desktop') {
  const chrome = await chromeLauncher.launch({ chromeFlags: ['--headless'] });
  const options = {
    logLevel: 'info' as const,
    output: 'html' as const,
    port: chrome.port,
    formFactor,
    screenEmulation: formFactor === 'mobile' 
      ? { mobile: true, width: 375, height: 667, deviceScaleFactor: 2, disabled: false }
      : { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
  };
  
  const runnerResult = await lighthouse(url, options);
  await chrome.kill();
  
  return runnerResult;
}

async function auditAll() {
  console.log('🔍 Running Lighthouse audits...\n');
  
  for (const route of routes) {
    const url = `${baseUrl}${route.path}`;
    console.log(`\n📊 Auditing: ${route.name} (${url})`);
    
    try {
      // Desktop audit
      console.log('  ⌨️  Desktop...');
      const desktopResult = await runLighthouse(url, 'desktop');
      const desktopPath = join('reports', 'lighthouse', route.name, `${Date.now()}-desktop.html`);
      mkdirSync(join('reports', 'lighthouse', route.name), { recursive: true });
      const desktopReport = Array.isArray(desktopResult!.report) ? desktopResult!.report[0] : desktopResult!.report;
      writeFileSync(desktopPath, desktopReport);
      
      const desktopScores = desktopResult!.lhr.categories;
      console.log(`    Performance: ${Math.round(desktopScores.performance.score! * 100)}`);
      console.log(`    Accessibility: ${Math.round(desktopScores.accessibility.score! * 100)}`);
      console.log(`    Best Practices: ${Math.round(desktopScores['best-practices'].score! * 100)}`);
      console.log(`    SEO: ${Math.round(desktopScores.seo.score! * 100)}`);
      
      // Mobile audit
      console.log('  📱 Mobile...');
      const mobileResult = await runLighthouse(url, 'mobile');
      const mobilePath = join('reports', 'lighthouse', route.name, `${Date.now()}-mobile.html`);
      const mobileReport = Array.isArray(mobileResult!.report) ? mobileResult!.report[0] : mobileResult!.report;
      writeFileSync(mobilePath, mobileReport);
      
      const mobileScores = mobileResult!.lhr.categories;
      console.log(`    Performance: ${Math.round(mobileScores.performance.score! * 100)}`);
      console.log(`    Accessibility: ${Math.round(mobileScores.accessibility.score! * 100)}`);
      console.log(`    Best Practices: ${Math.round(mobileScores['best-practices'].score! * 100)}`);
      console.log(`    SEO: ${Math.round(mobileScores.seo.score! * 100)}`);
      
      console.log(`  ✅ Saved to reports/lighthouse/${route.name}/`);
    } catch (error) {
      console.error(`  ❌ Failed: ${error}`);
    }
  }
  
  console.log('\n✨ Lighthouse audits complete!\n');
}

auditAll().catch(console.error);

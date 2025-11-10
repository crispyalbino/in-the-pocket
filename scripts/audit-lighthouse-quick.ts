import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const routeName = process.argv[2] || 'home';
const routePath = process.argv[3] || '/';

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

async function audit() {
  const url = `${baseUrl}${routePath}`;
  console.log(`\n📊 Auditing: ${routeName} (${url})\n`);
  
  try {
    // Desktop audit
    console.log('⌨️  Running Desktop audit...');
    const desktopResult = await runLighthouse(url, 'desktop');
    const desktopPath = join('reports', 'lighthouse', routeName, `${Date.now()}-desktop.html`);
    mkdirSync(join('reports', 'lighthouse', routeName), { recursive: true });
    const desktopReport = Array.isArray(desktopResult!.report) ? desktopResult!.report[0] : desktopResult!.report;
    writeFileSync(desktopPath, desktopReport);
    
    const desktopScores = desktopResult!.lhr.categories;
    console.log('\nDesktop Scores:');
    console.log(`  Performance: ${Math.round(desktopScores.performance.score! * 100)}`);
    console.log(`  Accessibility: ${Math.round(desktopScores.accessibility.score! * 100)}`);
    console.log(`  Best Practices: ${Math.round(desktopScores['best-practices'].score! * 100)}`);
    console.log(`  SEO: ${Math.round(desktopScores.seo.score! * 100)}`);
    console.log(`\n✅ Saved to ${desktopPath}\n`);
  } catch (error) {
    console.error(`❌ Failed: ${error}`);
  }
}

audit().catch(console.error);

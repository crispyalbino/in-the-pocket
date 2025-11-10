#!/usr/bin/env tsx

import sharp from 'sharp';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

interface ImageOptimizationConfig {
  inputPath: string;
  outputPath: string;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
}

const IMAGE_CONFIGS: ImageOptimizationConfig[] = [
  {
    inputPath: 'client/public/assets/hosts/darren-cohen.png',
    outputPath: 'client/public/assets/hosts/darren-cohen.png',
    maxWidth: 600,
    quality: 80,
    format: 'png',
  },
  {
    inputPath: 'client/public/assets/hosts/jaime-gehly.png',
    outputPath: 'client/public/assets/hosts/jaime-gehly.png',
    maxWidth: 800,
    quality: 85,
    format: 'png',
  },
  {
    inputPath: 'client/public/assets/hosts/jaime-gehly-action.png',
    outputPath: 'client/public/assets/hosts/jaime-gehly-action.png',
    maxWidth: 800,
    quality: 65,
    format: 'png',
  },
  {
    inputPath: 'client/public/assets/hosts/dorothea-taylor.png',
    outputPath: 'client/public/assets/hosts/dorothea-taylor.png',
    maxWidth: 800,
    quality: 85,
    format: 'png',
  },
  {
    inputPath: 'client/public/assets/hosts/show-hero.jpg',
    outputPath: 'client/public/assets/hosts/show-hero.jpg',
    maxWidth: 1920,
    quality: 80,
    format: 'jpeg',
  },
  {
    inputPath: 'client/public/assets/hosts/jaime-generated.png',
    outputPath: 'client/public/assets/hosts/jaime-generated.png',
    maxWidth: 800,
    quality: 85,
    format: 'png',
  },
  {
    inputPath: 'client/public/assets/hosts/darren-generated.png',
    outputPath: 'client/public/assets/hosts/darren-generated.png',
    maxWidth: 800,
    quality: 85,
    format: 'png',
  },
  {
    inputPath: 'client/public/assets/hosts/dorothea-generated.png',
    outputPath: 'client/public/assets/hosts/dorothea-generated.png',
    maxWidth: 800,
    quality: 85,
    format: 'png',
  },
];

async function optimizeImage(config: ImageOptimizationConfig): Promise<void> {
  const { inputPath, outputPath, maxWidth, maxHeight, quality, format } = config;

  if (!existsSync(inputPath)) {
    console.log(`⚠️  Skipping ${inputPath} (not found)`);
    return;
  }

  try {
    const image = sharp(inputPath);
    const metadata = await image.metadata();
    
    const originalSize = (await sharp(inputPath).toBuffer()).length;
    
    let processor = image;
    
    if (maxWidth || maxHeight) {
      processor = processor.resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true,
      });
    }
    
    if (format === 'jpeg') {
      processor = processor.jpeg({ quality: quality || 80 });
    } else if (format === 'png') {
      processor = processor.png({ quality: quality || 85, compressionLevel: 9 });
    } else if (format === 'webp') {
      processor = processor.webp({ quality: quality || 85 });
    }
    
    const buffer = await processor.toBuffer();
    const optimizedSize = buffer.length;
    const savings = ((originalSize - optimizedSize) / originalSize) * 100;
    
    const tempPath = outputPath + '.tmp';
    await processor.toFile(tempPath);
    
    const fs = await import('fs');
    fs.renameSync(tempPath, outputPath);
    
    console.log(`✓ ${inputPath}`);
    console.log(`  ${Math.round(originalSize / 1024)}KB → ${Math.round(optimizedSize / 1024)}KB (${savings.toFixed(1)}% reduction)`);
    console.log(`  Dimensions: ${metadata.width}x${metadata.height}px`);
  } catch (error) {
    console.error(`✗ Failed to optimize ${inputPath}:`, error);
  }
}

async function main() {
  console.log('🖼️  Image Optimization Script');
  console.log('===========================\n');
  
  for (const config of IMAGE_CONFIGS) {
    await optimizeImage(config);
    console.log('');
  }
  
  console.log('✓ Image optimization complete!');
  console.log('\nRun the image audit to verify:');
  console.log('  npm run audit:images\n');
}

main().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});

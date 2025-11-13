import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import * as schema from '../shared/schema';

neonConfig.webSocketConstructor = ws;

// This script copies ALL data from development database to production database

async function syncDatabases() {
  const devUrl = process.env.DATABASE_URL;
  const prodUrl = process.env.PROD_DATABASE_URL || process.env.DATABASE_URL;
  
  if (!devUrl) {
    throw new Error('DATABASE_URL not set');
  }

  console.log('🔄 Starting database sync...');
  console.log('📊 Source (dev):', devUrl.substring(0, 50) + '...');
  console.log('📊 Target (prod):', prodUrl.substring(0, 50) + '...');

  const devPool = new Pool({ connectionString: devUrl });
  const prodPool = new Pool({ connectionString: prodUrl });

  try {
    // Get all data from development
    console.log('\n📥 Fetching data from development database...');
    
    const episodes = await devPool.query('SELECT * FROM episodes ORDER BY id');
    const highlights = await devPool.query('SELECT * FROM highlights ORDER BY id');
    const people = await devPool.query('SELECT * FROM people ORDER BY id');
    const sponsors = await devPool.query('SELECT * FROM sponsors ORDER BY id');
    const show_events = await devPool.query('SELECT * FROM show_events ORDER BY id');
    const episode_hosts = await devPool.query('SELECT * FROM episode_hosts');
    const episode_guests = await devPool.query('SELECT * FROM episode_guests');
    const event_guests = await devPool.query('SELECT * FROM event_guests');

    console.log(`✅ Found ${episodes.rows.length} episodes`);
    console.log(`✅ Found ${highlights.rows.length} highlights`);
    console.log(`✅ Found ${people.rows.length} people`);
    console.log(`✅ Found ${sponsors.rows.length} sponsors`);
    console.log(`✅ Found ${show_events.rows.length} events`);

    // Clear production database
    console.log('\n🗑️  Clearing production database...');
    await prodPool.query('TRUNCATE TABLE episode_guests, episode_hosts, event_guests, episodes, highlights, people, sponsors, show_events CASCADE');

    // Insert into production
    console.log('\n📤 Copying data to production...');

    // People first (referenced by other tables)
    for (const row of people.rows) {
      await prodPool.query(
        `INSERT INTO people (id, role, name, slug, bio, photo, endorsements, links, instrument, "order")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [row.id, row.role, row.name, row.slug, row.bio, row.photo, row.endorsements, row.links, row.instrument, row.order]
      );
    }
    console.log(`✅ Copied ${people.rows.length} people`);

    // Sponsors
    for (const row of sponsors.rows) {
      await prodPool.query(
        `INSERT INTO sponsors (id, name, logo, url, tier, blurb, active, metrics, "order", created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [row.id, row.name, row.logo, row.url, row.tier, row.blurb, row.active, row.metrics, row.order, row.created_at]
      );
    }
    console.log(`✅ Copied ${sponsors.rows.length} sponsors`);

    // Episodes
    for (const row of episodes.rows) {
      await prodPool.query(
        `INSERT INTO episodes (id, slug, title, description, published_at, video_url, video_id, platform, 
         duration, thumbnail, view_count, season, episode_number, tags, is_featured, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [row.id, row.slug, row.title, row.description, row.published_at, row.video_url, row.video_id, 
         row.platform, row.duration, row.thumbnail, row.view_count, row.season, row.episode_number, 
         row.tags, row.is_featured, row.created_at]
      );
    }
    console.log(`✅ Copied ${episodes.rows.length} episodes`);

    // Highlights
    for (const row of highlights.rows) {
      await prodPool.query(
        `INSERT INTO highlights (id, title, video_url, video_id, platform, thumbnail, 
         view_count, duration, published_at, is_pinned, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [row.id, row.title, row.video_url, row.video_id, row.platform, row.thumbnail,
         row.view_count, row.duration, row.published_at, row.is_pinned, row.created_at]
      );
    }
    console.log(`✅ Copied ${highlights.rows.length} highlights`);

    // Show events
    for (const row of show_events.rows) {
      await prodPool.query(
        `INSERT INTO show_events (id, title, start_at, end_at, description, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [row.id, row.title, row.start_at, row.end_at, row.description, row.status, row.created_at]
      );
    }
    console.log(`✅ Copied ${show_events.rows.length} events`);

    // Junction tables
    for (const row of episode_hosts.rows) {
      await prodPool.query(
        `INSERT INTO episode_hosts (episode_id, person_id) VALUES ($1, $2)`,
        [row.episode_id, row.person_id]
      );
    }
    console.log(`✅ Copied ${episode_hosts.rows.length} episode-host relationships`);

    for (const row of episode_guests.rows) {
      await prodPool.query(
        `INSERT INTO episode_guests (episode_id, person_id) VALUES ($1, $2)`,
        [row.episode_id, row.person_id]
      );
    }
    console.log(`✅ Copied ${episode_guests.rows.length} episode-guest relationships`);

    for (const row of event_guests.rows) {
      await prodPool.query(
        `INSERT INTO event_guests (event_id, person_id) VALUES ($1, $2)`,
        [row.event_id, row.person_id]
      );
    }
    console.log(`✅ Copied ${event_guests.rows.length} event-guest relationships`);

    console.log('\n✅ Database sync complete!');
    console.log('🎉 All data copied from development to production');

  } catch (error) {
    console.error('❌ Error syncing databases:', error);
    throw error;
  } finally {
    await devPool.end();
    await prodPool.end();
  }
}

syncDatabases().catch(console.error);

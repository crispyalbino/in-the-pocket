import { Pool, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';

neonConfig.webSocketConstructor = ws;

// Export all data as SQL INSERT statements that can be run manually in production

async function exportDataAsSQL() {
  const devUrl = process.env.DATABASE_URL;
  
  if (!devUrl) {
    throw new Error('DATABASE_URL not set');
  }

  console.log('📥 Exporting data from development database...\n');

  const pool = new Pool({ connectionString: devUrl });

  try {
    const episodes = await pool.query('SELECT * FROM episodes ORDER BY id');
    const highlights = await pool.query('SELECT * FROM highlights ORDER BY id');
    const people = await pool.query('SELECT * FROM people ORDER BY id');
    const sponsors = await pool.query('SELECT * FROM sponsors ORDER BY id');
    const show_events = await pool.query('SELECT * FROM show_events ORDER BY id');

    console.log('-- ==============================================');
    console.log('-- DATA EXPORT FROM DEVELOPMENT DATABASE');
    console.log('-- ==============================================');
    console.log('-- Run these SQL statements in your production database');
    console.log('-- through the Replit Database UI\n');

    console.log('-- Clear existing data');
    console.log('TRUNCATE TABLE episode_guests, episode_hosts, event_guests, episodes, highlights, people, sponsors, show_events CASCADE;\n');

    console.log('-- Insert People');
    for (const row of people.rows) {
      const socialLinks = row.social_links ? `'${JSON.stringify(row.social_links).replace(/'/g, "''")}'::jsonb` : 'NULL';
      console.log(`INSERT INTO people (id, slug, name, role, bio, photo, social_links, is_host, created_at) VALUES (${row.id}, '${row.slug}', '${row.name.replace(/'/g, "''")}', ${row.role ? `'${row.role}'` : 'NULL'}, ${row.bio ? `'${row.bio.replace(/'/g, "''")}'` : 'NULL'}, ${row.photo ? `'${row.photo}'` : 'NULL'}, ${socialLinks}, ${row.is_host}, '${row.created_at.toISOString()}');`);
    }

    console.log('\n-- Insert Sponsors');
    for (const row of sponsors.rows) {
      console.log(`INSERT INTO sponsors (id, name, logo, url, tier, description, created_at) VALUES (${row.id}, '${row.name.replace(/'/g, "''")}', ${row.logo ? `'${row.logo}'` : 'NULL'}, ${row.url ? `'${row.url}'` : 'NULL'}, ${row.tier ? `'${row.tier}'` : 'NULL'}, ${row.description ? `'${row.description.replace(/'/g, "''")}'` : 'NULL'}, '${row.created_at.toISOString()}');`);
    }

    console.log('\n-- Insert Episodes');
    for (const row of episodes.rows) {
      const tags = row.tags ? `'${JSON.stringify(row.tags).replace(/'/g, "''")}'` : 'NULL';
      console.log(`INSERT INTO episodes (id, slug, title, description, published_at, video_url, video_id, platform, duration, thumbnail, view_count, season, episode_number, tags, is_featured, created_at) VALUES (${row.id}, '${row.slug}', '${row.title.replace(/'/g, "''")}', '${(row.description || '').replace(/'/g, "''")}', '${row.published_at.toISOString()}', '${row.video_url}', '${row.video_id}', '${row.platform}', ${row.duration || 'NULL'}, ${row.thumbnail ? `'${row.thumbnail}'` : 'NULL'}, ${row.view_count || 'NULL'}, ${row.season || 'NULL'}, ${row.episode_number || 'NULL'}, ${tags}, ${row.is_featured}, '${row.created_at.toISOString()}');`);
    }

    console.log(`\n-- Exported ${people.rows.length} people, ${sponsors.rows.length} sponsors, ${episodes.rows.length} episodes, ${highlights.rows.length} highlights, ${show_events.rows.length} events`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

exportDataAsSQL().catch(console.error);

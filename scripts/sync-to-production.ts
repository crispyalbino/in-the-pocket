import { neon } from '@neondatabase/serverless';

async function syncToProduction() {
  const devDbUrl = process.env.DATABASE_URL;
  const prodDbUrl = process.env.PROD_DATABASE_URL;

  if (!devDbUrl || !prodDbUrl) {
    console.error('❌ Error: DATABASE_URL and PROD_DATABASE_URL must be set');
    console.log('\nSet PROD_DATABASE_URL to your production database connection string');
    process.exit(1);
  }

  console.log('🚀 Copying data from development to production...\n');

  const devDb = neon(devDbUrl);
  const prodDb = neon(prodDbUrl);

  try {
    // 1. Copy people (hosts and guests)
    console.log('📝 Copying hosts and guests...');
    const people = await devDb('SELECT * FROM people');
    
    for (const person of people) {
      await prodDb`
        INSERT INTO people (id, slug, name, role, bio, photo, endorsements, links, created_at)
        VALUES (${person.id}, ${person.slug}, ${person.name}, ${person.role}, ${person.bio}, 
                ${person.photo}, ${person.endorsements}, ${person.links}, ${person.created_at})
        ON CONFLICT (id) DO UPDATE SET
          slug = EXCLUDED.slug,
          name = EXCLUDED.name,
          role = EXCLUDED.role,
          bio = EXCLUDED.bio,
          photo = EXCLUDED.photo,
          endorsements = EXCLUDED.endorsements,
          links = EXCLUDED.links
      `;
    }
    console.log(`✅ Copied ${people.length} people\n`);

    // 2. Copy episodes
    console.log('📹 Copying episodes...');
    const episodes = await devDb('SELECT * FROM episodes');
    
    for (const episode of episodes) {
      await prodDb`
        INSERT INTO episodes (id, slug, title, description, video_url, video_id, platform, published_at, 
                              thumbnail, thumbnails, view_count, duration, season, episode_number, 
                              is_featured, tags, created_at)
        VALUES (${episode.id}, ${episode.slug}, ${episode.title}, ${episode.description}, 
                ${episode.video_url}, ${episode.video_id}, ${episode.platform}, ${episode.published_at},
                ${episode.thumbnail}, ${episode.thumbnails}, ${episode.view_count}, ${episode.duration},
                ${episode.season}, ${episode.episode_number}, ${episode.is_featured}, ${episode.tags}, 
                ${episode.created_at})
        ON CONFLICT (id) DO UPDATE SET
          slug = EXCLUDED.slug,
          title = EXCLUDED.title,
          description = EXCLUDED.description,
          video_url = EXCLUDED.video_url,
          video_id = EXCLUDED.video_id,
          thumbnail = EXCLUDED.thumbnail,
          thumbnails = EXCLUDED.thumbnails,
          view_count = EXCLUDED.view_count,
          is_featured = EXCLUDED.is_featured
      `;
    }
    console.log(`✅ Copied ${episodes.length} episodes\n`);

    // 3. Copy highlights
    console.log('⭐ Copying highlights...');
    const highlights = await devDb('SELECT * FROM highlights');
    
    for (const highlight of highlights) {
      await prodDb`
        INSERT INTO highlights (id, title, video_url, video_id, platform, published_at, thumbnail, 
                                thumbnails, view_count, duration, is_pinned, created_at)
        VALUES (${highlight.id}, ${highlight.title}, ${highlight.video_url}, ${highlight.video_id}, 
                ${highlight.platform}, ${highlight.published_at}, ${highlight.thumbnail}, 
                ${highlight.thumbnails}, ${highlight.view_count}, ${highlight.duration}, 
                ${highlight.is_pinned}, ${highlight.created_at})
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          video_url = EXCLUDED.video_url,
          thumbnail = EXCLUDED.thumbnail,
          thumbnails = EXCLUDED.thumbnails,
          is_pinned = EXCLUDED.is_pinned
      `;
    }
    console.log(`✅ Copied ${highlights.length} highlights\n`);

    console.log('🎉 SUCCESS! All data copied to production.');
    console.log('\n✅ Your production site now has:');
    console.log(`   - ${people.filter(p => p.role === 'HOST').length} hosts`);
    console.log(`   - ${people.filter(p => p.role === 'GUEST').length} guests`);
    console.log(`   - ${episodes.length} episodes`);
    console.log(`   - ${highlights.length} highlights`);
    console.log('\nVisit inthepocketlive.com to see your site!');

  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }

  process.exit(0);
}

syncToProduction();

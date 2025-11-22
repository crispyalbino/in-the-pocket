# Database Synchronization Guide

## Overview

The application uses a **dual-database architecture** where:
- **Development database** (DEV_DATABASE_URL) is the source of truth
- **Production database** (PROD_DATABASE_URL) is synchronized from development when publishing

This ensures a clean separation between development and production environments while maintaining data consistency.

## Environment Variables

### Required Environment Variables

You need to set the following environment variables in Replit:

#### Development Environment
```
DEV_DATABASE_URL=postgresql://user:pass@host/database
```

#### Production Environment  
```
PROD_DATABASE_URL=postgresql://user:pass@host/database
```

### Setting Environment Variables in Replit

1. Click on the "Secrets" tab (🔒 icon) in the left sidebar
2. Add both `DEV_DATABASE_URL` and `PROD_DATABASE_URL`
3. Each should point to a different database

> **Important**: DEV_DATABASE_URL and PROD_DATABASE_URL must be different!

## How Database Selection Works

The application automatically connects to the correct database based on the environment:

- **In development** (`NODE_ENV=development`): Connects to `DEV_DATABASE_URL`
- **In production** (`NODE_ENV=production`): Connects to `PROD_DATABASE_URL`

## What Gets Synced

### Content Tables (SYNCED)
The following content tables are synchronized from development to production:

- ✅ `people` - Hosts and guests
- ✅ `sponsors` - Sponsor information
- ✅ `show_events` - Scheduled live events
- ✅ `episodes` - Episode metadata
- ✅ `highlights` - Featured clips
- ✅ `episode_hosts` - Episode-host relationships
- ✅ `episode_guests` - Episode-guest relationships
- ✅ `event_guests` - Event-guest relationships
- ✅ `settings` - Application settings
- ✅ `analytics_metrics` - Analytics data

### Production-Only Tables (NOT SYNCED)
The following tables are NEVER synchronized and remain production-only:

**User Authentication & Sessions:**
- ❌ `users` - User accounts
- ❌ `session` - User sessions
- ❌ `oauth_states` - OAuth tokens

**User-Generated Content:**
- ❌ `forum_categories` - Forum structure
- ❌ `forum_threads` - User-created threads
- ❌ `forum_posts` - User-created posts
- ❌ `reactions` - User reactions/likes
- ❌ `sponsorship_proposals` - Proposal documents (created by users)
- ❌ `contact_submissions` - Contact form submissions (user data)

## How to Sync Development to Production

### Method 1: Using the Admin Panel (Recommended)

1. Log in to **production** as an admin
2. Navigate to `/admin/dashboard`
3. Click the "Sync Dev to Prod" button (or navigate to `/api/admin/sync-all-dev-to-prod`)
4. Wait for the sync to complete
5. Review the sync summary

### Method 2: Using the Command Line

Run the sync script manually:

```bash
tsx scripts/sync-to-production.ts --force
```

The `--force` flag is required as a safety measure.

### Method 3: Automatic Sync on Publish (Future)

> **Note**: Currently requires manual triggering after publish.

To enable automatic sync on publish, you'll need to update the `.replit` file's deployment section:

```toml
[deployment]
deploymentTarget = "autoscale"
build = ["sh", "deploy.sh"]
run = ["npm", "run", "start"]
```

The `deploy.sh` script will:
1. Build the application
2. Automatically sync the database (if both URLs are set)

## Sync Process Details

The sync process:

1. ✅ Validates that both DEV_DATABASE_URL and PROD_DATABASE_URL are set
2. ✅ Validates that the URLs are different (prevents syncing to itself)
3. ✅ Connects to both databases
4. ✅ For each content table (in dependency order):
   - Truncates the production table (removes all data)
   - Copies all rows from development to production
5. ✅ Returns a detailed summary with row counts per table
6. ✅ Closes database connections

## Safety Features

- **Requires admin authentication** - Only admins can trigger sync via API
- **Requires --force flag** - CLI script requires explicit confirmation
- **Never touches user data** - User accounts, sessions, and forum posts remain untouched
- **Validates environment variables** - Ensures both URLs exist and are different
- **Transaction-safe** - Each table is synced independently
- **Detailed logging** - Full visibility into what was synced

## Troubleshooting

### Error: "DEV_DATABASE_URL must be set"
- Make sure you've added the `DEV_DATABASE_URL` environment variable
- Check that it's a valid PostgreSQL connection string

### Error: "PROD_DATABASE_URL must be set"
- Make sure you've added the `PROD_DATABASE_URL` environment variable
- Check that it's a valid PostgreSQL connection string

### Error: "DEV_DATABASE_URL and PROD_DATABASE_URL must be different"
- You cannot sync a database to itself
- Make sure the two URLs point to different databases

### Sync fails on specific tables
- Check the sync summary for which tables failed
- Review the error message for each failed table
- Common issues: foreign key constraints, missing columns, data type mismatches

## Best Practices

1. **Always test in development first** - Make changes in the development database
2. **Review before syncing** - Check that your development data is ready for production
3. **Sync during low-traffic periods** - Minimize user disruption
4. **Keep backups** - Have database backups before syncing
5. **Monitor after sync** - Check that production is functioning correctly

## Schema Migrations

Database schema changes (new tables, columns, etc.) should be applied to BOTH environments:

1. Update `shared/schema.ts` with the new schema
2. Run migrations on **development**: `npm run db:push`
3. Run migrations on **production**: `TARGET_ENV=production npm run db:push`
4. Then sync data: Use one of the sync methods above

## Questions?

If you encounter issues with database synchronization, check:
1. Environment variables are set correctly
2. Both databases are accessible
3. You have admin permissions (for API sync)
4. The development database has the data you want to sync

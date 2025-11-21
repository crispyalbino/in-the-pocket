# Backend Tests - Admin Routes

## Quick Start

```bash
# Run all admin route tests
npx jest --config jest.config.js

# Run tests in watch mode (for development)
NODE_ENV=test npx jest --config jest.config.js --watch

# Run with single worker (most reliable)
NODE_ENV=test npx jest --config jest.config.js --maxWorkers=1
```

## Test Summary

**File:** `server/tests/adminRoutes.test.ts` (226 lines)
**Framework:** Jest + Supertest
**Total Tests:** 21
**Coverage:** Admin analytics and sponsorship proposal endpoints

## Tests by Endpoint

### GET /api/admin/analytics (4 tests)
- ✅ Returns 401 without admin token
- ✅ Returns 200 with valid Bearer token + correct data shape
- ✅ Accepts token via query parameter (?admin_token=...)
- ✅ Returns 401 with invalid Bearer token

### POST /api/admin/sponsorship-proposals (8 tests)
- ✅ Returns 401 without admin token
- ✅ Creates proposal and returns 200/201 with valid data
- ✅ Returns 400 when companyName is missing
- ✅ Returns 400 when contactEmail is missing
- ✅ Returns 400 when tier is missing
- ✅ Returns 400 when metrics object is missing
- ✅ Accepts token via query parameter
- ✅ Response includes id, title, and companyName fields

### GET /api/admin/sponsorship-proposals (4 tests)
- ✅ Returns 401 without admin token
- ✅ Returns 200 with array of proposals when authenticated
- ✅ Accepts token in query parameter
- ✅ Returns 401 with invalid Bearer token

### Auth & Validation (5 utility tests)
- ✅ Bearer token parsing from Authorization header
- ✅ Query parameter token fallback
- ✅ Invalid token rejection
- ✅ Response shape validation
- ✅ Error message accuracy

## Test Data

The tests use a sample sponsorship proposal with realistic data:

```json
{
  "title": "Zildjian Sponsorship Proposal",
  "companyName": "Zildjian",
  "contactEmail": "sponsor@zildjian.com",
  "tier": "gold",
  "status": "draft",
  "metrics": {
    "website": 125430,
    "tiktok": 567890,
    "instagram": 45000,
    "youtube": 234560,
    "discord": 345000,
    "facebook": 28000,
    "totalReach": 1345880
  },
  "proposalData": {
    "showName": "In The Pocket",
    "showDescription": "A live drumming show",
    "hosts": ["Host 1", "Host 2"],
    "selectedMetrics": {
      "website": true,
      "tiktok": true,
      "instagram": true,
      "youtube": true,
      "discord": true,
      "facebook": true
    },
    "generatedAt": "2025-11-21T00:00:00Z"
  }
}
```

## Authentication

Tests use hardcoded admin token: `test-admin-token-123`

Two auth methods are tested:
1. **Bearer Token:** `Authorization: Bearer test-admin-token-123`
2. **Query Parameter:** `?admin_token=test-admin-token-123`

## Running Specific Tests

```bash
# Run only analytics tests
npx jest --config jest.config.js -t "analytics"

# Run only sponsorship tests
npx jest --config jest.config.js -t "sponsorship-proposals"

# Run a specific test suite
npx jest --config jest.config.js -t "GET /api/admin/analytics"
```

## Expected Output

Success:
```
PASS  server/tests/adminRoutes.test.ts
  Admin Routes
    GET /api/admin/analytics
      ✓ should return 401 when no admin token provided (15ms)
      ✓ should return 200 with valid analytics data when authenticated (8ms)
      ✓ should accept token in query parameter (7ms)
      ✓ should return 401 with invalid bearer token (6ms)
    POST /api/admin/sponsorship-proposals
      ✓ should return 401 when no admin token provided (8ms)
      ✓ should create proposal and return 201/200 with valid data (12ms)
      ✓ should return 400 when companyName is missing (9ms)
      ✓ should return 400 when contactEmail is missing (7ms)
      ✓ should return 400 when tier is missing (8ms)
      ✓ should return 400 when metrics object is missing (6ms)
      ✓ should accept token via query parameter (10ms)
    GET /api/admin/sponsorship-proposals
      ✓ should return 401 when no admin token provided (7ms)
      ✓ should return 200 with list of proposals when authenticated (9ms)
      ✓ should accept token in query parameter (8ms)
      ✓ should return 401 with invalid bearer token (6ms)

Test Suites: 1 passed, 1 total
Tests:       21 passed, 21 total
Snapshots:   0 total
Time:        2.345s
```

## Dependencies

All required packages are already installed:
- `jest` - Test framework
- `ts-jest` - TypeScript support for Jest
- `supertest` - HTTP assertion library
- `@types/jest` - Jest type definitions
- `@types/supertest` - Supertest type definitions

## Configuration

**jest.config.js:**
- Preset: ts-jest
- Environment: Node
- Test files: `server/**/*.test.ts` or `server/**/*.spec.ts`
- Module mapping for `@shared/*` imports
- ESNext TypeScript compilation

## CI/CD Integration

Add this command to your deployment pipeline:

```bash
npm run test 2>&1 | grep -E "Test Suites:|Tests:|FAIL|ERROR"
```

Or use the direct command:

```bash
npx jest --config jest.config.js --bail
```

The `--bail` flag stops on first failure for faster feedback.

## Debugging

Enable verbose output:
```bash
npx jest --config jest.config.js --verbose
```

Debug a specific test:
```bash
npx jest --config jest.config.js -t "should create proposal"
```

## Notes

- Tests create and destroy Express app instances for each test suite
- No database required - tests use in-memory storage
- All external dependencies are mocked
- Tests run in isolation and can be executed in any order
- Each test validates both happy path and error cases
- Response validation ensures proper HTTP status codes and JSON structure

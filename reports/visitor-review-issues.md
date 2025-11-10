# In The Pocket - Visitor Review Issues Report
**Date:** November 10, 2025  
**Review Type:** Comprehensive UX & QA Audit

## Issues Found

### Priority 1: Critical UX Issues

#### 1.1 Related Episodes Link to Non-Existent Episodes (CRITICAL)
- **Location:** Episode Detail page (`/episodes/:slug`)
- **Issue:** Related episodes section shows links to episodes that don't exist in database
- **Impact:** Users click related episode cards and get "Episode Not Found" error
- **Example:** Clicking related episode navigates to `/episodes/youtube-vM7Z-j7UpBY` which returns 404
- **Root Cause:** Episode data might be stale or VideoCard component receiving incorrect episode list
- **Fix Priority:** HIGH - breaks user navigation flow

#### 1.2 Missing sitemap.xml and robots.txt
- **Location:** `/public` directory
- **Issue:** No `sitemap.xml` or `robots.txt` files exist
- **Impact:** Poor SEO, search engines can't discover content efficiently
- **Fix Priority:** HIGH - critical for SEO

### Priority 2: Content & Navigation Issues

#### 2.1 Mobile Navigation Not Verified
- **Status:** Needs testing - hamburger menu, responsive behavior
- **Priority:** HIGH

#### 2.2 Watch Page Live Status
- **Status:** Needs review - verify clear on-air/off-air indicator
- **Priority:** HIGH

#### 2.3 Schedule Timezone Clarity
- **Status:** Needs review - ensure PST/EST clearly shown
- **Priority:** MEDIUM

### Priority 3: Accessibility Issues

#### 3.1 Image Alt Text Audit Needed
- **Status:** Needs systematic check across all pages
- **Priority:** MEDIUM

#### 3.2 Keyboard Navigation Testing
- **Status:** Needs verification
- **Priority:** MEDIUM

#### 3.3 Form Label Accessibility
- **Status:** Needs audit on Contact page
- **Priority:** MEDIUM

### Priority 4: Sponsor Page Issues

#### 4.1 Sponsor Stats Editable Check
- **Status:** Need to verify if stats (Average Viewers, Monthly Impressions, etc.) are editable via admin
- **Priority:** MEDIUM

#### 4.2 Download Sponsor Kit Button
- **Status:** Need to verify button exists and works
- **Priority:** MEDIUM

### Priority 5: Performance & Polish

#### 5.1 Performance Metrics
- **Status:** Need baseline metrics (load time, layout shift, lazy loading verification)
- **Priority:** LOW

#### 5.2 Brand Alignment
- **Status:** Need to verify drummer-centric theme vs generic feel
- **Priority:** LOW

## Testing Status

- ✅ Basic navigation verified
- ✅ Episode Detail page structure confirmed
- ⚠️ Related episodes bug found
- ❌ Full visitor flow not completed
- ❌ Mobile testing not completed
- ❌ Accessibility audit not completed
- ❌ Performance testing not completed

## Next Steps

1. Fix related episodes bug (CRITICAL)
2. Add sitemap.xml and robots.txt
3. Complete mobile navigation testing
4. Verify Watch page live status UX
5. Complete accessibility audit
6. Add performance diagnostics
7. Verify sponsor page completeness
8. Test message board functionality
9. Verify all conversion paths
10. Generate comprehensive site health report

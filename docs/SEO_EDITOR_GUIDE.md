# SEO workspace: quick guide

Use the **SEO workspace** to set search information for an existing website page. It changes the page's search title, description, canonical URL, search visibility, and—using the Focus phrase—the page URL. It does not change the visible page heading or page text.

## Before you start

- For local practice, use a test database. The local backend must not point to the live `vistar_cabs` database.
- SEO settings save immediately to the database used by the website you are editing. This form has no draft, schedule, or publish button.
- If you are editing the live website, check your changes carefully before saving.

## Step 1: choose the page

1. Sign in at `/vistar-console` and open **SEO workspace**.
2. Find the page in **SEO workbench: existing website URLs**.
3. Select **Choose for SEO edit** on that page. Use the arrow button to open the public page in another tab and read it first.
4. Check **Selected page**, **Selected page ID**, and **Existing page URL path** before typing. The page ID and original path are loaded automatically.

## Step 2: enter page information

### Worked example: Nashik city guide

Choose **Nashik city guide**. The form should load page ID `city:nashik` and URL `/cities/nashik` automatically. The sample below is a starting point; make sure every claim matches the page and is approved before using it on the live website.

1. **Focus phrase:** `Nashik city guide` (adds `/nashik-city-guide` in front of the existing path)
2. **URL preview:** check that it shows `/nashik-city-guide/cities/nashik`. It updates while you type. The homepage stays `/`.
3. **Related keywords:** `Nashik attractions, Nashik travel guide, Nashik local cab`. Separate phrases with commas; spaces within each phrase are kept. Related keywords do not change the URL.
4. **Search title:** `Nashik City Guide: Places to Visit and Travel Tips | Vistar Cabs`
5. **Canonical path:** leave blank to use the URL preview. Only enter another URL when an owner or developer has confirmed it is the correct canonical page.
6. **Search description:** `Explore Nashik attractions and local travel ideas. Find visitor information for the city and nearby places, then contact Vistar Cabs to plan your cab journey.`
7. **Page-specific SEO notes:** `Check attraction details, confirm visitor advice, and add links to relevant Nashik pages.`
8. **Mark noindex:** leave unchecked for a page that should be eligible for search. Check it only when the page is intentionally excluded from search.

Search titles around 60-70 characters and descriptions around 150-160 characters are useful guides. They are not guaranteed search-result lengths. The character counters help you review the text; write naturally and do not repeat keywords just to fill space.

## Step 3: save and check the public page

1. Select **Save SEO settings** once.
2. Wait for the success message and timestamp. Check that the page appears under **Saved SEO overrides** with the expected route and title.
3. Open the URL shown in **URL preview** in a new tab. The previous URL should redirect to the new URL. Refresh the new page.
4. Check the browser tab title. To check the full page metadata, press **Ctrl+U** and find `description`, `canonical`, and `robots`.
5. Confirm the title and description match your saved values, the canonical points to the intended page, and `noindex` appears only when you checked **Mark noindex**.

The public page should show the SEO values for the selected page only. Search-engine results may take time to change after the website HTML is correct.

## Remember these points

- Check the selected page ID and URL preview before saving. The Focus phrase becomes a lowercase, hyphenated prefix before the original path; for example, `/cities/nashik` becomes `/nashik-city-guide/cities/nashik`.
- Saving applies the new URL immediately. The previous URL redirects to the new one. If the Focus phrase is cleared, saving restores the original path and the previous URL redirects there. The homepage always stays `/`.
- A blank canonical uses the URL preview. Only enter a different approved Vistar Cabs URL when there is a clear reason.
- Focus phrases and related keywords are editorial inputs; they do not guarantee rankings. Related keywords are comma-separated and do not change the URL. SEO notes are private to the admin.
- Noindex affects search engines, not people visiting the page directly. Use it only when the page should not appear in search.

## Which section should I use?

- **Website content:** edit visible headings, introductions, sections, FAQs, and images. Existing page URLs stay fixed here. Preview, then save as draft, schedule, or publish where offered.
- **SEO workspace:** edit search metadata and the Focus phrase URL prefix for an existing page. Saving applies immediately; there is no separate publish step.
- **Blog posts:** create an article with a unique URL, summary, search title, description, cover image, alt text, and article text. Save as draft or publish; blogs do not have a schedule option.
- **Photo library:** upload an approved JPG, PNG, or WebP image up to 4 MB and write accurate alt text. The upload is saved immediately; use its image ID in content.
- **Customer feedback:** publish only a real quote and display name approved by the customer. Never invent a review or rating.
- **Promotional banners:** create an on-site offer. Draft, paused, and archived banners stay hidden; an active banner appears only within its dates. This section does not manage paid ads.

## If an error appears

Read the red message and correct the named field. The form should keep your values after a failed save. If it still fails, note the section, HTTP status, request ID, and time. Do not share passwords, cookies, access tokens, or customer data.

For local testing, confirm `http://localhost:5000/api/health` reports the test database before saving. A saved admin record is stored in that database; it is not uploaded to GitHub. GitHub is used for code changes.

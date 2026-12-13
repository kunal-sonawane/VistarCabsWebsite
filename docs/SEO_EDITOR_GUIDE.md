# SEO editor guide

The SEO editor account is for managing approved website content and search metadata. Sign in at `/vistar-console` with the SEO username and password configured in `backend/.env` as `SEO_ADMIN_USERNAME` and `SEO_ADMIN_PASSWORD`. Ask the owner to create or provide the account securely. Do not share credentials in the project ZIP.

## Find and edit an existing page

1. Sign in and open **Website content**.
2. Search by page name, city, airport or route. Use the page-type and status filters to narrow the list.
3. Choose **Edit content** for an existing built-in route or **Edit page** for a CMS page. Use **View** to open the public URL.
4. Check the page name and URL before editing. Existing built-in URLs and saved CMS slugs are fixed in this editor.
5. Update the supported title, introduction, sections, FAQs, image and alt text. Keep facts accurate and relevant to that specific page.
6. Preview, save as draft, schedule, or publish. After publishing, open the live page on desktop and mobile.

## Draft, publish, archive and restore

- **Draft:** save work for later review without making the changes public.
- **Preview:** inspect the editable content before saving or publishing. A content preview may not show the full live page layout.
- **Schedule:** set a future publishing time when the editor offers this option.
- **Publish:** make approved content visible on the website.
- **Archive:** remove a CMS page from public output or archive a content override. A built-in route remains available with its original coded template.
- **Revision history:** restore a prior saved version if a published change needs to be reversed.

## Create a page

Use **Create a page** in the page-management area. Choose a clear slug and write a unique page title, heading, introduction, sections and FAQs. Add a distinct meta title and description. Keep a new page in draft or noindex while it is being reviewed. Once a CMS slug is saved, it cannot be renamed here. Do not create duplicate or very thin pages for minor keyword variations.

## SEO settings

1. Open **SEO workspace** and choose a page from the existing-page directory. Check its name, stable page ID and fixed route; the Home page route is `/`. Use the external-link arrow to open that public route. The route cannot be edited in this workspace.
2. Enter a distinct search title and description for the selected page. Around 60–70 title characters and 150–160 description characters are useful editorial guides, not ranking scores or guaranteed snippet lengths. Focus phrase, related keywords and page-specific notes are private planning aids; they are not public text or ranking switches.
3. Leave **Canonical path** blank to use the selected page route, or enter a relative route path or HTTPS URL on the approved Vistar Cabs domain.
4. Check **Mark noindex** only when the page should be excluded from search. Checked saves `noindex: true`; unchecked saves `noindex: false`. The selected page's saved setting is loaded when you choose it. New content pages default to indexable; existing saved values are not changed in bulk.
5. Select **Save SEO settings**. A successful save shows a timestamp and updates the record under **Saved SEO overrides**. If no record exists yet, the form starts blank and the page keeps its existing fallback metadata until you save an override. A rejected save keeps the form values and shows field errors, HTTP status, error code and request ID.

Search title, description, canonical and noindex affect the public page's HTML metadata. They do not change the visible headline, introduction, sections or FAQs; use **Website content** for those edits. Private SEO notes and keyword-planning fields are not sent to the public page. Open the same URL after saving and inspect the page title, description, canonical link and robots value. A saved SEO change applies to the website environment whose database you edited; Google may take time to revisit the page.

SEO settings use the existing `PUT /api/admin/seo` endpoint and are stored by stable page ID as well as the route path for public lookup. The public page reads the saved title, description, canonical and robots setting when it renders. Private SEO notes are limited to the authenticated admin API and are not returned by the public SEO endpoint.

If the admin session expires while saving, a sign-in prompt appears over the open workspace. Your form remains open, and the submitted save is retried once after you sign in successfully. An unsaved SEO draft is also kept in the current browser tab and restored after a refresh. Empty successful admin GET responses are retried once; if the response is still empty, the error includes a request ID for tracing. Share that ID, the page path and timestamp with the developer. Do not share passwords, cookies, tokens, customer data or raw request payloads. Metadata does not guarantee indexing, rankings or traffic. Do not change indexing settings in bulk without owner approval.

## Test the SEO workspace locally

Use a dedicated local or test database before testing saves. The backend must not point at the production `vistar_cabs` database for a local demo; SEO saves write to the database. Keep production credentials private and do not paste them into Git or chat.

1. Configure `backend/.env` to use the isolated test database and local admin credentials.
2. In one Git Bash terminal, change to `backend` and run `npm run dev`. In a second terminal, change to `frontend` and run `npm run dev`.
3. Confirm `http://localhost:5000/api/health` reports `"ok":true` and `"storage":"mongodb"`. Then open `http://localhost:3000/vistar-console` and sign in with the local SEO editor account.
4. Open **SEO workspace**, choose **Home page**, and confirm the form shows page ID `home` and route `/`. Add clearly labelled test metadata and save. Confirm the success notice and the corresponding row under **Saved SEO overrides**.
5. Open the public Home page in another tab. Check the document title and inspect the page source or browser developer tools for the meta description, canonical link and robots metadata. Search metadata changes the document head; visible headings and body text are edited separately under **Website content**.
6. In the isolated test database only, toggle **Mark noindex**, save, and verify the robots metadata includes `noindex`. Uncheck it and save again to restore indexable metadata. Do not use a production page for this indexing test.
7. Try a deliberately invalid title or description and confirm the field error appears without clearing the form. If an empty-body error repeats, note the request ID, path and timestamp and compare it with the backend log.

The browser checks in `frontend/tests/e2e/admin-session.spec.ts` use mock API responses to verify session recovery, SEO field retention, the page registry, saved noindex loading and the one-time retry for an empty GET. Those checks do not write to MongoDB; the local database steps above verify real save-and-render behavior.

## Images, feedback and campaigns

- Upload only approved, optimized images. Add descriptive alt text that explains the image in context.
- Publish customer feedback only when the quote and display name are genuine and the customer has approved public use. Never create sample reviews or ratings.
- On-site campaign banners need accurate copy, destination link and active dates. This tool does not launch Google or social-media ad campaigns.

## Editorial checklist

- The content answers a real visitor question and is specific to the page.
- Names, places, travel facts, dates, contact details and service claims are checked with the owner or a reliable source.
- Page title, description, heading and canonical path are appropriate and not copied from another page.
- Images have permission for use and accurate alt text; internal links open the intended page.
- The page was previewed, saved with the intended status, and checked after publishing on phone and desktop.

## Access limits

The SEO role manages supported page content, SEO metadata, media, approved feedback and public site settings. It cannot change arbitrary code or CSS, redesign templates, change existing URLs, set redirects, alter server or database configuration, deploy the website, manage customer enquiries or access external advertising accounts. Ask the owner or developer when a change needs those permissions.

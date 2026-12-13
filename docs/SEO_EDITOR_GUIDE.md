# SEO editor guide

The SEO editor account is for managing approved website content and search metadata. Sign in at `/vistar-console` with the SEO username and password configured in `backend/.env` as `SEO_ADMIN_USERNAME` and `SEO_ADMIN_PASSWORD`. Ask the owner to create or provide the account securely. Do not share credentials in the project ZIP.

## Find and edit an existing page

1. Sign in and open **Website Pages**.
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

1. Open **SEO workspace** and choose a page from the existing-page directory. The selected page name, stable page ID and route are loaded from the directory; the route is read-only here. The Home page route is `/`.
2. Enter a distinct search title, description, focus phrase and related keywords. Related keywords are stored as a list. The title and description counters are editorial guidance; longer reasonable text is accepted within the safety limits.
3. Leave **Canonical path** blank to use the selected page route, or enter a route path or HTTPS URL on the approved Vistar Cabs domain.
4. Check **Mark noindex** only when that page should be hidden from search. Checked is saved as `noindex: true`; unchecked is saved as `noindex: false`. The selected page's stored value is loaded when you choose it. New content pages default to indexable; existing saved values are not changed in bulk.
5. Select **Save SEO settings**. A successful save shows a timestamp and reloads the saved record. A rejected save keeps the entered values and shows the field errors, HTTP status, error code and request ID. Share the request ID and timestamp with the developer; do not share cookies, tokens or the raw request payload.

SEO settings use the existing `PUT /api/admin/seo` endpoint and are stored by stable page ID as well as the route path for public lookup. The public page reads the saved title, description, canonical and robots setting when it renders. Private SEO notes are limited to the authenticated admin API and are not returned by the public SEO endpoint.

If the admin session expires while saving, a sign-in prompt appears over the open workspace. Your form remains open, and the submitted save is retried once after you sign in successfully. An unsaved SEO draft is also kept in the current browser tab and restored after a refresh. Metadata is a guide for search engines; it does not guarantee indexing, rankings or traffic. Do not change indexing settings in bulk without owner approval.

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

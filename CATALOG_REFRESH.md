# Catalog refresh

Open the current Sites source before every run. Preserve .openai/hosting.json and the current audience.

The financial source of truth is dist/catalog-status.json: pricing. Preserve the jewelry/watch price cap in dist/app.js, all selected lead photographs, titles, aliases, manual or override fields, and explicit quote-on-request rules (including Rhode). Never recalculate a price that differs from the current automatic formula.

Import into fresh source-snapshots first. Existing importers may reuse cached files and may replace collections, so do not run their final assembly/write functions against the live catalog. Use a fresh checkout or fresh cache; safe-refresh-catalog.mjs requires --since=<run-start-ISO> and rejects older observations.

Run the existing category importers, Burberry detail importer and exact product page checker. Stage observations, then merge with safe-refresh-catalog.mjs. The product checker output must be complete and stored as source-snapshots/page-observations-complete.jsonl. If interrupted, do not silently treat a partial file as complete.

Match collection + full source article/variant ID, never product name. Do not infer unavailability from 403, 404, redirects, parse failures or absence from a category. Keep unverified rows and their original dates unchanged. New items require official source identity, EUR price and source photos. Retain all existing records, exact IDs and aliases; quarantine mass stock loss.

Review dist/catalog-refresh-report.json and diff, verify no IDs were lost or duplicated, financial configuration and unverified dates are unchanged, and all changed prices follow the retained formula. Publish through Sites to the same project/audience. A recurring refresh remains partial when sources or product fields cannot be verified.

## Curated eyewear

The `finds` collection contains 14 curated eyewear offers. Refresh each exact source URL including model, colour and lens size. Prices follow the existing catalog formula without delivery; `deliveryEur: 30` is separate. Preserve quote-on-request for Gucci and Balenciaga until Spanish shipping is confirmed. Source local photos in `dist/finds/` are intentional. Never overwrite this collection with a brand importer.

## D&G stock limitation

The public SkipQ product pages expose listed size buttons, variant SKUs and prices, but only an Add to Wishlist action and no inventory quantities or explicit stock status. Synchronize source-listed sizes/variants, recording `sourceVariantsCheckedAt` and `availabilityMode: listed-in-source-catalog`. Do not turn a listed size into a claim of confirmed physical stock, or infer out-of-stock from a failed request.

Before every deployment, run `node scripts/version-static-assets.mjs` to refresh content-hashed JS/CSS references and prevent stale browser assets. Keep original JS/CSS files as the editable sources.

Burberry cosmetics: keep shades grouped by cosmetic family, using scripts/catalog-models.mjs. Runtime grouping also handles fresh imports. Preserve individual shade IDs, prices and photos for product detail and cart.

Cosmetics grouping audit: Rhode already stores shades in variants. LV shades group by cosmeticFamilyKey (preserve refill/full product and matte/satin distinctions); sourceColor provides the exact shade label. LYA009 is a refill, confirmed on the official LV product page. D&G MAKEUP entries have distinct model codes and no shade/family metadata, so do not merge by generic MAKEUP name alone.

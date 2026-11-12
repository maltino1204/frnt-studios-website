-- =============================================================================
-- SOMA 0013 — Unslop pass: captions end without a full stop (client decision 2026-11-12)
--
-- brand/BRAND_VOICE.md § 4: headings, labels, buttons and captions that are one sentence or a fragment end
-- without a full stop; paragraphs and two-sentence claims keep theirs. The category tagline is the caption
-- under each category name (landing index, category cards, discovery tiles), so it drops the stop.
-- Only rows that still hold the seeded wording change, so taglines an admin has edited stay untouched.
-- 0010 stays as applied. Mirrors scripts/db/lib/base-seed-data.ts.
-- =============================================================================

update public.categories set tagline = 'Klassisch, Aromaöl, Hot Stone' where slug = 'massage' and tagline = 'Klassisch, Aromaöl, Hot Stone.';
update public.categories set tagline = 'Von klassisch mit Lack bis Gel' where slug = 'manikuere' and tagline = 'Von klassisch mit Lack bis Gel.';
update public.categories set tagline = 'Kosmetische Fußpflege im eigenen Sessel' where slug = 'pedikuere' and tagline = 'Kosmetische Fußpflege im eigenen Sessel.';
update public.categories set tagline = 'Gesichtsbehandlungen und Waxing' where slug = 'kosmetik' and tagline = 'Gesichtsbehandlungen und Waxing.';
update public.categories set tagline = 'Für Büro, Abend und Hochzeit' where slug = 'make-up' and tagline = 'Für Büro, Abend und Hochzeit.';
update public.categories set tagline = 'Föhnen, Schnitt, Hochsteckfrisur' where slug = 'haare-styling' and tagline = 'Föhnen, Schnitt, Hochsteckfrisur.';
update public.categories set tagline = 'Lifting, Lamination, Verlängerung' where slug = 'brows-lashes' and tagline = 'Lifting, Lamination, Verlängerung.';

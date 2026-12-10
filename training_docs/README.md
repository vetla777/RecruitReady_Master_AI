# Bundled Training Documents (Primary RAG Knowledge Base)

Place your 3 US IT recruitment training manuals inside this directory before pushing to GitHub and deploying to Render or Koyeb.

Supported formats:
- `.pdf`
- `.docx`
- `.doc`
- `.pptx`
- `.ppt`

Recommended naming so Slots 1, 2, and 3 stay in exact order:
1. `1_us_it_staffing_foundations.pdf`
2. `2_visas_tax_and_compliance.docx`
3. `3_technical_stacks_and_boolean.pptx`

How it works:
- Whenever StaffCraft Academy starts on Render, Koyeb, or locally, the server automatically extracts text from every supported file in `/training_docs/`, divides each page or slide into searchable sections, and populates Primary Slots 1–3 in the Knowledge Base.
- Because free-tier hosting resets temporary runtime disk uploads on container restarts or redeploys, files committed to `/training_docs/` remain permanently available after every cold start.

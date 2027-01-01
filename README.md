# The Mathematics of Modern AI

**A 14-Module Graduate Course — Revised Edition (January 2027 · Offline PWA Ready)**  
*Dr. Edward H. Ghafari*

A flagship interactive graduate textbook reader matching `SEAS 6505` and *Principles of Cybersecurity in the Age of Agentic AI*, featuring **14 modules across 4 parts**, **70 interactive graded MCQs**, **56 collapsible KaTeX worked solutions**, **14 standalone Python/Google Colab labs**, **5 in-browser AI-math engineering tools**, **14 embedded module video overviews** ([playlist](https://www.youtube.com/playlist?list=PLQQE702OTj98)), **107 In Plain English guides**, **15 Nano Banana editorial infographics**, **GWID-Parameterized Homework Pack (HW1–HW8)**, **Capstone Model-Report Audit Dossier**, **Master Formula Cheat Sheet**, and an updated **2027 Full Course PDF** with clickable YouTube and 14-Lab Colab links.

## Live Site

- **GitHub Pages (Installable Offline PWA):** https://edghafari.github.io/mathematics-of-modern-ai-reader/

## What's Included

- **14 Modules + Capstone + Sources (Verified through Dec 2026 / Jan 2027):** Covers High-Dim Embeddings & SAEs, LoRA/rsLoRA/DoRA, Sinkhorn/mHC Spectral Stability, SVD/MLA/Newton–Schulz, Attention Graphs & FlashAttention, BF16/NVFP4 Precision, VJP Backprop, AdamW vs. Muon, Bayes & Top-$p$, Forward vs. Reverse KL, Transformer KV-Cache/RoPE/MoE, Flow Matching/MeanFlow, DPO/GRPO/RLVR, and Paired Bootstrap & Conformal Prediction.
- **5 In-Browser Interactive AI-Math Engineering Tools:**
  - **AI-Math Visualizer Studio (`visualizers.html`):** Live interactive sliders & plots for High-Dim Cosine Concentration, Softmax Temperature/Top-$p$, Transformer KV-Cache & LoRA Memory, Forward vs. Reverse KL, and Paired Eval Significance.
  - **Capstone Model-Report Auditor (`auditor.html`):** Audit frontier Dense, MoE/MLA, RLVR, or NVFP4 technical reports and export Markdown/JSON audit dossiers.
  - **Timed Quantitative Mastery Exam (`exam.html`):** Randomized timed drills (15–50 questions) drawn from all 70 KaTeX MCQs with Part I–IV scorecards.
  - **100-Card KaTeX Flashcard Studio (`flashcards.html`):** Spaced-repetition deck covering 40 Core Formulas, 35 Frontier 2026–2027 Mechanisms, and 25 Common Pitfalls.
  - **Math → Frontier AI Coverage Matrix (`map.html`):** Filterable knowledge graph linking every mathematical foundation directly to frontier mechanisms, Colab labs, videos, and visualizers.
  - **Printable Course Mastery Certificate:** Built into `#mastery-dashboard` on `index.html`.
- **14 Verified Python / Google Colab Math Labs (`notebooks/`):** Standalone zero-API-key notebooks (`Lab 01`–`Lab 14`) bundled in `Math_of_Modern_AI_Labs.zip` and continuously verified by `.github/workflows/ci-quality.yml`.
- **Printable Study Pack PDFs (`src/assets/`):**
  - Updated Full Course PDF (`The_Mathematics_of_Modern_AI_2026_Revised.pdf`) with clickable YouTube & 14-Lab Colab Index + **Custom PDF Builder** (`pdf-builder.html`)
  - 2-Page Master Formula & Frontier-AI Cheat Sheet (`Math_of_Modern_AI_Formula_Cheat_Sheet.pdf`)
  - 1-Page Landscape Course Schedule & Lab Matrix (`Math_of_Modern_AI_Course_Schedule_2027.pdf`)
  - GWID-Parameterized Homework Pack HW1–HW8 (`Math_of_Modern_AI_Homework_Pack_HW1_to_HW8.pdf`)
  - Capstone Model-Report Audit Dossier (`Math_of_Modern_AI_Capstone_Audit_Dossier.pdf`)

## Local Build & Verification

```bash
npm run build
python3 scripts/verify_ci.py
npm run serve
```

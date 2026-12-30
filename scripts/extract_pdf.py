#!/usr/bin/env python3
"""
Extract Mathematics_of_Modern_AI_Course.pdf into structured JSON (src/data/course.json),
copy Cover + all 15 Nano Banana figures, apply 16 mathematical/citation fixes,
and attach December 2026 KaTeX mathematical update cards to each module.
"""
import glob, html, json, math, os, re, shutil, pymupdf
from PIL import Image

ART = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/d7e4f220-8ea2-4d00-8305-886ae7f8475e"
PDF = "/home/antigravity/upload/2613a265-7083-4d86-9e43-d4870043c89e/Mathematics_of_Modern_AI_Course.pdf"
REPO = "/home/antigravity/edghafari/mathematics-of-modern-ai-reader"
FIG_DIR = f"{REPO}/src/assets/figures"
os.makedirs(FIG_DIR, exist_ok=True)

def latest(pattern):
    m = sorted(glob.glob(f"{ART}/{pattern}"))
    assert m, f"Missing {pattern}"
    return m[-1]

# 1. Copy Cover Option (optimized 1200x1800 JPEG) + all 15 Nano Banana Figures (1600px JPEG)
with Image.open(f"{ART}/math_ai_cover_final.png") as im:
    im = im.convert("RGB")
    im.thumbnail((1200, 1800), Image.Resampling.LANCZOS)
    im.save(f"{REPO}/src/assets/cover.jpg", "JPEG", quality=92, optimize=True, progressive=True)

FIG_MAP = {
    "mod01": ("fig_01_highdim_cosine.jpg", latest("math_nb_fig01_highdim_cosine_*.jpg"),
              "Figure 1.1. High-dimensional geometry: cosine similarity of 4,000 random vector pairs in 3D, 100D, and 4,096D. The spread shrinks strictly as 1/√d, enabling superposition."),
    "mod02": ("fig_02_lora_linear.jpg", latest("math_nb_new11_mod02_lora_*.jpg"),
              "Figure 2.1. Low-Rank Adaptation (LoRA): updating a frozen d × d weight matrix via a rank-r bottleneck h = Wx + (α/r)BAx with only 0.78% trainable parameters."),
    "mod03": ("fig_03_sinkhorn_mhc.jpg", latest("math_nb_fig02_sinkhorn_mhc_*.jpg"),
              "Figure 3.1. Depth stability across 60 residual layers: unconstrained mixing explodes to 8.2 × 10¹⁰, whereas doubly stochastic Sinkhorn projection (mHC) holds gain at exactly 1.000."),
    "mod04": ("fig_04_svd_scree.jpg", latest("math_nb_fig03_svd_scree_*.jpg"),
              "Figure 4.1. Singular Value Decomposition (SVD) scree plot: five real signal directions capture 98.7% of total energy, compressing 12,000 entries down to 1,305 (9.2× smaller)."),
    "mod05": ("fig_05_attention_graph.jpg", latest("math_nb_new12_mod05_attention_graph_*.jpg"),
              "Figure 5.1. Attention as a graph across 1,000,000 tokens: dense causal attention (5.00 × 10¹¹ edges) vs. sliding window (4.09 × 10⁹ edges, 122× fewer) vs. sparse hybrid & GraphRAG."),
    "mod06": ("fig_06_softmax_temp.jpg", latest("math_nb_fig04_softmax_temp_*.jpg"),
              "Figure 6.1. Softmax temperature scaling on logits (2, 1, 0): lower temperature T = 0.5 sharpens probability onto the top token (0.867), while T = 2.0 flattens toward uniform (0.506)."),
    "mod07": ("fig_07_backprop_vjp.jpg", latest("math_nb_new13_mod07_backprop_vjp_*.jpg"),
              "Figure 7.1. Reverse-mode automatic differentiation: one forward pass caches activations, and one backward VJP sweep computes every parameter gradient in O(1) passes."),
    "mod08": ("fig_08_opt_valley.jpg", latest("math_nb_fig05_opt_valley_*.jpg"),
              "Figure 8.1. Optimization in an ill-conditioned valley (κ = 50, starting from x₀ = (10, 1)): gradient descent stalls, Adam oscillates, and momentum converges cleanly to 0.00012."),
    "mod09": ("fig_09_bayes_mc.jpg", latest("math_nb_new14_mod09_bayes_mc_*.jpg"),
              "Figure 9.1. Bayesian updating under a 1% base rate (16.1% after one alert → 78.5% after two conditionally independent alerts), Monte Carlo π estimation, and 50-step agent reliability."),
    "mod10": ("fig_10_kl_directions.jpg", latest("math_nb_fig06_kl_directions_*.jpg"),
              "Figure 10.1. Asymmetry of KL divergence on a bimodal teacher: forward KL is mode-covering (placing mass in the empty middle), while reverse KL is mode-seeking (committing sharply to one mode)."),
    "mod11": ("fig_11_transformer_kv.jpg", latest("math_nb_new09_transformer_kv_*.jpg"),
              "Figure 11.1. Modern Transformer KV-cache memory across 80 layers and 128K context: MHA (336 GB / 312.5 GiB) vs. GQA (42 GB / 39.1 GiB) vs. Multi-Head Latent Attention (~4–8 GB)."),
    "mod12": ("fig_12_flow_matching.jpg", latest("math_nb_fig07_flow_matching_*.jpg"),
              "Figure 12.1. Flow matching from Gaussian noise (t = 0) to bimodal data at ±2 (t = 1): 1-step Euler averages both modes to 0 (0% in cluster), while MeanFlow learns average velocity for 100% 1-step accuracy."),
    "mod13": ("fig_13_posttraining_rlvr.jpg", latest("math_nb_new10_posttraining_rlvr_*.jpg"),
              "Figure 13.1. Post-training for reasoning with GRPO and RLVR: critic-free group-relative advantage over verifiable rollouts anchored by a reference KL penalty."),
    "mod14": ("fig_14_paired_eval.jpg", latest("math_nb_fig08_paired_eval_*.jpg"),
              "Figure 14.1. Statistical power in AI evaluation: pairing models on the same questions cuts the sample size needed to detect a 3-point gap by 3.5× (778 paired vs. 2,731 unpaired)."),
    "capstone": ("fig_15_capstone_audit.jpg", latest("math_nb_new15_capstone_audit_*.jpg"),
                 "Figure 15.1. Capstone audit checklist: mapping six core claims in a frontier model technical report directly back to the course mathematics."),
}

for slug, (out_name, src_jpg, _) in FIG_MAP.items():
    with Image.open(src_jpg) as im:
        im = im.convert("RGB")
        if im.width > 1600:
            im = im.resize((1600, int(round(im.height * (1600.0 / im.width)))), Image.Resampling.LANCZOS)
        im.save(os.path.join(FIG_DIR, out_name), "JPEG", quality=90, optimize=True, progressive=True)

# 2. Extract structured modules from PDF using TOC page ranges
doc = pymupdf.open(PDF)
toc = doc.get_toc()  # [(lvl, title, start_page_1based), ...]

UNITS = [
    {"id": "part1", "num": "I",   "title": "Linear Algebra & Graph Geometry",          "modules": ["mod01", "mod02", "mod03", "mod04", "mod05"]},
    {"id": "part2", "num": "II",  "title": "Calculus, Precision & Optimization",       "modules": ["mod06", "mod07", "mod08"]},
    {"id": "part3", "num": "III", "title": "Probability & Information Theory",         "modules": ["mod09", "mod10"]},
    {"id": "part4", "num": "IV",  "title": "Frontier Architectures, RL & Evaluation",  "modules": ["mod11", "mod12", "mod13", "mod14"]},
]

# Surgical text fixes (applied cleanly to extracted paragraphs)
TEXT_FIXES = [
    ("in 16-bit floating point, 2048 + 1 returns 2048.",
     "in IEEE FP16 (E5M10), 2048 + 1 returns 2048—and in BF16 (E8M7), which trades mantissa bits for wider exponent range, precision breaks down even earlier at 256 + 1 = 256."),
    ("with spread about 1/√d.",
     "with exact standard deviation 1/√d on the unit sphere (for nonzero vectors x, y ≠ 0)."),
    ("Volume scaling factor.",
     "Signed volume scaling factor (|det(A)| scales volume; the sign encodes orientation)."),
    ("A second, independent detector that also fires raises this to 78.5%.",
     "A second detector that is conditionally independent given the true class and also fires raises this to 78.5%."),
    ("128,000 tokens and 2 bytes per number, that is 336 GB",
     "128,000 tokens and 2 bytes per number, that is 336 GB decimal (312.5 GiB in binary GPU VRAM)"),
    ("needs 42 GB.",
     "needs 42 GB decimal (39.1 GiB binary)."),
    ("Singular values are 3, 4, 0.",
     "Singular values are 4, 3, 0."),
    ("A dot product of two random d-dimensional vectors has standard deviation",
     "A dot product of two independent d-dimensional vectors with zero-mean, unit-variance entries has standard deviation"),
]

# High-value December 2026 Mathematical Update cards (with KaTeX display math!)
DEC_2026_UPDATES = {
    "mod01": {
        "title": "December 2026 Update: Multi-Vector Retrieval, Quantized Embeddings & SAEs",
        "html": (
            "<p>Because single-vector retrieval hits the dimension-bounded LIMIT ceiling, production 2026 search stacks pair dense vectors with "
            "<strong>multi-vector late interaction</strong> (ColBERT MaxSim: $$\\text{MaxSim}(Q, D) = \\sum_{i \\in Q} \\max_{j \\in D} q_i^\\top d_j$$) "
            "and <strong>binary / int8 quantized embeddings</strong> (Hamming distance / RaBitQ) to cut memory by 8–32×. "
            "To unpack <em>superposition</em> in neural representations, mechanistic interpretability trains <strong>Sparse Autoencoders (SAEs)</strong> "
            "that map $d$-dimensional activations into an overcomplete $m \\gg d$ sparse feature dictionary.</p>"
        ),
    },
    "mod02": {
        "title": "December 2026 Update: Generalized LoRA, rsLoRA, DoRA & Roofline Arithmetic Intensity",
        "html": (
            "<p>For any rectangular weight matrix $W \\in \\mathbb{R}^{m \\times n}$, Low-Rank Adaptation writes "
            "$$W' = W + \\frac{\\alpha}{r} B A, \\quad B \\in \\mathbb{R}^{m \\times r},\\; A \\in \\mathbb{R}^{r \\times n}$$ "
            "with $B = 0$ at initialization so $\\Delta W = 0$ at step 0, training $(m+n)r$ parameters. "
            "Modern variants include <strong>rsLoRA</strong> (scaling by $\\alpha/\\sqrt{r}$ for stable higher ranks), "
            "<strong>DoRA</strong> (decoupling weight magnitude from direction), and <strong>QLoRA</strong> (4-bit frozen base weights). "
            "On GPUs, prefill (large-batch GEMM) is <em>compute-bound</em>, whereas autoregressive decode (batch-1 GEMV) is <em>memory-bandwidth-bound</em>.</p>"
        ),
    },
    "mod03": {
        "title": "December 2026 Update: Non-Normal Transient Growth & State-Space Recurrences",
        "html": (
            "<p>A non-normal matrix can amplify signals dramatically in one step even when every eigenvalue satisfies $|\\lambda_i| < 1$. "
            "For example, $A = \\begin{pmatrix} 0.5 & 10 \\\\ 0 & 0.5 \\end{pmatrix}$ has both eigenvalues equal to $0.5$, yet its largest singular value is $\\sigma_1 \\approx 10.02$ "
            "(amplifying unit vectors by $10\\times$ in a single layer). The same spectral-radius stability condition $|\\lambda_i(\\bar{A})| \\le 1$ governs "
            "<strong>State-Space Models (Mamba-2 / Mamba-3)</strong> via discretized recurrences $h_t = \\bar{A}_t h_{t-1} + \\bar{B}_t x_t$.</p>"
        ),
    },
    "mod04": {
        "title": "December 2026 Update: Quintic Newton–Schulz (Muon) & Activation-Aware SVD",
        "html": (
            "<p>For rectangular $m \\times n$ or rank-$r$ matrices, the polar factor $U_r V_r^\\top$ is <em>semi-orthogonal</em> (orthonormal rows or columns), "
            "and cubic Newton–Schulz converges on $(0, \\sqrt{3})$. In practice, <strong>Muon</strong> runs <strong>5 steps of a tuned quintic polynomial</strong> "
            "$X \\leftarrow a X + b(XX^\\top)X + c(XX^\\top)^2 X$ in BF16 (with $a=3.4445, b=-4.7750, c=2.0315$). "
            "For model compression, <strong>SVD-LLM</strong> minimizes activation-weighted error $\\|WX - \\hat{W}X\\|_F$ rather than unweighted $\\|W - \\hat{W}\\|_F$, "
            "and <strong>PiSSA</strong> initializes LoRA adapters from the principal singular vectors.</p>"
        ),
    },
    "mod05": {
        "title": "December 2026 Update: Unordered Laplacian Sum, GraphRAG & Rank Collapse",
        "html": (
            "<p>For an undirected graph, the quadratic form sums over <em>unordered</em> edges: "
            "$$x^\\top L x = \\sum_{\\{i,j\\} \\in E} (x_i - x_j)^2 = \\frac{1}{2}\\sum_{i,j} A_{ij}(x_i - x_j)^2.$$ "
            "Random walks $D^{-1}A$ converge to a unique stationary distribution only when the graph is <strong>connected and aperiodic</strong> (hence PageRank's teleportation damping). "
            "In 2026 systems, spectral/Leiden community clustering powers <strong>GraphRAG</strong>, while residual connections and LayerNorm/RMSNorm prevent repeated attention layers $A^k V$ from suffering <em>oversmoothing / rank collapse</em>.</p>"
        ),
    },
    "mod06": {
        "title": "December 2026 Update: Numerical Precision Formats, Online Softmax, SwiGLU & RMSNorm",
        "html": (
            "<div class='table-scroll'><table class='reader-table'>"
            "<thead><tr><th>Format</th><th>Bits (Exp / Mant)</th><th>Block Scale</th><th>x + 1 == x at</th><th>Primary Role (2026)</th></tr></thead>"
            "<tbody>"
            "<tr><td><strong>FP32</strong></td><td>8 / 23</td><td>None</td><td>16,777,216</td><td>Master weights &amp; optimizer states</td></tr>"
            "<tr><td><strong>BF16</strong></td><td>8 / 7</td><td>None</td><td><strong>256</strong></td><td>Standard training activations &amp; gradients</td></tr>"
            "<tr><td><strong>FP16</strong></td><td>5 / 10</td><td>None</td><td><strong>2,048</strong></td><td>Inference &amp; legacy mixed precision</td></tr>"
            "<tr><td><strong>FP8 (E4M3 / E5M2)</strong></td><td>4/3 or 5/2</td><td>Per-tensor/block</td><td>16 / 8</td><td>Frontier pretraining (DeepSeek-V3)</td></tr>"
            "<tr><td><strong>MXFP4 / NVFP4</strong></td><td>2 / 1 (E2M1)</td><td>32 (E8M0) / 16 (E4M3)</td><td>4</td><td>4-bit Blackwell pretraining &amp; QAT</td></tr>"
            "</tbody></table></div>"
            "<p><strong>Online Softmax (FlashAttention):</strong> By maintaining a running maximum $m_i$ and rescaled normalizer $\\ell_i$ tile-by-tile, "
            "FlashAttention computes exact attention in $O(N)$ HBM memory without ever materializing the $N \\times N$ score matrix. "
            "Modern Transformer blocks pair this with <strong>RMSNorm</strong> ($\\text{RMSNorm}(x) = \\frac{x}{\\sqrt{\\frac{1}{d}\\|x\\|_2^2 + \\varepsilon}} \\odot \\gamma$) "
            "and <strong>SwiGLU</strong> ($\\text{SwiGLU}(x) = (\\text{SiLU}(xW_1) \\odot xW_2)W_3$).</p>"
        ),
    },
    "mod07": {
        "title": "December 2026 Update: Batched VJP Rules & Training Memory Accounting",
        "html": (
            "<p>For a batched linear layer $Y = X W^\\top + \\mathbf{1}b^\\top$, the reverse-mode Vector–Jacobian Products are "
            "$$\\bar{X} = \\bar{Y} W, \\qquad \\bar{W} = \\bar{Y}^\\top X, \\qquad \\bar{b} = \\bar{Y}^\\top \\mathbf{1},$$ "
            "which require <strong>two matrix multiplications</strong>—explaining why the backward pass costs $\\approx 2\\times$ the FLOPs of the forward pass (so one training step costs $\\approx 6ND$ FLOPs total). "
            "Because FP32 AdamW optimizer states ($m, v$) plus master weights consume $16\\text{ bytes/param}$ while cached activations scale with batch size and sequence length, activation checkpointing is essential at long context.</p>"
        ),
    },
    "mod08": {
        "title": "December 2026 Update: Bias-Corrected AdamW, Steepest-Descent Norm Duality & WSD",
        "html": (
            "<p>In the narrow-valley worked example above, starting from $x_0 = (10, 1)$ reproduces the exact loss trajectory ($0.70$ for GD at $\\eta=0.035$; $0.00012$ for momentum $\\beta=0.8$). "
            "In <strong>AdamW</strong>, the bias-corrected moments are explicitly "
            "$$\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}, \\qquad \\hat{v}_t = \\frac{v_t}{1 - \\beta_2^t},$$ "
            "with elementwise $g_t^2$ and division. In practice, <strong>Muon</strong> applies Nesterov momentum and rectangular aspect-ratio scaling $\\sqrt{\\max(1, m/n)}$.</p>"
            "<p><strong>Unifying Principle (Steepest Descent in Normed Spaces):</strong> "
            "<strong>SGD</strong> is steepest descent under the Euclidean $\\ell_2$ norm; <strong>SignSGD / AdamW</strong> approximates steepest descent under the $\\ell_\\infty$ (max-entry) norm; "
            "and <strong>Muon</strong> is steepest descent under the matrix <em>spectral norm</em> $\\|\\cdot\\|_2$ (with <strong>Shampoo / SOAP</strong> bridging second-order Kronecker preconditioning). "
            "Modern frontier runs increasingly pair these optimizers with <strong>WSD (Warmup–Stable–Decay)</strong> learning-rate schedules and <strong>$\\mu$P</strong> width scaling.</p>"
        ),
    },
    "mod09": {
        "title": "December 2026 Update: Conditional Independence & Temperature-Scaled Sampling",
        "html": (
            "<p>When combining two detectors in Bayes' rule, the update $P(A \\mid D_1, D_2) \\propto P(A) P(D_1 \\mid A) P(D_2 \\mid A)$ requires "
            "<strong>conditional independence given the true class</strong> ($D_1 \\perp D_2 \\mid A$ and $D_1 \\perp D_2 \\mid \\neg A$), not marginal independence. "
            "In LLM decoding, temperature scaling $p_i = \\frac{\\exp(z_i/T)}{\\sum_j \\exp(z_j/T)}$ is applied <em>before</em> top-$p$ or min-$p$ truncation, followed by renormalization over the surviving vocabulary.</p>"
        ),
    },
    "mod11": {
        "title": "December 2026 Update: Multi-Head Latent Attention (MLA), SSMs (Mamba-2) & MoE Routing",
        "html": (
            "<p><strong>Complete Causal Attention:</strong> With head dimension $d_k$ and causal mask $M$ ($M_{ij} = -\\infty$ for $j > i$), "
            "$$\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}} + M\\right) V.$$ "
            "In Katharopoulos linear attention, the normalized form is $\\frac{\\phi(q_t)^\\top \\sum_{s \\le t} \\phi(k_s) v_s^\\top}{\\phi(q_t)^\\top \\sum_{s \\le t} \\phi(k_s)}$.</p>"
            "<p><strong>Multi-Head Latent Attention (MLA):</strong> DeepSeek-V3 and Kimi K2–K3 project each token into a compact low-rank latent vector "
            "$c_t^{KV} = W^{DKV} h_t$ (with decoupled RoPE keys), caching only $c_t^{KV}$ instead of full $K, V$ heads—shrinking KV cache by $10\\times$–$50\\times$. "
            "<strong>Hybrid SSMs (Mamba-2):</strong> Interleave linear state recurrences $h_t = \\bar{A}_t h_{t-1} + \\bar{B}_t x_t$ with full attention (often 3:1). "
            "<strong>Sparse MoE:</strong> Routes each token to the top-$k$ experts via $g(x) = \\text{TopK}(\\text{softmax}(W_g x))$ plus an auxiliary load-balancing loss, cutting training compute to $C \\approx 6 N_{\\text{active}} D$. "
            "For speculative decoding with $\\gamma$ drafted tokens and i.i.d. acceptance $\\alpha$, expected accepted tokens per step is $\\frac{1 - \\alpha^{\\gamma+1}}{1 - \\alpha}$.</p>"
        ),
    },
    "mod12": {
        "title": "December 2026 Update: Classifier-Free Guidance, MeanFlow Identity & Masked Diffusion LLMs",
        "html": (
            "<p><strong>Classifier-Free Guidance (CFG):</strong> Combines conditional and unconditional velocity fields via "
            "$$v_{\\text{cfg}}(x_t, t, c) = v_\\theta(x_t, t, \\varnothing) + w\\big(v_\\theta(x_t, t, c) - v_\\theta(x_t, t, \\varnothing)\\big),$$ "
            "trading sample diversity for prompt fidelity ($w > 1$). "
            "<strong>MeanFlow</strong> eliminates multi-step integration error by directly learning the average velocity "
            "$u(x_t, r, t) = \\frac{1}{t - r}\\int_r^t v(x_\\tau, \\tau)\\,d\\tau$ over any time interval $[r, t]$. "
            "For discrete text and code generation (such as block-diffusion drafters), <strong>Masked / Discrete Diffusion</strong> replaces Gaussian noise with an absorbing <code>[MASK]</code> state and denoises blocks of tokens in parallel.</p>"
        ),
    },
    "mod13": {
        "title": "December 2026 Update: Clipped Surrogate + KL Penalty, RLVR / Dr. GRPO & Test-Time Compute",
        "html": (
            "<p><strong>Clipped Surrogate Objective &amp; KL Anchor:</strong> Both PPO and GRPO stabilize updates by clipping the importance ratio "
            "$\\rho_t(\\theta) = \\frac{\\pi_\\theta(y_t \\mid x, y_{\\lt t})}{\\pi_{\\theta_{\\text{old}}}(y_t \\mid x, y_{\\lt t})}$ and anchoring to a reference policy $\\pi_{\\text{ref}}$: "
            "$$\\mathcal{J}(\\theta) = \\mathbb{E}\\!\\left[\\min\\big(\\rho_t A_t,\\; \\text{clip}(\\rho_t, 1-\\epsilon, 1+\\epsilon) A_t\\big)\\right] - \\beta\\, D_{\\text{KL}}(\\pi_\\theta \\| \\pi_{\\text{ref}}).$$ "
            "<strong>GSPO</strong> replaces token-level ratios with the length-normalized sequence ratio $s_i(\\theta) = \\left(\\frac{\\pi_\\theta(y_i\\mid x)}{\\pi_{\\theta_{\\text{old}}}(y_i\\mid x)}\\right)^{1/|y_i|}$.</p>"
            "<p><strong>RLVR, Dr. GRPO &amp; Test-Time Compute Scaling:</strong> Reinforcement Learning with Verifiable Rewards (<strong>RLVR</strong>, popularized by DeepSeek-R1) trains reasoning models against deterministic math/code verifiers. "
            "Later refinements (<strong>Dr. GRPO / DAPO</strong>) drop the $\\text{std}(r)$ denominator to eliminate difficulty bias and fix response-length bias. "
            "At inference time, <strong>test-time compute scaling</strong> trades extra sequential chain-of-thought tokens or parallel Best-of-$N$ / verifier-guided search for higher accuracy on hard tasks.</p>"
        ),
    },
    "mod14": {
        "title": "December 2026 Update: Wilson CI, Unbiased pass@k, Calibration (ECE) & LLM-as-a-Judge Bias",
        "html": (
            "<p>On saturated AI benchmarks ($\\hat{p} > 0.95$), the Wald interval $\\hat{p} \\pm 1.96\\,\\text{SE}$ can exceed $100\\%$ or under-cover; prefer the <strong>Wilson score interval</strong>. "
            "For split conformal prediction on $n_{\\text{cal}}$ calibration points, the finite-sample threshold is the $\\lceil(n_{\\text{cal}}+1)(1-\\alpha)\\rceil / n_{\\text{cal}}$ empirical quantile of nonconformity scores.</p>"
            "<p><strong>Coding/Reasoning Evals &amp; Calibration:</strong> With $c$ correct solutions out of $n$ samples, the unbiased estimator is "
            "$$\\widehat{\\text{pass}@k} = 1 - \\frac{\\binom{n - c}{k}}{\\binom{n}{k}}.$$ "
            "Measure probability calibration via <strong>Expected Calibration Error (ECE)</strong> and <strong>Brier score</strong> $\\frac{1}{n}\\sum_i (p_i - y_i)^2$. "
            "When using an <strong>LLM-as-a-judge</strong>, audit for position and verbosity bias and apply Rogan–Gladen sensitivity/specificity correction using human-labeled calibration subsets.</p>"
        ),
    },
    "capstone": {
        "title": "December 2026 Elective Addition: Mechanistic Interpretability & Sparse Autoencoders",
        "html": (
            "<p><strong>Recommended Elective — Mechanistic Interpretability:</strong> Connecting Module 1 (superposition), Module 4 (SVD), and Module 11 (Transformers), "
            "Sparse Autoencoders (SAEs), transcoders, and circuit attribution graphs decompose polysemantic neurons into monosemantic features—turning linear algebra into an empirical microscope for AI safety and alignment.</p>"
        ),
    },
}

# Build page ranges from TOC
sections_meta = []
for i, (lvl, title, pg) in enumerate(toc):
    end_pg = (toc[i + 1][2] - 1) if i + 1 < len(toc) else len(doc)
    if i < 14:
        slug = f"mod{i+1:02d}"
        label = f"Mod. {i+1}"
        num = i + 1
        is_app = False
    elif "Capstone" in title:
        slug = "capstone"
        label = "Capstone"
        num = 15
        is_app = True
    else:
        slug = "sources"
        label = "Sources"
        num = 16
        is_app = True
    part_id = next((u["id"] for u in UNITS if slug in u["modules"]), None)
    sections_meta.append((slug, num, label, title, is_app, part_id, pg, end_pg))

# Also extract Preface / Course Overview from pages 2-4
def extract_pages_blocks(start_pg, end_pg, mod_title):
    blocks = []
    headings = []
    word_count = 0
    for pno in range(start_pg, end_pg + 1):
        page = doc[pno - 1]
        pdict = page.get_text("dict")
        for b in pdict["blocks"]:
            if b["type"] != 0:
                continue
            lines_txt = []
            first_span_bold = False
            first_span_size = 10.0
            first_span_text = ""
            for li, line in enumerate(b["lines"]):
                ltxt = "".join(s["text"] for s in line["spans"]).strip()
                if not ltxt:
                    continue
                if li == 0 and line["spans"]:
                    sp0 = line["spans"][0]
                    first_span_size = sp0["size"]
                    first_span_bold = bool(sp0["flags"] & 16)
                    first_span_text = sp0["text"].strip()
                lines_txt.append(ltxt)
            full = " ".join(lines_txt).strip()
            if not full:
                continue
            # Skip running headers, page numbers, and duplicate chapter titles
            if re.fullmatch(r"\d{1,2}", full):
                continue
            if full.lower() == mod_title.lower() and first_span_size < 11:
                continue
            if first_span_size >= 16:
                continue
            # Skip matplotlib axis/tick artifacts from embedded plots
            if re.fullmatch(r"[\d\.\-\+\s,eE×%]+", full) and len(full) < 40:
                continue
            # Apply surgical fixes
            for old, new in TEXT_FIXES:
                full = full.replace(old, new)

            # Classify block type
            is_heading = (first_span_bold and len(full) < 75 and not full.endswith(".") and
                          any(full.startswith(k) for k in (
                              "The mathematics", "Worked example", "In use, December 2026",
                              "Common mistakes", "Check", "Short answers", "Lab", "Discussion",
                              "Toolbox", "What you will learn", "How to use", "Course structure",
                              "Topics left as electives", "Reading a model report", "Core concepts"
                          )))
            if is_heading or (first_span_bold and first_span_size >= 11.5 and len(full) < 90):
                hid = re.sub(r"[^a-z0-9]+", "-", full.lower()).strip("-")[:50]
                headings.append({"id": hid, "title": full, "level": 2})
                blocks.append({"type": "h2", "id": hid, "text": full})
            else:
                esc = html.escape(full)
                # Bold leading label if first span was bold and ended with period/colon
                if first_span_bold and len(first_span_text) > 2 and len(first_span_text) < 60:
                    fesc = html.escape(first_span_text)
                    if esc.startswith(fesc):
                        esc = f"<strong>{fesc}</strong>" + esc[len(fesc):]
                blocks.append({"type": "p", "html": esc, "text": full})
                word_count += len(full.split())
    return blocks, headings, word_count

# Chart axis/legend text artifacts leaked from embedded matplotlib vector plots
PLOT_ARTIFACTS = {
    "cosine similarity of two random vectors", "density (log scale)", "3D", "100D", "4,096D",
    "layer", "norm (log scale)", "unconstrained", "mHC (Sinkhorn)",
    "singular value index", "singular value", "step", "loss (log scale)",
    "gradient descent", "Adam", "momentum",
    "time (0 = noise, 1 = data)", "sample value", "1-step Euler", "MeanFlow (1-step)",
    "target", "teacher", "forward KL", "reverse KL",
    "token", "probability", "T = 0.5", "T = 1.0", "T = 2.0",
    "gap (percentage points)", "questions needed", "paired", "unpaired",
    "10−4", "10−3", "10−2", "10−1", "−2", "−1",
}

def make_math_block(tex):
    return {"type": "p", "html": f"<div class=\"math-display\">$${tex}$$</div>", "text": tex}

def clean_module_blocks(slug, blocks):
    # 1. Drop embedded matplotlib plot label artifacts & control-char debris
    cleaned = []
    for b in blocks:
        if b["type"] == "p":
            t = b["text"].strip()
            if t in PLOT_ARTIFACTS or re.fullmatch(r"[−\-]?\d+(\.\d+)?(×10[−\-]?\d+)?", t):
                continue
        cleaned.append(b)

    # 2. Merge broken inline "√" splits: [prev ending with / or space or text] + ["√"] + ["d..." or "2..."]
    merged = []
    i = 0
    while i < len(cleaned):
        b = cleaned[i]
        if (b["type"] == "p" and b["text"].strip() == "√"
                and merged and merged[-1]["type"] == "p"
                and i + 1 < len(cleaned) and cleaned[i + 1]["type"] == "p"):
            prev_t = merged[-1]["text"]
            next_t = cleaned[i + 1]["text"]
            combined = f"{prev_t} √{next_t}".replace("/ √", "/√").replace("  ", " ")
            merged[-1] = {"type": "p", "html": html.escape(combined), "text": combined}
            i += 2
            continue
        merged.append(b)
        i += 1

    # 3. Replace known broken multi-block LaTeX equations with clean KaTeX display math
    out = []
    i = 0
    n = len(merged)
    while i < n:
        b = merged[i]
        t = b.get("text", "") if b["type"] == "p" else ""

        # mod01: x^T y = sum ...
        if slug == "mod01" and t.startswith("x⊤y = ∑"):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and not merged[j]["text"].startswith("Two vectors"):
                if "proju" in merged[j]["text"] or merged[j]["text"].strip() in ("i", "√", "x⊤x", "u⊤u u.") or merged[j]["text"].startswith("xiyi") or merged[j]["text"].startswith("x⊤x"):
                    j += 1
                else:
                    break
            out.append(make_math_block(r"x^\top y = \sum_i x_i y_i, \quad \|x\|_2 = \sqrt{x^\top x}, \quad \cos(x,y) = \frac{x^\top y}{\|x\|\|y\|}, \quad \operatorname{proj}_u(x) = \frac{x^\top u}{u^\top u}\, u."))
            i = j
            continue

        # mod04: A = U Sigma V^T ...
        if slug == "mod04" and t.startswith("A = UΣV⊤"):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and len(merged[j]["text"]) < 45 and not merged[j]["text"].startswith("The"):
                j += 1
            out.append(make_math_block(r"A = U \Sigma V^\top = \sum_i \sigma_i u_i v_i^\top, \qquad \|A - A_r\|_F = \sqrt{\sigma_{r+1}^2 + \sigma_{r+2}^2 + \cdots}."))
            i = j
            continue

        # mod04: X <- 3/2 X - 1/2 X X^T X
        if slug == "mod04" and t.strip() == "X ←3":
            j = i + 1
            if j < n and "XX⊤X" in merged[j].get("text", ""):
                j += 1
            out.append(make_math_block(r"X \leftarrow \tfrac{3}{2} X - \tfrac{1}{2} X X^\top X."))
            i = j
            continue

        # mod08: AdamW update
        if slug == "mod08" and t.startswith("m ←β1m"):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and not merged[j]["text"].startswith("Muon"):
                j += 1
            out.append(make_math_block(r"m \leftarrow \beta_1 m + (1 - \beta_1) g, \quad v \leftarrow \beta_2 v + (1 - \beta_2) g^2, \quad \theta \leftarrow \theta - \eta \left(\frac{\hat{m}}{\sqrt{\hat{v}} + \varepsilon} + \lambda \theta\right)."))
            i = j
            continue

        # mod09: Bayes + Monte Carlo + chain rule
        if slug == "mod09" and t.strip() == "P(B) ,":
            j = i + 1
            while j < n and merged[j]["type"] == "p" and len(merged[j]["text"]) < 45 and not merged[j]["text"].startswith("For"):
                j += 1
            out.append(make_math_block(r"P(A \mid B) = \frac{P(B \mid A) P(A)}{P(B)}, \qquad \int f(x) p(x)\, dx \approx \frac{1}{n} \sum_{i=1}^n f(x_i)."))
            i = j
            continue
        if slug == "mod09" and t.startswith("p(x1, . . . , xn) ="):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and len(merged[j]["text"]) < 45 and not merged[j]["text"].startswith("A "):
                j += 1
            out.append(make_math_block(r"p(x_1, \dots, x_n) = \prod_{t=1}^n p(x_t \mid x_1, \dots, x_{t-1})."))
            i = j
            continue

        # mod11: Attention(Q, K, V) and linear attention
        if slug == "mod11" and t.startswith("Attention(Q, K, V) = softmax"):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and not merged[j]["text"].startswith("Why divide"):
                j += 1
            out.append(make_math_block(r"\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^\top}{\sqrt{d}}\right) V."))
            i = j
            continue
        if slug == "mod11" and t.startswith("ϕ(q)⊤"):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and not merged[j]["text"].startswith("The bracket"):
                j += 1
            out.append(make_math_block(r"\phi(q)^\top \!\left(\sum_{s \le t} \phi(k_s) v_s^\top\right)."))
            i = j
            continue

        # mod12: min_theta E ||v_theta(x_t, t) - (x_1 - x_0)||^2
        if slug == "mod12" and t.strip() == "min":
            j = i + 1
            while j < n and merged[j]["type"] == "p" and len(merged[j]["text"]) < 45 and not merged[j]["text"].startswith("To "):
                j += 1
            out.append(make_math_block(r"\min_\theta \; \mathbb{E}\!\left[\,\big\|v_\theta(x_t, t) - (x_1 - x_0)\big\|_2^2\,\right]."))
            i = j
            continue

        # mod13: Policy gradient and DPO loss
        if slug == "mod13" and t.startswith("∇J = Ey∼πθ"):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and not merged[j]["text"].startswith("Any constant"):
                j += 1
            out.append(make_math_block(r"\nabla J = \mathbb{E}_{y \sim \pi_\theta}\!\big[(r(y) - b)\,\nabla \log \pi_\theta(y)\big]."))
            i = j
            continue
        if slug == "mod13" and t.startswith("L = −log σ"):
            j = i + 1
            while j < n and merged[j]["type"] == "p" and not merged[j]["text"].startswith("With β"):
                j += 1
            out.append(make_math_block(r"\mathcal{L}_{\text{DPO}} = -\log \sigma\!\left(\beta \left[\log \frac{\pi_\theta(y_w)}{\pi_{\text{ref}}(y_w)} - \log \frac{\pi_\theta(y_l)}{\pi_{\text{ref}}(y_l)}\right]\right)."))
            i = j
            continue

        # mod14: SE and sample size
        if slug == "mod14" and t.strip() == "SE =":
            j = i + 1
            while j < n and merged[j]["type"] == "p" and ("1 −ˆp" in merged[j]["text"] or merged[j]["text"].strip() == "q"):
                j += 1
            out.append(make_math_block(r"\text{SE} = \sqrt{\frac{\hat{p}(1 - \hat{p})}{n}}, \qquad 95\% \text{ CI: } \hat{p} \pm 1.96\,\text{SE}."))
            i = j
            continue
        if slug == "mod14" and t.startswith("n ≈(1.96 + 0.84)2"):
            j = i + 1
            if j < n and merged[j].get("text", "").strip().startswith("δ2"):
                j += 1
            out.append(make_math_block(r"n \approx \frac{(1.96 + 0.84)^2 \,\operatorname{Var}(d)}{\delta^2}."))
            i = j
            continue

        # Strip any remaining non-printable PDF control chars (e.g. \x00, \x01 matrix bracket glyphs)
        if b["type"] == "p":
            if re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", t):
                clean_t = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]+", " ", t).strip()
                if not clean_t:
                    i += 1
                    continue
                b = {"type": "p", "html": html.escape(clean_t), "text": clean_t}
        out.append(b)
        i += 1

    return out

modules_out = []
for slug, num, label, title, is_app, part_id, spg, epg in sections_meta:
    blocks, headings, wc = extract_pages_blocks(spg, epg, title)
    blocks = clean_module_blocks(slug, blocks)

    # Insert the module's Nano Banana Figure right after the first 2-3 blocks (or before "In use")
    fig_count = 0
    if slug in FIG_MAP:
        fname, _, cap = FIG_MAP[slug]
        fig_block = {"type": "figure", "src": fname, "caption": cap}
        insert_pos = min(4, len(blocks))
        for idx, b in enumerate(blocks):
            if b["type"] == "h2" and ("In use" in b["text"] or "Common mistakes" in b["text"]):
                insert_pos = idx
                break
        blocks.insert(insert_pos, fig_block)
        fig_count = 1

    # Append December 2026 Mathematical Update callout card
    if slug in DEC_2026_UPDATES:
        upd = DEC_2026_UPDATES[slug]
        uid = "dec-2026-update"
        headings.append({"id": uid, "title": "December 2026 Mathematical Update", "level": 2})
        blocks.append({"type": "callout", "id": uid, "title": upd["title"], "html": upd["html"]})
        wc += len(re.sub(r"<[^>]+>", " ", upd["html"]).split())

    # For Sources, append foundational citations + verification note
    if slug == "sources":
        blocks.append({
            "type": "callout",
            "id": "foundational-refs",
            "title": "Added Foundational & 2025–2026 References (December 2026 Review)",
            "html": (
                "<ul>"
                "<li><strong>Vaswani et al. (2017):</strong> Attention Is All You Need, <em>NeurIPS</em>.</li>"
                "<li><strong>Schulman et al. (2017):</strong> Proximal Policy Optimization Algorithms (PPO), <em>arXiv:1707.06347</em>.</li>"
                "<li><strong>Dao et al. (2022):</strong> FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness, <em>NeurIPS</em>.</li>"
                "<li><strong>Gu &amp; Dao (2024):</strong> Transformers are SSMs: Generalized Models and Efficient Algorithms Through Structured State Space Duality (Mamba-2), <em>ICML</em>.</li>"
                "<li><strong>Snell et al. (2024):</strong> Scaling LLM Test-Time Compute Optimally Can Be More Effective Than Scaling Model Parameters, <em>arXiv:2408.03314</em>.</li>"
                "<li><strong>DeepSeek-AI (2025):</strong> DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning (GRPO / RLVR), <em>arXiv:2501.12948</em>.</li>"
                "</ul>"
            ),
        })

    modules_out.append({
        "slug": slug,
        "chapNum": num,
        "label": label,
        "title": title,
        "isAppendix": is_app,
        "partId": part_id,
        "sections": headings,
        "blocks": blocks,
        "wordCount": wc,
        "figureCount": fig_count,
        "readingMinutes": max(3, math.ceil(wc / 220)),
    })

course = {
    "title": "The Mathematics of Modern AI",
    "subtitle": "Linear Algebra, Calculus, Optimization, Transformers, Flow Matching, Post-Training & Statistical Evaluation",
    "author": "Dr. Edward H. Ghafari",
    "edition": "14-Module Graduate Course · Revised Edition · December 2026",
    "parts": UNITS,
    "chapters": modules_out,
}

with open(f"{REPO}/src/data/course.json", "w") as f:
    json.dump(course, f, indent=2)

print(f"Extracted {len(modules_out)} units (14 Modules + Capstone + Sources)")
print(f"Total words: {sum(m['wordCount'] for m in modules_out):,} | Total Nano Banana figures: {sum(m['figureCount'] for m in modules_out)}")

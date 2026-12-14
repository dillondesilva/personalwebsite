---
title: Can System One Models Be Used for Data Filtering?
description: "An evening experiment using a fast System One decision model to prune the Alpaca dataset, and how models trained on the 50% and ~15% subsets compare with full Alpaca."
summary: "I tested whether a fast System One decision model could filter the Alpaca dataset down to a smaller, more informative subset. Models trained on the filtered 50% and ~15% subsets were compared with one trained on all of Alpaca. The early results suggest decision models are a plausible tool for data pruning, though the claim needs more research."
date: 2026-11-28
tags: [technical]
cite: true
---

**TLDR (human-written):** In the spirit of letting agents rip on performing ML experiments, I wanted to see if system one models (e.g. Jev) could be used to filter LLM training data and curate a smaller, informative subset that when trained on, offers similar performance to leveraging the full dataset. Pretty impressed by these initial results and outputs from what effectively came out of an evening of hacking around (compared to what likely would’ve taken a few weeks pre-AI).

This report goes through the experiment and key results from it. Importantly, it does seem like using decision models is a plausible strategy for data pruning but requires further research to support claims around it.

This article and its discussed experiments were written with AI (namely Claude). Code can be found at https://github.com/dillondesilva/systemone-sample-pruning
## Introduction

Training large language models is a compute-intensive task that involves showing a model a avery large number of samples. However, not every training example contributes equally to learning. Prior work on data quality shows that it is possible to train on a small subset of important examples and still match the performance of the full training set. LIMA [1] famously showed that ~1,000 carefully curated examples are enough for strong instruction following. AlpaGasus [2] showed that a ~9K subset (~17%) of the 52K Alpaca dataset can outperform training on all of it.

A common approach to improving training data quality is static filtering, where every sample is scored once, before training begins. Methods such as Ask-LLM [3] and AlpaGasus [2] use a frozen, instruction-tuned LLM as a judge to predict whether a given sample will be useful for a particular phase of training. However, scoring every sample with a large model is expensive and the cost can grow further when the judge relies on reasoning tokens before giving a decision. In the extreme, the compute spent on deciding *what* to train on can eat into the savings from training on less.

System one decision models (such as Jev) can perform fast, intuitive keep/discard judgements without explicit reasoning which made me curious as to whether they could potentially also prune training data reasonably effectively and if so, what using their pruned subsets could offer.

This was also a good exercise for me in pretty much trying fully, agentic driven experiments (which I will say was actually a nice way to be more efficient over the weekend).

### Problem Formulation

Given the set $D=\{(p_i, c_i) \}^{N}_{i=1}$ with $N$ prompt-completion pairs, a neural network whose initial parameters are denoted by $\theta_0$, can undergo training over $D$ such that we obtained learned parameters $\theta_D = \mathcal{A}(\theta_0, D)$ . On a held out evaluation set, we denote the performance of $p_D = \mathcal{P}(\theta_D)$. 

Our goal is to find $C \subset D$ where $\vert C \vert \le \vert D\vert$ such that learning $\theta_C=\mathcal{A}(\theta_0, C)$ produces

$$
\mathcal{P}(\theta_C) \ge \mathcal{P}(\theta_D) - \epsilon
$$

### Experimental Design

We study whether a System One decision model can prune a training set without hurting the model trained on what remains. The full training set is the 52,002-pair Alpaca dataset, $D$. The goal is a subset $C \subset D$ that trains a model to within $\epsilon$ of the model trained on all of $D$.

Here, `d1` is the System One decision model. Figure 1 summarises the pipeline, which has four stages.

```mermaid
flowchart TD
    subgraph S1["1 · Score: d1 judges every example"]
        direction LR
        A["Alpaca<br/>52,002 prompt–completion pairs"] --> M["d1 (System One judge)<br/>Yes/No: is this response<br/>informative for fine-tuning?"]
        M --> O["Decision + score per example<br/>e.g. (p1, c1, 0.8)"]
    end

    subgraph S2["2 · Select: fixed budget per batch"]
        direction LR
        B["Group into batches of 64<br/>stack-rank by score"] --> K50["Keep top 32 of 64<br/>→ 50% subset (26,001)"]
        B --> K15["Keep top 10 of 64<br/>→ ~15.6% subset (8,125)"]
    end

    subgraph S3["3 · Train: same initial θ₀ for every run"]
        direction LR
        FULL["Full Alpaca<br/>(baseline)"]
        SUB50["50% subset"]
        SUB15["~15.6% subset"]
    end

    subgraph S4["4 · Evaluate against full Alpaca"]
        E["Vicuna-80 + MT-Bench slices (N = 160)<br/>GPT-4o pairwise, position-swapped, 4 judge runs<br/>score = (wins − losses) / N + 1"]
    end

    O --> B
    K50 --> SUB50
    K15 --> SUB15
    FULL --> E
    SUB50 --> E
    SUB15 --> E
```

*Figure 1. The pruning pipeline: d1 scores every example, a fixed top-k is kept per batch, each subset is trained from the same initialisation, and every model is compared against full Alpaca.*

**1. Score every example.** `d1` runs on an Ollama-hosted endpoint and judges each prompt–completion pair as informative or not. The judge is given the prompt below, where `{dimension}` is the quality criterion being judged and the `true` and `false` entries define the two labels.

```python
{
    "instructions": (
        f"Is this AI assistant response high-quality with respect to {dimension} "
        "for the given instruction and input?"
    ),
    "true": (
        "The response correctly and completely addresses the instruction and input. "
        "Facts are accurate, the answer is on-topic, and the quality would be useful "
        "for instruction fine-tuning."
    ),
    "false": (
        "The response is inaccurate, irrelevant, incomplete, contradictory, or otherwise "
        "low quality. It would harm instruction fine-tuning if kept."
    ),
}
```

**2. Select a fixed budget per batch.** Rather than applying a global score threshold, we group examples into batches of 64, stack-rank them by `d1`'s score within each batch, and keep the top $k$. Fixing $k$ in advance means each subset size is known before training, so the two budgets can be compared directly.

The per-batch budget is a deliberate way of adding some variance to the quality filtering. It is not claimed to be optimal: greedy selection of the global top-$k$ could work just as well, and comparing the two is left open here.

- **50% subset:** top 32 of every 64, giving 26,001 examples.
- **~15.6% subset:** top 10 of every 64, giving 8,125 examples. This is the ~15% subset reported in the Results.

**3. Train under identical conditions.** Every run starts from the same initial parameters $\theta_0$, so the only difference between runs is the training data. The conditions are:

- The full set $D$ (baseline),
- The 50% subset,
- The ~15.6% subset,

**4. Evaluate against full Alpaca.** Each trained model is compared head-to-head against the full-Alpaca model on Vicuna-80 and MT-Bench slices (Koala, Self-Instruct, WizardLM), giving N = 160 prompts in total. The two subsets are also compared directly against each other. GPT-4o judges each pair with positions swapped to control for position bias, and we report the mean over four judge runs. Each comparison is summarised as

$$
\text{score} = \frac{\text{wins} - \text{losses}}{N} + 1
$$

where ties count toward neither side. A score of 1.0 means parity, and a score above 1.0 means the model wins more comparisons than it loses.

## Results

### Quality of Pruning

![Histograms of d1 scores across all 52,002 Alpaca examples, and the keep-sets within the score distribution](./d1-score-distribution.png)

*Figure 2. d1 scores across all 52,002 Alpaca examples. Left: the full distribution, skewed toward 1 (median 0.913). A fixed 0.5 cutoff would keep about 93% of the data, which is why we select the top k within each batch instead. Right: keep-sets against the discarded tail (dashed). Keep-8 and Keep-16 are shown for reference only. Training and experiments use only Keep-10 (~15.6%) and Keep-32 (50%). Legend counts are recomputed from the scored output and differ slightly from the manifest counts in the text (e.g. 26,016 vs 26,001 for Keep-32, under 0.1%); training is unaffected.*

### 50% subset vs full Alpaca

Vicuna-80 + MT-Bench slices, N = 160. One position-swapped GPT-4o pass at temperature 0. Winning score = (wins − losses) / N + 1. Above 1.0 means that model wins.

The 50% subset is the d1 stack-rank keep (top 32 of each batch of 64): 26,001 examples.

| Suite                    |       N | 50% wins | Full wins |   Ties | 50% score | Full score |
| ------------------------ | ------: | -------: | --------: | -----: | --------: | ---------: |
| Vicuna                   |      80 |       24 |        21 |     35 | **1.038** |      0.963 |
| Koala (MT-Bench)         |      27 |       11 |        10 |      6 | **1.037** |      0.963 |
| Self-Instruct (MT-Bench) |      27 |       12 |         7 |      8 | **1.185** |      0.815 |
| WizardLM (MT-Bench)      |      26 |        8 |         7 |     11 | **1.038** |      0.962 |
| **Aggregate**            | **160** |   **55** |    **45** | **60** | **1.063** |  **0.938** |

The 50% subset beats full Alpaca on every slice: **1.063 vs 0.938**.

### 15% subset vs full Alpaca

Vicuna-80 + MT-Bench slices, N = 160. One position-swapped GPT-4o pass at temperature 0. Winning score = (wins − losses) / N + 1. Above 1.0 means that model wins.

The 15% subset is the d1 stack-rank keep (top 10 of each batch of 64): 8,125 examples.

| Suite                    |       N | 15% wins | Full wins |   Ties | 15% score | Full score |
| ------------------------ | ------: | -------: | --------: | -----: | --------: | ---------: |
| Vicuna                   |      80 |       26 |        28 |     26 |     0.975 |  **1.025** |
| Koala (MT-Bench)         |      27 |       10 |         8 |      9 | **1.074** |      0.926 |
| Self-Instruct (MT-Bench) |      27 |       11 |         9 |      7 | **1.074** |      0.926 |
| WizardLM (MT-Bench)      |      26 |        4 |         9 |     13 |     0.808 |  **1.192** |
| **Aggregate**            | **160** |   **51** |    **54** | **55** | **0.981** |  **1.019** |

Full Alpaca is slightly ahead overall: **1.019 vs 0.981**. The 15% subset leads on Koala and Self-Instruct. Full Alpaca leads on Vicuna and WizardLM.

### 15% subset vs 50% subset

Vicuna-80 + MT-Bench slices, N = 160. One position-swapped GPT-4o pass at temperature 0. Winning score = (wins − losses) / N + 1. Above 1.0 means that model wins.

| Suite                    |       N | 15% wins | 50% wins |   Ties | 15% score | 50% score |
| ------------------------ | ------: | -------: | -------: | -----: | --------: | --------: |
| Vicuna                   |      80 |       27 |       27 |     26 |     1.000 |     1.000 |
| Koala (MT-Bench)         |      27 |        6 |        9 |     12 |     0.889 | **1.111** |
| Self-Instruct (MT-Bench) |      27 |        7 |        9 |     11 |     0.926 | **1.074** |
| WizardLM (MT-Bench)      |      26 |        6 |        5 |     15 | **1.038** |     0.962 |
| **Aggregate**            | **160** |   **46** |   **50** | **64** | **0.975** | **1.025** |

The 50% subset is ahead overall: **1.025 vs 0.975**. Vicuna is a tie. The 50% subset leads on Koala and Self-Instruct. The 15% subset leads on the WizardLM slice.
### Discussion

There are a lot of open-ended and incomplete pieces of this work that I would like to highlight:

1. **Thresholding is still a manual choice.** `d1` doesn't decide how many samples to keep. I fix the budget ahead of time (top 32 or top 10 of every 64), and `d1` only decides the order within each batch. If a System One model is biased towards saying "yes" to almost everything, its scores will bunch up near the top. The ranking inside a batch is then close to random, and the approach may not really be doing anything at all. I haven't yet checked `d1`'s raw keep rate or how its scores are spread. I also haven't trained on a **random subset of the same size**, and that is the baseline that would separate "`d1` picked good examples" from "less data was enough anyway". Until that comparison exists, I can't fully credit the gains to `d1`.
2. **You are only as good as the decision model that you use.** The whole pipeline depends on one judge answering one prompt about one quality criterion. Any blind spot or bias in `d1` ends up in the training set. For example, it might favour longer or more confident-sounding responses, or miss subtle factual errors. Nothing downstream corrects for that. I also didn't manually check what got thrown away, so I can't say whether the discarded samples were actually low quality. Scenario B, comparing `d1` against a reasoning judge like Claude on the same budget, is the experiment that would measure how much quality is lost by using a faster model. It still needs to be run.
3. **Alpaca is a simple training set.** Most of the 52K Alpaca pairs are short, single-turn instructions generated by `text-davinci-003`. Judging these quickly is fairly easy, because a bad response is often obviously bad. Modern instruction and post-training data looks very different: long multi-turn conversations, code, tool use and long reasoning traces. Telling whether a 4,000-token reasoning trace is useful is much harder to do in one intuitive pass, and it may push against the context limits of a small model. It would be worth repeating this on a newer dataset to see whether the method still holds up.
4. **The results need more judge runs (and more seeds).** Each comparison is a single position-swapped GPT-4o pass, and the margins are small. The 15% vs full gap is 51 vs 54 wins out of 160 prompts, and 15% vs 50% is 46 vs 50. Differences of a few prompts like these could easily flip with another judge run, a different judge model or a different training seed. Averaging over several judge runs and training seeds, and reporting confidence intervals, would show which of these gaps are real. The 50% result looks the most solid of the three, since it wins on every slice.
5. **Only one setting has been tested.** Everything here uses one dataset (Alpaca), one base model and one style of evaluation (LLM-as-judge on Vicuna-80 and MT-Bench). It's not yet clear whether the findings carry over to other settings, such as larger or smaller models, pre-training data filtering in the style of Ask-LLM [3], domain-specific data like code or maths, or capability benchmarks (e.g. MMLU, GSM8K) instead of preference-style head-to-head comparisons.

### Conclusion

Overall, System One models show promising potential as static quality filters for LLM training data but considerably more research is needed before this can be relied on. This small experiment reproduces a setup similar to AlpaGasus from a few years ago. Since then, LLM training data has changed (for example, with much longer reasoning traces), and the models making these keep/discard decisions have become much stronger, so the results may not transfer directly. In this run, the 50% subset was the strongest of the three, beating full Alpaca on every slice (1.063 vs 0.938). The 15% subset came close to both full Alpaca (0.981 vs 1.019) and the 50% subset (0.975 vs 1.025) but did not clearly beat either. With margins this small and a single judge pass, those gaps could easily be noise, so the 15% result is a promising signal rather than a confirmed finding. Before drawing firm conclusions, the next steps are a random-subset baseline, several judge runs and training seeds, and a newer dataset with longer traces.

## References

[1] C. Zhou et al., "LIMA: Less is more for alignment," arXiv preprint arXiv:2305.11206, 2023.

[2] L. Chen et al., "AlpaGasus: Training a better Alpaca with fewer data," in Proc. Int. Conf. Learn. Represent. (ICLR), 2024. arXiv:2307.08701.

[3] N. Sachdeva et al., "How to train data-efficient LLMs," arXiv preprint arXiv:2402.09668, 2024.


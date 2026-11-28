---
title: Writing on this site
description: How posts are written and published here. This is a draft, so it only appears when running locally.
date: 2026-11-27
draft: true
tags: [technical]
---

This post is a **draft**. It shows up with `npm run dev` and is left out of production builds, the RSS feed and the sitemap. Delete it or flip `draft: false` when you have something real to say.

## Writing a post

Create a Markdown (`.md`) or MDX (`.mdx`) file in `src/content/blog/`. The file name becomes the URL, so `my-first-post.md` is served at `/blog/my-first-post`.

```md
---
title: My first post
description: One sentence used for previews, RSS and social cards.
date: 2026-12-01
---

Your words here.
```

## What you get for free

- Code highlighting that follows light and dark mode:

```python
import torch

def sample(model, x, temperature=0.8):
    logits = model(x)[:, -1] / temperature
    return torch.multinomial(logits.softmax(-1), 1)
```

- An entry in the RSS feed at `/rss.xml`, so readers can follow without a platform in between.
- A canonical URL, so when you cross-post to Medium or Substack, search engines credit this site.
- Page views per post in the Vercel Analytics dashboard.

> Blockquotes look like this. Use them sparingly.

| Model | Params | Notes |
| --- | --- | --- |
| Small | 125M | Fast to iterate |
| Base | 1.3B | Good default |

Footnotes work too.[^1]

[^1]: Like this one.

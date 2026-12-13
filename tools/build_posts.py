"""Rebuild the posts carousel in index.html from tools/posts.json.

Each post may set its own "linkedin" / "instagram" URL; otherwise the
profile-level URLs at the bottom of posts.json are used.
"""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
START, END = "<!-- posts:start -->", "<!-- posts:end -->"


def frame(i, post, total, data):
    e = html.escape
    li = e(post.get("linkedin") or data["linkedin"])
    ig = e(post.get("instagram") or data["instagram"])
    loading = "eager" if i == 0 else "lazy"
    return f"""          <li class="carousel-slide" role="group" aria-roledescription="slide" aria-label="{i + 1} of {total}">
            <img src="images/posts/{e(post['slug'])}.jpg" alt="Cover slide of the {e(post['title'])} carousel" width="720" height="900" loading="{loading}">
            <div class="slide-text">
              <p class="slide-kicker">carousel &middot; {post['slides']} slides</p>
              <h3>{e(post['title'])}</h3>
              <p class="slide-hook">{e(post['hook'])}</p>
              <p class="slide-links">
                <a href="{li}" target="_blank" rel="noopener noreferrer">view on LinkedIn &#8599;</a>
                <a href="{ig}" target="_blank" rel="noopener noreferrer">view on Instagram &#8599;</a>
              </p>
            </div>
          </li>"""


def main():
    data = json.loads((ROOT / "tools/posts.json").read_text())
    posts = data["posts"]
    body = "\n".join(frame(i, p, len(posts), data) for i, p in enumerate(posts))
    index = ROOT / "index.html"
    text = index.read_text()
    a, b = text.index(START) + len(START), text.index(END)
    index.write_text(text[:a] + "\n" + body + "\n          " + text[b:])
    print(f"wrote {len(posts)} frames")


if __name__ == "__main__":
    main()

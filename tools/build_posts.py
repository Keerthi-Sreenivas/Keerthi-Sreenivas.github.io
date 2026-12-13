"""Rebuild the posts carousel in index.html from tools/posts.json."""
import datetime
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
START, END = "<!-- posts:start -->", "<!-- posts:end -->"


def frame(i, post, total):
    e = html.escape
    day = datetime.date.fromisoformat(post["date"])
    when = f"{day:%b} {day.day}, {day.year}"
    loading = "eager" if i == 0 else "lazy"
    return f"""          <li class="carousel-slide" role="group" aria-roledescription="slide" aria-label="{i + 1} of {total}">
            <a class="slide-media" href="{e(post['url'])}" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">
              <img src="images/posts/{e(post['slug'])}.jpg" alt="" loading="{loading}">
            </a>
            <div class="slide-text">
              <p class="slide-kicker">substack &middot; {when}</p>
              <h3><a href="{e(post['url'])}" target="_blank" rel="noopener noreferrer">{e(post['title'])}</a></h3>
              <p class="slide-hook">{e(post['hook'])}</p>
            </div>
          </li>"""


def main():
    posts = json.loads((ROOT / "tools/posts.json").read_text())["posts"]
    body = "\n".join(frame(i, p, len(posts)) for i, p in enumerate(posts))
    index = ROOT / "index.html"
    text = index.read_text()
    a, b = text.index(START) + len(START), text.index(END)
    index.write_text(text[:a] + "\n" + body + "\n          " + text[b:])
    print(f"wrote {len(posts)} frames")


if __name__ == "__main__":
    main()

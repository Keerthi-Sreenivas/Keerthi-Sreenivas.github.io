# Keerthi-Sreenivas.github.io

## Posts carousel

The "latest posts" slideshow is built from `tools/posts.json`.
To add a post, drop its cover slide in `images/posts/<slug>.jpg` (720x900), add an entry to the JSON, and run `python3 tools/build_posts.py`.
Each entry can set its own `linkedin` and `instagram` URL to link that frame to the exact post; otherwise it links to the profiles.

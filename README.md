# agentic-visual-probing.github.io

This site, https://agentic-visual-probing.github.io/, is the project page for the paper: the abstract and figures, replays of the agent's findings (in `videos/`), and a live video with a form for requests to the lab. The link to the video and the texts are in `settings.js`.

Viewers see whatever is on `main`, so put changes on a branch and open a pull request.

## Stream a replay

The page plays any Twitch channel. To show a recorded run, play it on a computer and stream it from there with OBS. A replay needs neither the laser nor the camera, so leave both off.

1. Install OBS Studio from https://obsproject.com. On the lab laptop, give the replay its own set-up in OBS's menus: **Profile**, **New**, and **Scene Collection**, **New**. The set-up for the live show then stays as it is.
2. On Twitch, turn on two-factor sign-in under **Security and Privacy**, because Twitch may ask for it before you can stream.
3. In OBS, open **Settings**. Under **Stream**, choose Twitch and connect your channel. Under **Video**, choose 1920 × 1080 and 30 frames per second. Under **Output**, set 4,500 Kbps and a keyframe every 2 seconds.
4. Add the replay. If it is a web page, add its address as a **Browser** source. Otherwise add its window as a **Window Capture**, and if that stays black, try another capture method. Don't share the whole screen, because the stream is public.
5. Press **Start Streaming**.
6. In `settings.js`, set `video` to `https://player.twitch.tv/?channel=YOUR-CHANNEL`. After the pull request is merged, the change can take 10 to 20 minutes to reach viewers.

Do the signing in (steps 2 and 3) yourself. Don't give your password or stream key to Claude.

To check the page before you open the pull request, run `python -m http.server` in this folder and open http://localhost:8000/. The form always says that requests are closed there.

The page shows one video at a time, so `video` has to be changed back for the live show.

## Check viewers' requests

With the hook in `claude-hook/`, Claude Code checks every request before it runs it, so nobody has to approve requests by hand. [Its README](claude-hook/README.md) says how to set it up.

## Use it on another page of this site

```html
<script type="module" src="/live-lab.js"></script>
<live-lab></live-lab>
```

It can sit next to anything else, because its styles and ids don't mix with the page's. The comment at the top of `live-lab.js` says how to match the page's colours.

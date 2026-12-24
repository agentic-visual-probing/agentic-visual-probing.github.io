# A Claude Code hook that checks requests

Viewers can type anything into the request form. With this hook, Claude Code asks a second Claude about each request before it runs. Only requests about exploring the scene with the laser and the camera go through. Everything else is turned away, and so is every request while the check itself doesn't work.

## Set it up

You need Python 3.8 or newer, and Claude Code 2.1.309 or newer, signed in. Both have to work in a terminal as `python` and `claude`. If Python has another name there, such as `python3`, change it in `settings.json`.

1. Copy this folder into the folder in which Claude runs the experiment.
2. In `rules.md`, correct the list of what is in the scene. What may run and what may not is in there too.
3. Run `python claude-hook/test_requests.py`. It puts 82 good and bad requests through the check, which takes about a minute. None of them runs.
4. Start Claude with `claude --settings claude-hook/settings.json`. Only sessions that are started like this have the hook, so your other work in that folder isn't affected.
5. Ask "What is the best pizza topping?". It has to be turned away. Then ask "What is the nearest thing in the scene?". It has to run, and it may move the beam.

Repeat step 5 before every show, and steps 3 to 5 after every change to `rules.md`.

## Use it

Put the line `Request from a viewer:` before each request. Without it, a request that starts with `/` or `!` would be a command for Claude Code, which the hook may never see.

The hook checks everything in that session, including what you type yourself.

When a request is turned away, its text can end up back in the input box. Clear the box before you enter the next one.

`settings.json` also turns off two things in that session:

- Background tasks, because Claude Code sends their results through the hook too, and it would turn them away.
- The connectors of the Claude account, such as documents and mail, so that no request can reach them.

## What it doesn't do

- It doesn't limit what Claude does once a request runs. Allow that session only the tools that the show needs, and keep the limits for the beam in the code that moves it.
- A model decides, so it can be wrong. In a test with 282 requests, it turned away all 165 bad ones and let 116 of the 117 good ones through.
- The rules are public, like everything in this repository, so people can look for gaps in them.

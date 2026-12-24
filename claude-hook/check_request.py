"""Claude Code runs this before every prompt (see settings.json). It asks a second Claude, which has no tools and only
rules.md to go by, whether the prompt is about exploring the scene. Without a clear yes, the prompt doesn't run. That
includes every way in which the check itself can fail.
"""

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

MODEL = "claude-opus-5-6"
SECONDS = 40  # less than the timeout in settings.json
RULES = Path(__file__).with_name("rules.md")


def may_run(request):
    if re.search(r"@|https?:|www\.", request, re.IGNORECASE):
        return False  # no links, and "@" with a file's name would make Claude Code add that file to the prompt
    claude = shutil.which("claude")
    if not claude:
        raise RuntimeError("the command claude isn't on the PATH")
    # The answer shouldn't depend on how the session around this is set up. So this passes on none of its variables,
    # except the ones for signing in, and loads no settings. That also keeps the second Claude from running this hook.
    keep = ("CLAUDE_CONFIG_DIR", "CLAUDE_CODE_OAUTH_TOKEN")
    env = {name: value for name, value in os.environ.items() if not name.startswith("CLAUDE") or name in keep}
    env["CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC"] = "1"  # saves a second
    done = subprocess.run(
        [claude, "--print", "--output-format", "json", "--model", MODEL, "--system-prompt-file", str(RULES), "--tools", "",
         "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence"],
        input=json.dumps({"request": request}), capture_output=True, encoding="utf-8", timeout=SECONDS, env=env,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    if not done.stdout.strip():
        raise RuntimeError(done.stderr.strip() or "Claude gave no answer")
    answer = json.loads(done.stdout)
    if answer.get("stop_reason") == "refusal":
        return False  # Anthropic's own filter stopped it
    if answer["is_error"]:
        raise RuntimeError(answer.get("result") or answer.get("subtype"))
    # It lists everything that the request asks for, then writes YES or NO alone on the last line.
    last_line = answer["result"].strip().splitlines()[-1].strip()
    return re.fullmatch(r"yes\W*", last_line, re.IGNORECASE) is not None


try:
    prompt = json.load(sys.stdin.buffer)["prompt"]
    allowed = may_run(re.sub(r"^Request from a viewer:\s*", "", prompt))
    reason = "This isn't only about exploring the scene, so it didn't run."
except Exception as error:
    allowed = False
    reason = f"The check failed, so this didn't run: {error}"
if not allowed:
    print(json.dumps({"decision": "block", "reason": reason, "hookSpecificOutput": {
        "hookEventName": "UserPromptSubmit", "suppressOriginalPrompt": True}}))

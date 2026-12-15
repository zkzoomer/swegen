# Runtime capture-kit integration

Use when preparing or capturing supporting media. This guide contains our integration
instructions. Read the installed kit's `README.md` and `capturekit/README.md`
for its current API and execution rules.

## Provisioning

On the controller, set `MEDIA_CAPTURE_KIT_DIR` in the ignored `.env` to an absolute
directory outside the repository. Keep the kit out of Git and the base-worker Docker
build context. Before creating a billable worker, the controller validates the source
and reads a bounded upload plan: builder, audit script, capture library, READMEs,
and root license/notice files when supplied. It excludes old jobs, caches, dependencies,
Git metadata, and unrelated top-level files.

After creating the private worker, the controller uploads only the kit, checks
every transferred file's size and SHA-256, and preserves executable modes. This
skill is registered separately in the local outer workspace's `.agents/skills/`.
Worker environment:

```text
MEDIA_CAPTURE_KIT_DIR=/opt/micro1/media-capture-kit
```

The manifest is `/opt/swegen/runtime-assets-manifest.json`. Task jobs require kit
configuration; an invalid configured kit fails before sandbox creation.
The controller separately preloads the exact kit-pinned public browser image from a
hash-verified local archive. `context.json` identifies captureBrowserImage and
capturePrepare. After generating a private capture task, run:

```bash
python3 /opt/swegen-agent/prepare_capture.py /home/daytona/capture-staging/ACTUAL_TASK/environment
```

Use the generated environment path, then build normally with the worker's Docker
daemon. The helper replaces only the known browser-download step with system-dependency
installation plus COPY from the preloaded image. Do not retry CDN mirrors, change
Playwright versions, edit the external kit, or apply this to the final task environment.
An unknown kit version or Dockerfile is a real compatibility error to report.
Auth-only smoke runs are local and skip worker provisioning. A configured controller dry run provisions
and verifies files, but does not invoke capture models.

Verify the environment variable and installed builder before capture. If absent,
report the provisioning gap; do not fetch an unapproved replacement or reconstruct
the proprietary implementation. If project access is missing, direct the
operator to [Helix Support](https://helix.micro1.ai/pipelines/01a154d7-9d9d-7533-9c26-85b2563f63bf/support).
Installing the kit does not prove a successful capture.

## Prepare a capture task

Use the assigned starting source. Read [local-bridge.md](local-bridge.md): stage
inputs locally, sync them, execute in the worker, and fetch media/reports to local
staging. The local recorded inner copies chosen final files into the task. The kit requires an environment Dockerfile,
`task.toml`, task brief, and reference patch. Prepare a disposable outer capture
scaffold from the assigned base and upstream patch in local staging outside the managed task, so
capture can precede the main `helix task author` build. This scaffold is capture
input, not final submission content. If that prerequisite genuinely needs a recorded
session first, report the exception and save/close that preliminary session. The
linked downloaded task remains the eventual submission.

Choose staging outside the configured Helix task root and final `/output`. Replace
the path below with the external capture scaffold (or an already suitable source
task). Never run builder output/jobs inside the managed task:

```bash
kit_dir="${MEDIA_CAPTURE_KIT_DIR:?runtime media kit is missing}"
task_dir="/home/daytona/task-snapshots/ACTUAL_CAPTURE_INPUT_HASH"
capture_stage="/home/daytona/capture-staging/assigned-task"
mkdir -p "$capture_stage"
python3 "$kit_dir/build_media_task.py" "$capture_stage/media-tasks" "$task_dir"
```

The builder accepts `--patch` for an explicit reference patch and `--pr` for staged
PR text when available; inspect installed help before adding flags. The outer agent
can prepare primary-source context. Inspect issue media only for reproduction. Never copy, crop or re-encode
those bytes into the selected output.

## Run capture within the authorized budget

Use the installed library's direct capture path inside the existing worker.
Build the disposable task image after the preparation step above. Follow the
installed API and use native desktop/browser input while recording. The kit's
separate Daytona executor creates more sandboxes and is not part of this workflow.
Never forward credentials. If the stack cannot reproduce the behavior, keep the
diagnostic and follow [recovery](recovery.md); don't fabricate a substitute.

## Audit, inspect, and select

Keep commands, reproduction script, logs and both outputs in private staging.
The kit's Harbor trial audit requires an actual trial, not a direct capture.

Check that the bug capture uses the unfixed source, the fixed capture uses identical
steps, and the repository is restored afterward. Reject copied reference media,
fake interfaces, explanatory overlays, exaggerated settings and input-driver
artifacts. Follow the [caption rule for essential audio](media.md#inspect-and-package).
Use the kit's native input channel while recording. Open actual frames in temporal order;
the kit reward checks basic artifacts, not visual correctness or media necessity.

Use [media selection](media.md#capture-lifecycle) to decide which verified
outputs belong in the prompt. Keep unused comparisons and audit files private.

## Inner-session handoff and cleanup

Give the inner Helix session the chosen media paths, attachment roles and supplied
prompt references for context. It places media in `environment/media/`, mapped to
`/media/...`; the outer saves the prompt with outer-save-text.
Keep the kit's source/documentation, capture task/image, unselected comparisons,
reference patch, and reproduction/audit files outside the final task and solver
environment. Selected broken/working visual outputs are task media, not tooling.
Inspect the final upload inventory rather than assuming an ignored directory is safe.

Keep the kit out of shared base-worker snapshots and published images. The kit creates
private temporary capture images containing its library; keep those private and clean
them up with the capture jobs. Runtime files live in private workers; the controller deletes successful workers and temporarily retains
stopped failed workers for recovery. Retain only permitted selected media and private
review evidence. Preserve the kit's supplied notices without copying its implementation
into this repository or task artifacts.

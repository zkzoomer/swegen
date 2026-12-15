# SDK launcher and persistent remote compute

This is the existing SDK route. For a new task-specific chat or
`client: chat`, use [task-chat](task-chat.md) instead: no SDK launch,
lazy compute setup, operation receipts and explicit finish.

The controller runs both agents on the operator's machine. The outer is a local
Codex SDK thread; the inner is the actual interactive `helix task author` process.
Daytona contains execution copies, the private capture kit, Docker and rv, with no
Helix pairing or task-authoring agent. The final official oracle runs locally.

## Launch contract

For an assigned [bug fix](categories/bug-fix.md) use the existing Helix URL
(`/pipelines/PIPELINE_ID/tasks?task_id=TASK_ID`) and `--pr`. Derive the base,
behavior and reproduction from the PR, issue and supplied references. A nonempty
`--brief-file` can add limits or identify the merged PR instead of a PR flag.

For substantive polish, use `--polish --task-dir <linked-folder>`. The `--pr`
flag can be omitted when the draft or its records identify the same qualifying
PR. [Source eligibility](verification.md#contract-and-environment) still applies.
Do not download over the draft. When prior QC exists, supply the
matching `--resume-from <prior-run>` even if task-root reports were removed.
On resume, read the prior context and staging plus the new polish-resume.json.
Collect restored results before deciding which checks remain valid. Missing
history isn't a fresh budget. Polishing alone never authorizes hosted work.

For a linked polish draft with a CliWorkspaceMarkerV1 or production format 2
marker, startup verifies the task, pipeline and workspace binding locally and
writes helix-task-binding.json. Missing or unknown formats fall back to native
task status. A mismatch stops startup. This check neither updates the marker
nor proves remote freshness. Doctor preflight still queues.

The launcher checks local Helix/Codex authentication,
Python, uv and Docker, downloads the task locally (or verifies --task-dir), and
prepares one assigned private compute worker. It installs the kit and, in
OpenRouter judge mode, the rv credential. Multimodal probes in rv 0.0.152 require Codex regardless of judge mode,
so the launcher transfers the local Codex login over the private SDK file
channel, with directory/file permissions 700/600. It makes one live, bounded Codex
subscription request before either task agent starts. rv forwards the login to probe containers.
It is excluded from task files and review logs and removed before retaining a failed
worker. A successful worker is deleted after evidence transfer. The local outer workspace
receives this skill, JOB.md and the runtime context path. Read context.json; it contains paths and worker ID, no keys.

Current compatible worker snapshots need no rebuild: helper scripts upload at
runtime. The image still includes Helix/Codex binaries for compatibility, but they
do not run remote Helix authoring. Remote Codex access is for rv checks and their
preflight. Existing local credentials are reused;
there is no per-worker Codex device login or Helix expected-account pairing.

Use the [bridge reference](local-bridge.md) for executable commands. The private
Unix socket exposes terminal controls, file snapshots, remote jobs, downloads and
final local oracle. No public listening port or direct incoming connection to the
laptop is needed. Keep the laptop awake and connected throughout execution.

## Readiness and honest limits

- A real inner session must show a usable terminal, accept instructions and
  close cleanly with a verified complete/uploaded Helix journal. For an upload-only
  failure see [trace recovery](local-bridge.md). The inner launch applies tui.resume_cwd="session" through a
  private child-process wrapper, preserving the operator's config and login. It also
  scopes workspace-write roots to the linked task and staging, with network access
  for the supplied bridge; genuine approval requests still go to the outer. These
  child-only settings follow the [Codex configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference). PTY tests establish
  transport behavior, not live task access or upload acceptance.
- The local task is authoritative. The inner makes substantive technical edits;
  small revisions follow [the direct local path](verification.md#small-edits-and-oracle-reuse).
  A request limited to those revisions does not need a launcher/worker. The outer
  writes and saves instruction.md in the task and reasoning.md in the sibling
  reasonings tree with outer-save-text. Do not make final task edits remotely
  and import a ZIP merely to manufacture a recording.
- Reuse worker filesystem, jobs and Docker cache. Sync sends a full initial snapshot
  and then deltas, verifies hashes and reuses unchanged inputs. Clone execution copies
  before mutating tests/probes; do not corrupt cached input snapshots.
- Tier 2 still restricts nonessential service hosts. Docker/GitHub/OpenRouter access
  does not prove every app dependency is reachable. Helix networking stays local.
- Capture uses the kit library directly in the existing worker.
- Use [QC](qc-loop.md) for the initial parallel batch or targeted retries.
- After initial construction or substantive changes, close/save inner sessions and
  use oracle-start. The controller requires a LOCAL oracle with explicit reward 1.0
  covering executable inputs; small revisions can reuse it without another run.
  Remote Harbor reference checks are development evidence, not the final local oracle.

Follow [delivery](helix-workflow.md#package-and-return-default-endpoint) after
qc-finalize. On failure, the controller preserves local work, attempts a recovery
ZIP unless skipped, and stops the worker for the configured retention window.
Logs must download before normal worker deletion.
Hosted rollouts/upload/submission remain separate authorized actions. Do not claim
live nested-session, capture or probe success from offline tests.

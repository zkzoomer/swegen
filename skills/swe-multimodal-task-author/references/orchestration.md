# Local outer/inner workflow with remote compute

The outer plans, captures, reviews, supervises and applies small revisions directly
under [verification.md](verification.md#small-edits-and-oracle-reuse). The recorded
inner constructs the task and makes substantive technical changes. A request only
for small revisions does not enter the full build workflow below. One Daytona
worker runs commands and retains Docker/build cache.
Read [worker-launch.md](worker-launch.md) and [local-bridge.md](local-bridge.md).

1. **Understand the assignment.** The launcher downloads or verifies the supplied
   task locally. Read its template, base/PR and existing contents. Keep one observable
   contract and clear exclusions; do not replace the assigned task or its identity.
   Run cheap compatibility preflight before heavy setup and handle recovery as
   references/recovery.md describes; the outer owns these decisions.
2. **Capture.** Prepare an author-only capture scaffold in local staging, sync it to
   the worker and run the installed kit library there. Capture comparable real broken/
   working behavior, fetch outputs and inspect frames locally. Keep reproduction code,
   reference patches and private tooling outside final task/media. See media.md.
3. **Write staged task text.** The outer MUST write both instruction.md and reasoning.md.
   Save instruction.md in the task and reasoning.md in the matching sibling
   reasonings/<task-folder>/ folder with outer-save-text. Keep reasoning current
   during building and polishing using authoring.md's platform fields.
   Use one short, natural "fix this issue" request with labeled /media references,
   following authoring.md with no first-attempt exceptions. Draft reasoning from
   known facts in staging. Do not stop over contrary human-writing wording.
   Do not ask the inner to assess authorship or expose the outer/AI drafting process.
4. **Open the recorded inner.** Use inner-start/read/send. Supply task-specific brief,
   PR/base, supplied task text, staged media paths, build request and acceptance
   criteria. Do not send this outer orchestration policy as the inner's task brief. The inner
   saves substantive technical changes and can request remote execution via the bridge.
5. **Build and prove behavior remotely.** Sync current task versions. On clean remote
   execution copies, prove starter F2P fail/P2P pass, reference all-pass/reward 1.0,
   valid alternatives accepted and plausible incomplete repairs rejected. Review
   behavior, verifier scope, managed files and leakage before spending on QC. Close/
   save the inner during long remote checks so other jobs can use the local Helix
   queue; reopen for substantive technical edits. Small revisions do not need a session.
6. **Run five remote QC lanes.** Freeze one snapshot and make independent execution
   copies. Run judgment plus gameability, altsolve, leakage and media ablation in
   parallel using qc-run/worker-wait/qc-collect as qc-loop.md defines. No final edits during a batch. Inspect evidence
   before requesting general repairs; review diffs and replay controls. Rerun only
   affected checks. Each probe has at most three substantive runs across the job,
   initial plus two retries, excluding infrastructure failures. Preserve raw attempts
   across revisions. For gameability, repair only realistic solver shortcuts on
   behavior shown by the prompt or media; explain other findings in the rollout
   analysis with evidence. Prepare justified disputes for the final agent chat; keep proof
   and structured QC bookkeeping in staging, not in task commentary files.
7. **Review and finalize prose.** The outer writes simple final reasoning.md from
   actual changes/results, saved with outer-save-text to the external reasonings
   tree. Review its platform fields against the task. Reasoning-only edits leave
   task inputs unchanged and do not require new solver probes or an oracle.
8. **Post-drafting review.** After QC, final prose and folder cleanup, use
   [verification.md's peer-review questions](verification.md#post-drafting-review-before-handoff)
   to check reproduction, realism, verifier fairness and probe conclusions against
   the finished canonical task. Reuse existing evidence and record brief answers in
   staging's validation-summary.md. Repair demonstrated defects through the established
   writing roles and recheck affected conclusions within the existing probe limits.
9. **Verify LOCAL oracle coverage.** Exit/save every opened author segment and
   confirm traceSaved=true. Run oracle-start/status after initial construction or
   substantive execution/grading/environment changes. Reuse full reward for
   unchanged executable inputs after small revisions; do not reopen Helix or
   rerun the oracle just for those edits. Do not bypass writer locks.
10. **Deliver.** Finalize QC on the unchanged task with qc-finalize, including
    evidence-backed disputes when needed. Finalize validation-summary.md in local staging
    with the post-drafting review answers, actual results, hashes, retry/dispute counts,
    trace state, external reasoning path/hash and limitations. The controller uses
    local helix task zip, audits the handoff and saves review evidence before deleting
    the compute worker. On blockers, preserve useful local work and clearly mark the
    recovery handoff incomplete. Upload/evaluation/submission need job authorization.

Task files remain local and authoritative. Local staging/runtime paths come from
context.json; do not reuse historical author-machine paths. Remote execution paths
are /home/daytona/author-staging, /home/daytona/capture-staging and verified
/home/daytona/task-snapshots/<hash>. The last are inputs: copy them before mutation.

Calibration is separate from QC. If hosted evaluation is included, follow the live
ladder and [review-and-calibration.md](review-and-calibration.md): at most one true
weak-model pass, then one or two true Frontier passes out of four. Inspect every
trace. No prompt guarantees those counts. Missing infrastructure, unscored attempts
and absent media are not legitimate task failures.

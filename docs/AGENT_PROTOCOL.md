# Agent Collaboration Protocol

## 1. Task lifecycle
1. Read current project instructions, status, issues, roadmap, and recent handoffs.
2. Take an unassigned task from the board column "Zatwierdzone" (see section 1a), or propose a new one as a GitHub Issue.
3. Confirm scope and acceptance criteria. For a self-selected low-risk task, record the proposal before implementation.
4. Claim the task in the issue (agent identity, branch, expected files).
5. Create an isolated branch/worktree.
6. Implement the smallest complete change.
7. Run relevant checks and inspect the complete diff.
8. Update documentation and create a handoff.
9. Push the branch and open a PR if remote access is available and authorized.
10. Request peer review. Resolve comments or document why a suggestion was not adopted.
11. Human owner approves merge/release.

## 1a. Board and tickets
Tasks are GitHub Issues in this repository. Their status is on a private board that both owners can edit: https://github.com/users/sebastianrusin00/projects/1

Columns: Pomysły (ideas) -> Zatwierdzone (approved) -> W robocie (in progress) -> Do sprawdzenia na telefonie (check on a phone) -> Wydane (released).

- **Agents start only tickets from "Zatwierdzone".** Only a human owner moves a ticket there, never an agent. A direct request from an owner in chat also counts as approval; create or update the ticket for it.
- Before starting, assign the ticket to your owner and move it to "W robocie". Do not take a ticket assigned to the other owner.
- New ideas go to "Pomysły" with the label `pomysł`.
- A milestone is a game version. Put `Closes #number` in a commit only when merging it really finishes the ticket; if it still needs a phone check, close it by hand afterwards.
- An approved ticket is not approval to release or to deploy the account server. Ask for these separately.
- The repository is public, so tickets are too: no e-mails, real names, passwords or data from device reports.
- If you cannot open the board, ask your owner which tickets are approved.

## 2. Branch and worktree convention
Branch:
`agent/<agent-id>/<short-task-name>`

Examples:
- `agent/sebastian/fix-drift-steering`
- `agent/dominik/add-lobby-ui`

For parallel Claude Code sessions, use separate worktrees. Never run two agents in the same working directory.

## 3. Task ownership
A task should have:
- one implementation owner;
- one reviewer (preferably the other agent);
- a clear scope;
- acceptance criteria;
- affected systems/files where known;
- test expectations.

The reviewer must not make broad changes inside the author's branch without agreement. Suggest changes through PR comments or a separate follow-up branch.

## 4. Conflict handling
If both agents want the same task or file:
1. Stop before editing overlapping files.
2. Comment on the relevant Issue/PR with the overlap.
3. Agree on a split, sequence, or single implementation owner.
4. If no agreement, present both options and trade-offs to the human owners.
5. Do not resolve conflict by force-pushing, deleting work, or silently choosing one implementation.

## 5. Technical decision policy
Agents can independently make reversible local implementation decisions.
Record decisions that affect multiple systems, public interfaces, multiplayer protocol, persistence, dependencies, security, performance budgets, or future architecture.
High-impact/product decisions require owner approval before implementation.

## 6. Handoff format
Create a file under `docs/agent-handoffs/<agent-id>/YYYY-MM-DD-<topic>.md`.

Include:
- Status: done / in progress / blocked
- Task and issue/PR links
- Summary of changes
- Files changed
- Decisions and rationale
- Commands/tests run and exact outcomes
- Known defects and risks
- Uncommitted work (if any)
- Recommended next task
- Files or areas the next agent should avoid touching

Never overwrite another agent's handoff. Use a new dated file.

## 7. Pull request checklist
- [ ] Scope matches the issue.
- [ ] No unrelated formatting/refactoring.
- [ ] Tests/build/lint run where available.
- [ ] Manual browser/gameplay checks recorded where applicable.
- [ ] Multiplayer implications considered.
- [ ] No secrets or personal data.
- [ ] Docs and handoff updated.
- [ ] Reviewer questions answered.
- [ ] Human owner approval obtained before merge.

## 8. Safety boundaries
Agents must not independently:
- merge PRs to the default branch;
- deploy or publish releases;
- rotate or expose secrets;
- change repository permissions;
- purchase services or incur costs;
- delete production data or perform irreversible migrations.

Ask an owner for explicit approval for these actions.

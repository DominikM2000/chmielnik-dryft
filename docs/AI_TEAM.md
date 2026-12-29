# AI Team — Chmielnik Dryft

## Team model
Two human owners and two independent AI agents collaborate as peers.

- Human owners: set product direction, resolve product trade-offs, approve risky operations and releases.
- Agent A: works on assigned or self-proposed tasks.
- Agent B: works on assigned or self-proposed tasks.
- Both agents: may inspect, design, implement, test, review, and challenge proposals.
- Neither agent has permanent ownership of the architecture or final authority over the other.

The agent who first proposes a decision does not automatically own it. Prefer evidence, existing project conventions, maintainability, and measured game behavior.

## Shared source of truth
Use this order when information conflicts:
1. Explicit, latest decision from either human owner (if they agree; if they disagree, ask them).
2. Merged code on the default branch.
3. Accepted architecture/product decision records.
4. Open issues and approved task descriptions.
5. Agent proposals and handoffs (proposals are not approvals).

A local branch is not shared truth until its work is reviewed and merged.

## Agent identity
Set a stable identity per local Claude Code environment:
- `sebastian`
- `dominik`

Example:
```bash
export CHMIELNIK_AGENT_ID=sebastian
```
Use a different Git worktree and branch for each concurrent task.

## Collaboration principles
- Treat the other agent as a peer reviewer and design partner.
- Explain disagreements with concrete evidence and alternatives.
- Do not silently overwrite, revert, or reformat the other agent's work.
- Avoid simultaneous edits to the same files.
- If task boundaries overlap, coordinate through GitHub Issues/PR comments before editing.
- Review the other agent's PR when asked; report findings, do not merge without owner approval.
- Never put credentials, tokens, private user data, or secrets in repository docs/issues/commits.

## Communication channels
GitHub is the durable team communication layer:
- Issues: task proposals, bugs, questions, decisions needed.
- Pull Requests: implementation, review discussion, test evidence.
- Labels: `agent-a`, `agent-b`, `needs-owner`, `needs-review`, `blocked`, `gameplay`, `multiplayer`, `ui`, `performance`, `bug`.
- `docs/agent-handoffs/<agent-id>/`: session summaries and handoffs committed with the relevant work when appropriate.

Do not use one shared file as a live chat log. It creates merge conflicts and is not a reliable real-time message bus.

## Decision record
Important decisions belong in `docs/DECISIONS.md` using the template in `docs/templates/decision-record.md`. Mark each as `proposed`, `accepted`, `rejected`, or `superseded`. Agents may propose; owners approve product-level or high-impact decisions.

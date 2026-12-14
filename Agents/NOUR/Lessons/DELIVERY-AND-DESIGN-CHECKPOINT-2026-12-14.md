# Delivery and design discipline — 2026-12-14

Public-safe reusable engineering guidance. This is a dated supplement, not a replacement for the charter or prior lessons.

## Execution
- Inspect the current canonical implementation and its consumers; reconcile concurrent work and the approved roadmap before changes.
- Finish a coherent functional increment, use targeted regressions and normal exact-head CI, and integrate promptly within delegated authority. Green CI does not establish end-to-end functionality or hosted acceptance.
- Avoid repeated polling, redundant audits, speculative infrastructure and status-only commits that invalidate a reviewed head.
- Separate merge authority from migration, rollout, destructive operations and spending. Verify actual database targets and compatibility before coordinated releases.
- Preserve durable handoffs; temporary scratchpads are not a continuity system.

## Design
- Require current screenshots, approved target references and exact artwork before visual changes. If references are missing, do not invent a replacement design.
- Phone-first, accessible touch targets, compact contextual actions, clear hierarchy, shared design tokens and typography, dark/light consistency.
- Replace obsolete styling rather than recoloring legacy containers. Remove superseded CSS only after checking consumers; protect unrelated surfaces.
- Compare actual rendered surfaces against approved references and report missing browser/device evidence separately.
- Trace interaction through routing, authorization, persistence, events and readback. No fake counts, success, ratings or locations.

## Architecture and reliability
- Preserve owning domains and shared capabilities; use narrow ports, not duplicate directories or state authorities.
- Distinguish missing data from confirmed zero. In paired histories orient facts using each record's actual roles, not the roles of the anchor record.
- Replay validation must cover the complete accepted payload, not a subset. Keep terminal-state and cross-domain refusal handling explicit.
- Diagnose infrastructure failures before changing business code. Use a fresh isolated database when destructive reset is not authorized.

## Adoption
Read the MIZAN and MERIDIAN rooms at their current verified branch heads before preparing successor instructions. Extract a concise mandatory core and task-specific recipes; avoid copying full archives into every prompt. Compare measurable delivery, correctness and resource use on bounded real tasks. Preserve authorship and all previous material.

Private project plans, screenshots, operational records, personal information and credentials remain outside this publication. No runtime, deployment, or agent training is claimed by this documentation checkpoint.

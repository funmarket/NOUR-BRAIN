# Decision receipt validator

Run before consequential instructions, restrictions, mutations or completion claims:

    node Agents/NOUR/validation/check.mjs /path/to/private/decision.json

Exit 0 means the receipt passes structural and consistency checks, 1 means rejected, 2 means unreadable or malformed input. Use the synthetic fixtures in ../regression-cases/cases.json as examples. Run tests with node --test Agents/NOUR/validation/decision.test.mjs.

Inputs: stage, action, scope, authority (source, stages, confirmed), evidence (status, source, revision, observation), holds (scope, stage, kind, reason, evidence; full holds additionally require allWorkBlocked and noIndependentWorkEvidence), independentWork (strings), claims (state, label, evidence for verified; save destination/version/readback/contentMatches; assertedComplete if asserting completion), candidate for merge (head, base, ciHead, ciPassed, complete, compatible, triggersChecked, review).

Actual source inspection and genuine authority are required; do not fabricate receipt fields to obtain PASS. The checker cannot independently authenticate its inputs, verify GitHub facts, discover all dependencies, guarantee truthful reasoning, or intercept a model/tool call. It is not the existing Guardian action-authorization evaluator and does not replace it. Use Guardian for action authorization where integrated. No automatic hook or managed enforcement is installed here. If the checker is unavailable, disclose that limitation and apply the same checks manually; never claim execution.

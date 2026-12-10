# Project documentation

This documentation folder is designed to be useful without chat history. Start with the [architecture and handoff guide](./arch/README.md) for the current system, state model, operating constraints, and source map.

| Document | Purpose | Status |
| --- | --- | --- |
| [Architecture and handoff](./arch/README.md) | Canonical current behavior, configuration, KV state, failure handling, operations, and repository map. | Current |
| [v0](./arch/v0.md) | Historical record of the once-daily, news-only baseline before the fallback and twice-daily schedule. | Historical |
| [AI Interview Ladder feature plan](./arch/AI-INTERVIEW-LADDER-PLAN.md) | Design record for the educational fallback; current operational details are in the architecture guide. | Implemented |
| [AI Interview Ladder topic expansion plan](./arch/AI-INTERVIEW-LADDER-TOPIC-EXPANSION-PLAN.md) | Design record of added cards and refinements to the reviewed topic bank. | Implemented |

The repository [README](../README.md) contains setup and deployment commands. The architecture guide repeats the essential runtime details so it can also be handed off independently.

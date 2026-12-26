# Experiments and Publication Roadmap

### First intelligence distribution experiment — Giant AI vs. distributed LLM network

**Can a network of small models on personal devices that review one another's work match the accuracy of a giant model under the same energy budget?**

For example, find routes satisfying multiple constraints in a train timetable derived from public data. One model proposes a route while another looks for missed transfer constraints or counterexamples. A predefined verification program scores the final answer. No real travel records are needed.

1. **Separate technical validation from the main experiment.** Validate independent operation on personal devices, connectivity, communication, cooperation protocols, and continued local operation during disconnections. **The target for the distributed network experiment is at least 1,000 personal devices.** Scale up after verifying device participation and operational feasibility, comparing accuracy, energy consumption, communication costs, and failure rates across scales. This is a target, not a count of secured or tested devices.
2. **Isolate the effect of cooperation.** On the same problems, compare one run of a single model, repeated independent attempts on one device, independent attempts and voting across multiple devices, and mutual review across devices. Start with the same model and separately evaluate combinations of different models.
3. **Measure costs too.** Measure actual power consumption and runtime for each device and compare accuracy at equal total energy consumption (Wh). Also record latency, network traffic, costs, and failure rates. If actual energy consumption cannot be measured, report token counts as a supplementary metric without claiming equal computational cost.
4. **Predefine evaluation criteria.** Fix problem sets, scoring rules, repetition counts, and budgets before evaluation. Report by task whether mutual review improves on repeated attempts and voting under the same budget. Record cases with no improvement or propagated errors. Judge improvements in human cognitive ability solely through the established independent evaluations.

### Preparation for open development

1. Investigate existing open-source projects' communication protocols, distributed inference, privacy approaches, and licenses. Distinguish opportunities for reuse, joint development, and independent development.
2. Test independent operation and memory transfer on personal devices. Document a minimal protocol for exchanging tasks, constraints, answers, evidence, and errors, and verify that multiple devices can cooperate without dependence on a specific model or central server.
3. Consider AI Commander for multi-model collaboration and evaluation, and STARI for user input and result verification. Neither project will be a mandatory dependency.
4. Review repository history and permission to publish materials before release. Distinguish usage terms for code, model weights, and data, and discuss conditions for commercial use and sharing improvements.
5. Document participation and decision-making procedures in English and Korean at publication. Developers can contribute to implementation and reproducibility; other participants can contribute to task design and error review. Publish experiment methods and failures too.

### Prior research and candidates for reuse

This initial review is based on public documents. Implementation maturity, device compatibility, and license suitability have not yet been verified directly.

| Problem to compare | References |
| --- | --- |
| Running separate models, distributing tasks, and combining answers | [Democritus](https://github.com/overcrash66/Democritus) · [Distributed MoA paper](https://arxiv.org/abs/2412.21200) and [experimental code](https://github.com/purbeshmitra/distributed_moa) |
| Agent communication and scope of information sharing | [A2A](https://github.com/a2aproject/A2A) · [IoA](https://github.com/OpenBMB/IoA) · [D-PC Messenger](https://github.com/mikhashev/dpc-messenger) |
| Distributed execution or collaborative training of one model | [Petals](https://github.com/bigscience-workshop/petals) · [EXO](https://github.com/exo-explore/exo) · [Hivemind](https://github.com/learning-at-home/hivemind) |
| Mutual evaluation and benefits at equal cost | [LLM Council](https://github.com/karpathy/llm-council) · [Comparative evaluation of multi-model debate](https://arxiv.org/abs/2502.08788) |
| Idle computing contributions and queue priority | [AI Horde Kudos](https://haidra-org.github.io/AI-Horde/haidra-assets/docs/kudos/) |

## Research publication and independent operation

- **Research credibility** — Publish hypotheses and evaluation criteria in advance. Distinguish majority agreement from correctness, examine model, linguistic, and cultural diversity, minority views, and counterexamples. Record negative outcomes, failures to reproduce, and revision history.
- **Publication order** — Publish the declaration, research questions, first experiment design, and participation methods first; add verification results as they become available. Publish new research materials under the [CoEvoLab Research License v1.0](LICENSE.md). Rights granted for earlier CC BY 4.0 publications remain in effect.
- **Website** — Introduce the founding rationale through questions about co-evolution and intelligence sharing. The research trends section, CoEvo Observatory, will curate news, papers, public projects, and institutional reports across the five research areas. Separate sources, publication dates, original links, summaries, and CoEvo's interpretation. Check duplicates and sources and have humans review items before publishing.
- **Research funding** — First consider voluntary recurring individual contributions. Ensure funding does not confer research decision-making power or exclusive rights to results, and develop a way to disclose income and expenses, including personnel costs. Joint research, contracted work, and public funding are complementary possibilities.
- **Contribution rewards** — Distinguish cash donations, network contributions, and investment rights. Begin by examining the effect of non-transferable, non-redeemable points on cooperation and access.

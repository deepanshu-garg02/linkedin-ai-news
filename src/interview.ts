export interface InterviewTopic {
  id: string;
  area: string;
  level: string;
  question: string;
  notes: readonly string[];
  hashtags: readonly string[];
  references: readonly string[];
}

export type TopicUsageState = Record<string, number>;

export const INTERVIEW_TOPICS = [
  {
    id: "attention",
    area: "LLM Concepts",
    level: "Foundation",
    question: "What does self-attention do in a transformer?",
    notes: [
      "Self-attention lets each token weigh information from other tokens in the sequence when building a contextual representation.",
      "The interaction is context-dependent; attention weights alone are not a complete explanation of a model's reasoning."
    ],
    hashtags: ["#Transformers", "#LLM"],
    references: ["Vaswani et al., Attention Is All You Need (2017), arXiv:1706.03762"]
  },
  {
    id: "embeddings",
    area: "LLM Concepts",
    level: "Foundation",
    question: "What is an embedding, and why is it useful?",
    notes: [
      "An embedding maps an item such as text into a numeric vector that can be compared with other vectors.",
      "Similarity can help retrieve semantically related material, but similarity is not proof that two statements are equivalent or true."
    ],
    hashtags: ["#Embeddings", "#NLP"],
    references: ["Reimers and Gurevych, Sentence-BERT (2019), arXiv:1908.10084"]
  },
  {
    id: "context-windows",
    area: "LLM Concepts",
    level: "Foundation",
    question: "What does a model's context window limit?",
    notes: [
      "A context window limits how much tokenized input and generated output a model can handle in one request.",
      "A larger window can hold more material, but does not guarantee every detail will be used equally well; selecting relevant context still matters."
    ],
    hashtags: ["#LLM", "#GenAI"],
    references: ["OpenAI API documentation, Concepts: Tokens"]
  },
  {
    id: "rag-vs-fine-tuning",
    area: "AI System Design",
    level: "Intermediate",
    question: "When would you choose RAG over fine-tuning?",
    notes: [
      "Retrieval-augmented generation supplies relevant external material at request time, which is useful for changing or private knowledge.",
      "Fine-tuning adjusts model behavior using examples and is often better for consistent task patterns or output formats.",
      "The approaches can be combined; fine-tuning is not a dependable substitute for refreshing a changing knowledge base."
    ],
    hashtags: ["#RAG", "#LLM"],
    references: [
      "Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020), arXiv:2005.11401",
      "OpenAI API documentation, Fine-tuning"
    ]
  },
  {
    id: "parameter-efficient-fine-tuning",
    area: "LLM Concepts",
    level: "Intermediate",
    question: "How do full fine-tuning, LoRA, and QLoRA differ?",
    notes: [
      "Supervised fine-tuning describes learning from example inputs and desired outputs; it does not require updating every model parameter.",
      "LoRA trains small low-rank adapter weights while leaving the base weights frozen. QLoRA combines adapter training with a quantized base model to reduce memory requirements.",
      "These methods trade compute and memory against flexibility and quality; evaluate the resulting model on representative tasks."
    ],
    hashtags: ["#FineTuning", "#LoRA"],
    references: [
      "Hu et al., LoRA: Low-Rank Adaptation of Large Language Models (2021), arXiv:2106.09685",
      "Dettmers et al., QLoRA: Efficient Finetuning of Quantized LLMs (2023), arXiv:2305.14314"
    ]
  },
  {
    id: "supervised-vs-preference-tuning",
    area: "LLM Concepts",
    level: "Advanced",
    question: "How does supervised fine-tuning differ from preference tuning?",
    notes: [
      "Supervised fine-tuning trains on examples of desired responses.",
      "Preference tuning uses comparisons or preference feedback to guide which responses are preferred; RLHF and DPO are different approaches in this area.",
      "These methods can be combined in a training pipeline, and their impact still needs evaluation against the intended behavior."
    ],
    hashtags: ["#FineTuning", "#LLM"],
    references: [
      "Ouyang et al., Training language models to follow instructions with human feedback (2022), arXiv:2203.02155",
      "Rafailov et al., Direct Preference Optimization (2023), arXiv:2305.18290"
    ]
  },
  {
    id: "fine-tuning-data",
    area: "LLM Concepts",
    level: "Intermediate",
    question: "What makes a fine-tuning dataset useful?",
    notes: [
      "Examples should represent the tasks and edge cases the model is expected to handle, with clear and consistent target responses.",
      "More examples do not automatically mean better results; noisy or contradictory examples can teach the wrong behavior.",
      "Keep evaluation examples separate from training data and measure whether the fine-tuned model improves the intended task."
    ],
    hashtags: ["#FineTuning", "#AIEvaluation"],
    references: ["OpenAI API documentation, Fine-tuning"]
  },
  {
    id: "retrieval-quality",
    area: "AI System Design",
    level: "Intermediate",
    question: "Why can chunking affect a RAG system's answer quality?",
    notes: [
      "Retrieval can only provide useful evidence if the right passages are found and preserve enough surrounding context.",
      "Very small chunks can lose context, while very large chunks can add noise; there is no universally best chunk size.",
      "Compare chunking and retrieval choices against representative questions and expected evidence."
    ],
    hashtags: ["#RAG", "#Search"],
    references: ["Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020), arXiv:2005.11401"]
  },
  {
    id: "bm25",
    area: "AI System Design",
    level: "Intermediate",
    question: "When can BM25 be a better retrieval choice than vector search?",
    notes: [
      "BM25 is a sparse ranking method that scores documents using query-term matches, term frequency, and inverse document frequency, with length normalization.",
      "It can work especially well for exact names, identifiers, and rare terms, and does not require an embedding model.",
      "Its strength depends on lexical overlap, so it may miss relevant passages expressed with different wording."
    ],
    hashtags: ["#BM25", "#Search"],
    references: ["Robertson and Zaragoza, The Probabilistic Relevance Framework: BM25 and Beyond (2009)"]
  },
  {
    id: "vector-search",
    area: "AI System Design",
    level: "Intermediate",
    question: "What does vector search retrieve, and what trade-offs matter?",
    notes: [
      "Vector search compares an embedding of a query with embeddings of stored items to find nearby candidates.",
      "Approximate-nearest-neighbor indexes can reduce search time at scale, with trade-offs in recall, memory, and index maintenance.",
      "The embedding model, distance measure, and evaluation data all affect retrieval quality."
    ],
    hashtags: ["#VectorSearch", "#Embeddings"],
    references: ["Malkov and Yashunin, Efficient and Robust Approximate Nearest Neighbor using Hierarchical Navigable Small World Graphs (2018), arXiv:1603.09320"]
  },
  {
    id: "bi-vs-cross-encoders",
    area: "AI System Design",
    level: "Intermediate",
    question: "Why might a search system use both bi-encoders and cross-encoders?",
    notes: [
      "A bi-encoder embeds a query and documents independently, making it efficient to search a large collection.",
      "A cross-encoder scores a query and candidate document together, which can improve relevance judgment but costs more per pair.",
      "A common design retrieves a shortlist with a bi-encoder, then reranks that shortlist with a cross-encoder."
    ],
    hashtags: ["#InformationRetrieval", "#Search"],
    references: [
      "Reimers and Gurevych, Sentence-BERT (2019), arXiv:1908.10084",
      "Nogueira and Cho, Passage Re-ranking with BERT (2019), arXiv:1901.04085"
    ]
  },
  {
    id: "hybrid-retrieval",
    area: "AI System Design",
    level: "Advanced",
    question: "Why combine BM25 with vector search?",
    notes: [
      "BM25 can match exact wording and identifiers, while vector search can find semantically related wording.",
      "Hybrid retrieval combines these complementary candidate sets, often followed by reranking.",
      "The right balance depends on the corpus and query types, so compare retrieval quality on representative examples."
    ],
    hashtags: ["#HybridSearch", "#RAG"],
    references: [
      "Robertson and Zaragoza, The Probabilistic Relevance Framework: BM25 and Beyond (2009)",
      "Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020), arXiv:2005.11401"
    ]
  },
  {
    id: "tool-calling-and-agents",
    area: "AI Agents",
    level: "Intermediate",
    question: "How is tool calling different from an AI agent?",
    notes: [
      "Tool calling lets a model request a structured action, while application code executes the tool and returns its result.",
      "An agent commonly adds an iterative control loop that can choose further actions based on results.",
      "A fixed workflow is often easier to test and control; use an agent loop when the task benefits from flexible, multi-step decisions."
    ],
    hashtags: ["#AIAgents", "#AIEngineering"],
    references: ["OpenAI API documentation, Function calling"]
  },
  {
    id: "evaluation",
    area: "Evals",
    level: "Intermediate",
    question: "How would you evaluate an AI feature before launch?",
    notes: [
      "Start with representative examples tied to the feature's actual user tasks and define what a good outcome means.",
      "Use suitable automated checks and human review; aggregate scores can hide failures on important subsets.",
      "Evaluate changes consistently and monitor real-world outcomes after launch."
    ],
    hashtags: ["#AIEvaluation", "#AIEngineering"],
    references: ["OpenAI API documentation, Evals"]
  },
  {
    id: "grounding-and-hallucinations",
    area: "Evals",
    level: "Intermediate",
    question: "Does retrieval eliminate hallucinations?",
    notes: [
      "Retrieval can give a model relevant evidence, but it does not guarantee the response will use that evidence correctly.",
      "Retrieval quality, source quality, and answer checks all matter; citations should be verified against the cited material."
    ],
    hashtags: ["#ResponsibleAI", "#RAG"],
    references: ["NIST AI 600-1, Artificial Intelligence Risk Management Framework: Generative AI Profile"]
  },
  {
    id: "guardrails-and-evaluation",
    area: "Evals",
    level: "Intermediate",
    question: "What is the difference between guardrails and evaluations?",
    notes: [
      "Guardrails apply checks or limits during use, such as validating inputs or blocking disallowed outputs.",
      "Evaluations measure how a system performs across a test set or real-world tasks.",
      "Guardrails and evaluations address different parts of reliability and are more useful together than as substitutes."
    ],
    hashtags: ["#ResponsibleAI", "#AIEvaluation"],
    references: ["NIST AI 100-1, Artificial Intelligence Risk Management Framework"]
  },
  {
    id: "model-selection-tradeoffs",
    area: "AI System Design",
    level: "Advanced",
    question: "How would you choose between a larger and a smaller model?",
    notes: [
      "Compare quality, latency, cost, reliability, and privacy requirements on representative workloads.",
      "A smaller model may be preferable when it meets the quality bar with lower latency or cost; a larger model is not automatically the better product choice.",
      "Benchmark the actual task and deployment setup rather than relying only on general model rankings."
    ],
    hashtags: ["#MLOps", "#AIEngineering"],
    references: ["Stanford CRFM, Holistic Evaluation of Language Models (HELM), arXiv:2211.09110"]
  },
  {
    id: "quantization",
    area: "LLM Concepts",
    level: "Advanced",
    question: "What trade-off does model quantization introduce?",
    notes: [
      "Quantization represents model values with lower numerical precision, which can reduce memory use and sometimes improve serving efficiency.",
      "The effect on quality and speed depends on the model, quantization method, hardware, and workload.",
      "Measure quality and latency on the target system before choosing a quantized model."
    ],
    hashtags: ["#ModelOptimization", "#LLM"],
    references: ["Frantar et al., GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers (2022), arXiv:2210.17323"]
  },
  {
    id: "production-monitoring",
    area: "AI System Design",
    level: "Advanced",
    question: "What should you monitor after deploying an AI feature?",
    notes: [
      "Track service signals such as latency, errors, and cost alongside quality signals tied to user tasks.",
      "Changes in inputs or usage can affect quality, but a change in data does not by itself mean the model should be retrained.",
      "Monitoring is useful when each signal has an owner and a clear investigation or response path."
    ],
    hashtags: ["#MLOps", "#AIEngineering"],
    references: ["Google, Rules of Machine Learning: Best Practices for ML Engineering"]
  },
  {
    id: "tokenization-and-token-costs",
    area: "LLM Concepts",
    level: "Foundation",
    question: "Why do tokens matter for both model limits and cost?",
    notes: [
      "Models process token IDs rather than whole words; one word can map to multiple tokens, and tokenization differs across models.",
      "Input and output tokens may have different prices and both can count toward a model's context limit.",
      "Estimate with the target model's tokenizer instead of treating word count as an exact substitute."
    ],
    hashtags: ["#LLM", "#AIEngineering"],
    references: ["OpenAI API documentation, Tokens and pricing"]
  },
  {
    id: "kv-cache",
    area: "LLM Concepts",
    level: "Intermediate",
    question: "What does a KV cache save during text generation?",
    notes: [
      "Autoregressive generation can reuse attention keys and values from earlier tokens instead of recomputing them at every step.",
      "The cache reduces repeated computation but consumes memory, so long contexts and many concurrent requests create serving trade-offs.",
      "A KV cache speeds up generation; it is not the same as caching a completed answer."
    ],
    hashtags: ["#LLM", "#Inference"],
    references: ["Kwon et al., Efficient Memory Management for Large Language Model Serving with PagedAttention (2023), arXiv:2309.06180"]
  },
  {
    id: "decoding-controls",
    area: "LLM Concepts",
    level: "Intermediate",
    question: "How do temperature and top-p affect text generation?",
    notes: [
      "Temperature reshapes the next-token probability distribution, while top-p samples from a probability-ranked subset.",
      "These settings influence variability but do not make a model reliably factual or guarantee identical outputs.",
      "Tune them against the task and evaluate the resulting behavior rather than assuming one setting is universally best."
    ],
    hashtags: ["#LLM", "#GenerativeAI"],
    references: ["Holtzman et al., The Curious Case of Neural Text Degeneration (2019), arXiv:1904.09751"]
  },
  {
    id: "prompting-strategies",
    area: "LLM Concepts",
    level: "Foundation",
    question: "When can system instructions and few-shot examples help?",
    notes: [
      "System instructions establish task-level guidance, while few-shot examples demonstrate the kind of input and output desired.",
      "Examples can clarify format or edge cases, but they consume context and can accidentally bias the model toward irrelevant details.",
      "Treat prompts as part of the application interface and test them on representative and adversarial inputs."
    ],
    hashtags: ["#PromptEngineering", "#LLM"],
    references: ["Brown et al., Language Models are Few-Shot Learners (2020), arXiv:2005.14165"]
  },
  {
    id: "structured-outputs",
    area: "LLM Concepts",
    level: "Intermediate",
    question: "What does a structured-output constraint guarantee—and what does it not?",
    notes: [
      "A schema or constrained decoder can make an output conform to a specified structure such as JSON.",
      "Valid structure does not prove that field values are accurate, safe, or supported by evidence.",
      "Validate the response and its meaning separately, and handle refusals or incomplete results explicitly."
    ],
    hashtags: ["#LLM", "#AIEngineering"],
    references: ["OpenAI API documentation, Structured Outputs"]
  },
  {
    id: "multimodal-models",
    area: "LLM Concepts",
    level: "Intermediate",
    question: "What changes when a model accepts images, audio, or video as well as text?",
    notes: [
      "Multimodal systems encode different input types into representations the model can process, often through modality-specific components.",
      "Capabilities and failure modes vary by modality; an image or audio input is not necessarily understood with the same reliability as text.",
      "Evaluate each supported task and consider privacy, data handling, and modality-specific limits."
    ],
    hashtags: ["#MultimodalAI", "#AI"],
    references: ["OpenAI API documentation, Images and audio"]
  },
  {
    id: "reasoning-models",
    area: "LLM Concepts",
    level: "Intermediate",
    question: "What distinguishes a reasoning-focused model from a standard chat model?",
    notes: [
      "Some models are trained or optimized to spend additional computation on multi-step tasks before returning an answer.",
      "More computation can improve some tasks while increasing latency or cost, and does not guarantee correctness.",
      "Assess the final result with task-specific checks; a generated explanation is not proof of the model's internal reasoning."
    ],
    hashtags: ["#ReasoningModels", "#LLM"],
    references: ["OpenAI API documentation, Reasoning models"]
  },
  {
    id: "distillation-and-open-models",
    area: "LLM Concepts",
    level: "Advanced",
    question: "What trade-offs come with distilling or choosing an open-weight model?",
    notes: [
      "Distillation trains a smaller student model to reproduce selected behavior of a larger teacher, but the student may not preserve every capability.",
      "Open-weight models can offer more control over deployment and adaptation, while requiring infrastructure, evaluation, and license review.",
      "Compare quality, total operating cost, privacy, and update requirements for the actual workload."
    ],
    hashtags: ["#OpenSourceAI", "#ModelOptimization"],
    references: [
      "Hinton, Vinyals, and Dean, Distilling the Knowledge in a Neural Network (2015), arXiv:1503.02531",
      "Stanford CRFM, Holistic Evaluation of Language Models (HELM), arXiv:2211.09110"
    ]
  },
  {
    id: "model-routing-and-fallbacks",
    area: "AI System Design",
    level: "Intermediate",
    question: "How can model routing and fallbacks improve an AI product?",
    notes: [
      "Routing can choose a model based on task, quality requirements, latency, or cost; a fallback can handle a provider outage or unsuitable response.",
      "Fallbacks should preserve the required quality and privacy level rather than silently switching to a weaker or incompatible model.",
      "Measure routing accuracy, end-to-end latency, and cost, and make retries safe for side-effecting operations."
    ],
    hashtags: ["#AISystemDesign", "#LLM"],
    references: ["Chen et al., FrugalGPT: How to Use Large Language Models While Reducing Cost and Improving Performance (2023), arXiv:2305.05176"]
  },
  {
    id: "prompt-and-semantic-caching",
    area: "AI System Design",
    level: "Intermediate",
    question: "How do prompt caching and semantic caching differ?",
    notes: [
      "Prompt-prefix caching reuses computation for an identical repeated prefix; semantic caching reuses a prior result for a sufficiently similar query.",
      "Semantic reuse can return stale or user-inappropriate answers if similarity, tenant boundaries, or freshness are handled poorly.",
      "Cache only when correctness, privacy, invalidation, and measured cost or latency benefit are addressed."
    ],
    hashtags: ["#AICaching", "#AIEngineering"],
    references: ["OpenAI API documentation, Prompt caching; Microsoft Azure Architecture Center, Cache-Aside pattern"]
  },
  {
    id: "streaming-and-latency",
    area: "AI System Design",
    level: "Intermediate",
    question: "Why measure time to first token separately from total response time?",
    notes: [
      "Streaming can show partial output early, while total completion time measures when the full response is ready.",
      "Time to first token, total latency, and throughput describe different user and system experiences.",
      "Streaming needs explicit handling for disconnects, partial output, and errors that arrive after generation begins."
    ],
    hashtags: ["#AIEngineering", "#WebDevelopment"],
    references: ["OpenAI API documentation, Streaming responses; WHATWG, Server-Sent Events"]
  },
  {
    id: "inference-serving",
    area: "AI System Design",
    level: "Advanced",
    question: "How do continuous batching and paged attention improve model serving?",
    notes: [
      "Continuous batching can admit new generation requests as others finish instead of waiting for a fixed batch to complete.",
      "PagedAttention manages key-value cache memory in blocks, helping serving systems use GPU memory more flexibly.",
      "These techniques improve utilization under suitable workloads but add serving complexity and do not remove hardware limits."
    ],
    hashtags: ["#Inference", "#MLOps"],
    references: ["Kwon et al., Efficient Memory Management for Large Language Model Serving with PagedAttention (2023), arXiv:2309.06180"]
  },
  {
    id: "speculative-decoding",
    area: "AI System Design",
    level: "Advanced",
    question: "How can speculative decoding reduce generation latency?",
    notes: [
      "A smaller draft model proposes tokens that a larger target model verifies in parallel.",
      "The target model can preserve its output distribution while accepting some draft tokens, but speedups depend on how often proposals are accepted.",
      "Benchmark end-to-end latency and resource use; the technique is not beneficial for every model pair or workload."
    ],
    hashtags: ["#Inference", "#LLM"],
    references: ["Leviathan, Kalman, and Matias, Fast Inference from Transformers via Speculative Decoding (2023), arXiv:2211.17192"]
  },
  {
    id: "batch-vs-online-inference",
    area: "AI System Design",
    level: "Intermediate",
    question: "When should an AI workload use batch inference instead of online requests?",
    notes: [
      "Online inference serves interactive requests with low-latency expectations; batch inference processes many independent items when results can wait.",
      "Batching can improve throughput or reduce cost, but introduces queueing, completion-time, and partial-failure concerns.",
      "Choose based on user latency requirements, provider capabilities, and recovery needs."
    ],
    hashtags: ["#MLOps", "#AIEngineering"],
    references: ["Google Cloud documentation, Batch prediction; AWS Prescriptive Guidance, Batch processing"]
  },
  {
    id: "token-budgets-and-rate-limits",
    area: "AI System Design",
    level: "Intermediate",
    question: "How should an AI service handle token budgets and provider rate limits?",
    notes: [
      "Token budgets bound request size or spend, while provider limits constrain request rate or token throughput.",
      "Queueing, backoff, and user-level quotas can help, but retries should respect deadlines and avoid multiplying load during an outage.",
      "Track both provider usage and per-feature cost so limits protect service quality as well as budget."
    ],
    hashtags: ["#AIEngineering", "#MLOps"],
    references: ["OpenAI API documentation, Rate limits and usage tiers"]
  },
  {
    id: "agent-loop-and-stop-conditions",
    area: "AI Agents",
    level: "Intermediate",
    question: "What makes an agent loop useful, and how should it know when to stop?",
    notes: [
      "An agent loop lets a model choose an action, receive its result, and decide whether another step is needed.",
      "Explicit step, time, and budget limits prevent unbounded loops; completion criteria should be checked by application logic where possible.",
      "A fixed workflow is often safer and easier to test when the steps are already known."
    ],
    hashtags: ["#AIAgents", "#AIEngineering"],
    references: ["Yao et al., ReAct: Synergizing Reasoning and Acting in Language Models (2022), arXiv:2210.03629"]
  },
  {
    id: "planning-and-react",
    area: "AI Agents",
    level: "Intermediate",
    question: "How does the ReAct pattern combine reasoning and tool use?",
    notes: [
      "ReAct interleaves a model's task-oriented reasoning with actions and observations from tools.",
      "A plan can help organize a long task, but plans may become stale when tools return unexpected results.",
      "Validate each action and observation, and do not treat a model's stated reasoning as a guarantee that its action is correct."
    ],
    hashtags: ["#AIAgents", "#AgenticAI"],
    references: ["Yao et al., ReAct: Synergizing Reasoning and Acting in Language Models (2022), arXiv:2210.03629"]
  },
  {
    id: "agent-memory",
    area: "AI Agents",
    level: "Intermediate",
    question: "What is the difference between short-term and long-term agent memory?",
    notes: [
      "Short-term memory holds task context during an interaction; long-term memory persists selected information across tasks or sessions.",
      "Persisted memory can become stale, expose sensitive data, or cross user boundaries if retention and access are not controlled.",
      "Store only information with a clear purpose, provenance, expiry, and deletion policy."
    ],
    hashtags: ["#AIAgents", "#ResponsibleAI"],
    references: ["Park et al., Generative Agents: Interactive Simulacra of Human Behavior (2023), arXiv:2304.03442"]
  },
  {
    id: "model-context-protocol",
    area: "AI Agents",
    level: "Intermediate",
    question: "What problem does the Model Context Protocol address?",
    notes: [
      "MCP defines a standardized way for AI applications to discover and use tools and data exposed by servers.",
      "A protocol standardizes the connection, not the trustworthiness of a tool; clients still need permission checks and input validation.",
      "Treat tool descriptions and returned data as untrusted, and grant only the access needed for the task."
    ],
    hashtags: ["#MCP", "#AIAgents"],
    references: ["Model Context Protocol documentation, Architecture and specification"]
  },
  {
    id: "human-approval-and-checkpoints",
    area: "AI Agents",
    level: "Intermediate",
    question: "When should an agent pause for human approval?",
    notes: [
      "Human approval is valuable before actions that are costly, irreversible, privacy-sensitive, or externally visible.",
      "Checkpoints can preserve task state while waiting, but the approval must be bound to the exact action and relevant context.",
      "Use policy-based controls for routine actions; do not rely on a human prompt as the only safety mechanism."
    ],
    hashtags: ["#AIAgents", "#ResponsibleAI"],
    references: ["NIST AI 100-1, Artificial Intelligence Risk Management Framework; LangGraph documentation, Human-in-the-loop"]
  },
  {
    id: "multi-agent-orchestration",
    area: "AI Agents",
    level: "Advanced",
    question: "When does multi-agent orchestration help more than one agent?",
    notes: [
      "Specialized agents can divide work or provide independent perspectives, coordinated by a handoff or orchestrator-worker design.",
      "Coordination adds latency, cost, failure points, and opportunities for duplicated or conflicting work.",
      "Compare against a single-agent or deterministic baseline before adding agents."
    ],
    hashtags: ["#AIAgents", "#AIArchitecture"],
    references: ["Wu et al., AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation (2023), arXiv:2308.08155"]
  },
  {
    id: "retries-and-idempotency",
    area: "Backend",
    level: "Intermediate",
    question: "Why should retries for AI-backed APIs use idempotency?",
    notes: [
      "A timeout does not reveal whether a remote service completed the request, so a blind retry can duplicate a side effect.",
      "An idempotency key lets a service recognize retries of the same logical operation when the provider supports it.",
      "Use bounded backoff, deadlines, and explicit handling for ambiguous outcomes."
    ],
    hashtags: ["#BackendEngineering", "#Reliability"],
    references: ["AWS Builders' Library, Making retries safe with idempotent APIs"]
  },
  {
    id: "async-jobs-and-queues",
    area: "Backend",
    level: "Intermediate",
    question: "When should a slow AI task run as a background job?",
    notes: [
      "A queue and background worker can decouple long-running work from a short-lived user request.",
      "Production job systems need durable state, retry limits, idempotency, and a way to report progress or failure.",
      "Use synchronous execution when the task is predictably quick and the user needs the result immediately."
    ],
    hashtags: ["#BackendEngineering", "#AIEngineering"],
    references: ["AWS Well-Architected Framework, Serverless Applications Lens; Cloudflare Workflows documentation"]
  },
  {
    id: "authentication-and-tenant-isolation",
    area: "Backend",
    level: "Intermediate",
    question: "How do authentication and tenant isolation protect an AI application?",
    notes: [
      "Authentication establishes who is making a request; authorization determines what that identity may access.",
      "Tenant isolation must apply to prompts, retrieved documents, caches, logs, and background jobs—not only the primary database query.",
      "Keep credentials server-side, scope access narrowly, and test cross-tenant access boundaries."
    ],
    hashtags: ["#BackendEngineering", "#Security"],
    references: ["IETF RFC 6749, The OAuth 2.0 Authorization Framework; OWASP, Authorization Cheat Sheet"]
  },
  {
    id: "data-integrity-and-transactions",
    area: "Backend",
    level: "Intermediate",
    question: "Why do transactions matter in a multi-step AI workflow?",
    notes: [
      "A workflow can fail after one state change but before later changes, leaving records inconsistent.",
      "Transactions make a group of database changes atomic within the database; external API calls usually need separate idempotency or compensation strategies.",
      "Design recovery paths for partial completion rather than assuming a multi-service workflow is one transaction."
    ],
    hashtags: ["#BackendEngineering", "#SystemDesign"],
    references: ["Kleppmann, Designing Data-Intensive Applications (2017), Chapters 7 and 9"]
  },
  {
    id: "input-validation-and-observability",
    area: "Backend",
    level: "Intermediate",
    question: "How do validation and observability prevent silent AI failures?",
    notes: [
      "Validate user inputs and model outputs against explicit limits and schemas before using them.",
      "Structured logs, traces, and metrics can reveal latency, errors, token use, and where a multi-step request failed.",
      "Avoid logging secrets or unnecessary personal data, and alert on actionable failure conditions."
    ],
    hashtags: ["#BackendEngineering", "#MLOps"],
    references: ["OWASP, Input Validation Cheat Sheet; OpenTelemetry documentation"]
  },
  {
    id: "golden-datasets-and-error-analysis",
    area: "Evals",
    level: "Intermediate",
    question: "How do a golden dataset and error analysis work together?",
    notes: [
      "A curated dataset of representative inputs and expected outcomes provides a stable basis for comparing system changes.",
      "Reviewing failures by category can expose gaps that a single aggregate score hides.",
      "Keep evaluation examples separate from training and prompt-development data where practical, and revise the set deliberately."
    ],
    hashtags: ["#AIEvaluation", "#AIEngineering"],
    references: ["OpenAI Evals documentation; NIST AI 600-1, Generative AI Profile"]
  },
  {
    id: "llm-as-a-judge",
    area: "Evals",
    level: "Intermediate",
    question: "When is an LLM judge useful, and how should it be checked?",
    notes: [
      "An LLM judge can score outputs against a rubric or compare candidate answers at scale.",
      "Judges can favor certain styles, positions, or longer answers, so automated scores may disagree with human judgment.",
      "Calibrate against human-reviewed examples and report the rubric, agreement, and known limitations."
    ],
    hashtags: ["#AIEvaluation", "#LLM"],
    references: ["Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (2023), arXiv:2306.05685"]
  },
  {
    id: "retrieval-evaluation",
    area: "Evals",
    level: "Intermediate",
    question: "How can you tell whether a RAG system retrieved useful evidence?",
    notes: [
      "Retrieval evaluation checks whether relevant evidence appears in the retrieved context, separately from whether the final answer is good.",
      "Measures such as context precision and recall need reference judgments and can vary with the dataset and task.",
      "Evaluate retrieval and answer faithfulness independently to locate where a RAG pipeline fails."
    ],
    hashtags: ["#RAG", "#AIEvaluation"],
    references: [
      "Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020), arXiv:2005.11401",
      "Es et al., RAGAS: Automated Evaluation of Retrieval Augmented Generation (2023), arXiv:2309.15217"
    ]
  },
  {
    id: "agent-trajectory-evaluation",
    area: "Evals",
    level: "Advanced",
    question: "Why evaluate an agent's trajectory, not just its final answer?",
    notes: [
      "A correct-looking final answer can hide unnecessary, incorrect, or unsafe intermediate tool actions.",
      "Trajectory evaluation considers action choice, arguments, observations, and whether the agent followed the intended stopping criteria.",
      "Include outcome quality and action safety; a successful task alone does not prove the process was acceptable."
    ],
    hashtags: ["#AIAgents", "#AIEvaluation"],
    references: ["Liu et al., AgentBench: Evaluating LLMs as Agents (2023), arXiv:2308.03688"]
  },
  {
    id: "regression-evals-and-tracing",
    area: "Evals",
    level: "Intermediate",
    question: "How do regression evaluations and traces help improve an AI feature?",
    notes: [
      "A regression evaluation runs a stable set of tasks after a prompt, model, or code change to detect meaningful quality shifts.",
      "Traces connect model calls, retrieval, tools, and timing so a failure can be localized rather than judged only by its final output.",
      "Choose thresholds that reflect user impact, and protect trace data from leaking secrets or sensitive content."
    ],
    hashtags: ["#AIEvaluation", "#Observability"],
    references: ["OpenAI Evals documentation; OpenTelemetry documentation, Traces"]
  },
  {
    id: "user-feedback-loops",
    area: "Evals",
    level: "Intermediate",
    question: "How should user feedback influence an AI system?",
    notes: [
      "Feedback can reveal real-world failure modes that a fixed evaluation set missed.",
      "Feedback is often sparse, biased, or affected by who chooses to respond, so it is not automatically ground truth.",
      "Combine it with review, representative evaluation, and privacy-aware data handling before changing a model or prompt."
    ],
    hashtags: ["#AIEvaluation", "#ResponsibleAI"],
    references: ["NIST AI 600-1, Artificial Intelligence Risk Management Framework: Generative AI Profile"]
  }
] as const satisfies readonly InterviewTopic[];

export function isTopicUsageState(value: unknown): value is TopicUsageState {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(([id, usedAt]) =>
      /^[a-z0-9-]+$/.test(id) &&
      typeof usedAt === "number" &&
      Number.isFinite(usedAt) &&
      usedAt >= 0
    );
}

export function selectNextInterviewTopic(usage: TopicUsageState): InterviewTopic {
  return INTERVIEW_TOPICS.reduce((leastRecent, topic) =>
    (usage[topic.id] ?? 0) < (usage[leastRecent.id] ?? 0) ? topic : leastRecent
  );
}

export function buildInterviewPrompt(topic: InterviewTopic): string {
  return [
    "Write one concise LinkedIn explainer for a technically curious professional preparing for AI interviews.",
    "Target an editorial balance of roughly 65% technical substance and 35% accessible explanation; treat this as a writing guide, not a literal word-count split.",
    "Spend most of the post explaining the AI concept, how it works, and a meaningful limitation or trade-off; use the rest to define jargon briefly and connect it to an intuitive example or practical implication.",
    "Assume the reader has basic technology knowledge. Keep the technical detail interview-worthy without turning the post into a research-paper explanation or relying on a forced analogy.",
    "Use only the reviewed notes below. Do not invent facts, benchmark numbers, citations, or claims beyond those notes.",
    "Open with the interview question or a direct answer, explain necessary terms briefly, and include one practical implication or trade-off.",
    "Write in natural, conversational language. Avoid corporate filler, generic introductions, and engagement-bait endings.",
    "Return only the post body as plain text. The series header and hashtags are added separately.",
    "Do not include Markdown headings, hashtags, URLs, citations, a sources section, or a closing note.",
    "Keep the body under 900 characters.",
    "",
    JSON.stringify({
      area: topic.area,
      level: topic.level,
      question: topic.question,
      reviewedNotes: topic.notes
    })
  ].join("\n");
}

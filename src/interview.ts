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
    area: "Model foundations",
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
    area: "Model foundations",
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
    area: "Model foundations",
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
    area: "AI system design",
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
    area: "Fine-tuning",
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
    area: "Fine-tuning",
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
    area: "Fine-tuning",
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
    area: "AI system design",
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
    area: "Information retrieval",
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
    area: "Information retrieval",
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
    area: "Information retrieval",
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
    area: "Information retrieval",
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
    area: "AI system design",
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
    area: "Evaluation and reliability",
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
    area: "Evaluation and reliability",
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
    area: "Evaluation and reliability",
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
    area: "Production trade-offs",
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
    area: "Production trade-offs",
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
    area: "Production trade-offs",
    level: "Advanced",
    question: "What should you monitor after deploying an AI feature?",
    notes: [
      "Track service signals such as latency, errors, and cost alongside quality signals tied to user tasks.",
      "Changes in inputs or usage can affect quality, but a change in data does not by itself mean the model should be retrained.",
      "Monitoring is useful when each signal has an owner and a clear investigation or response path."
    ],
    hashtags: ["#MLOps", "#AIEngineering"],
    references: ["Google, Rules of Machine Learning: Best Practices for ML Engineering"]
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
    "Aim for the middle ground: clear to a reader who knows basic technology, but substantive enough to show real AI understanding.",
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

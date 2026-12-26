export type ModeType = "mock" | "live";

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  default_workspace_id?: string | null;
  created_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  created_at: string;
}

export interface ProviderInfo {
  name: string;
  key: string;
  configured: boolean;
  mode: ModeType;
  status: string;
  detail: string;
  env_vars: string[];
  models?: string[];
}

export interface ProvidersResponse {
  mode: ModeType;
  storage_mode: "mongodb" | "local_dev_fallback";
  providers: ProviderInfo[];
  available_llm_models: { id: string; label: string; provider: string; recommended?: boolean }[];
  available_embedding_models: { id: string; label: string; provider: string; dimensions: number[] }[];
}

export interface ProjectConstraints {
  quality_target: "balanced" | "high" | "maximum";
  max_latency_ms: number;
  cost_target: "low" | "balanced" | "performance";
}

export interface Project {
  id: string;
  workspace_id: string;
  owner_id: string;
  name: string;
  description: string;
  use_case: string;
  assistant_mode: "general" | "knowledge" | "hybrid";
  llm_provider: string;
  llm_model: string;
  embedding_provider: string;
  embedding_model: string;
  embedding_dimensions: number;
  vector_db: string;
  namespace: string;
  constraints: ProjectConstraints;
  pipeline_status: string;
  active_pipeline_version_id?: string | null;
  document_count: number;
  chunk_count: number;
  query_count: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardSummary {
  total_projects: number;
  total_documents: number;
  total_chunks: number;
  total_queries: number;
  active_deployments: number;
  avg_latency_ms: number;
  mode: ModeType;
  storage_mode: string;
  recent_projects: Project[];
  recent_agent_runs: AgentRun[];
  recent_experiments: Experiment[];
  recent_queries: QueryLog[];
  pipeline_health: {
    healthy: number;
    draft: number;
    failed: number;
    ready_to_deploy: number;
  };
}

export type DocumentStatus =
  | "UPLOADED"
  | "EXTRACTING"
  | "ANALYZING"
  | "CHUNKING"
  | "EMBEDDING"
  | "INDEXING"
  | "COMPLETED"
  | "FAILED"
  | "UPDATING";

export interface DocumentRecord {
  id: string;
  project_id: string;
  workspace_id: string;
  filename: string;
  file_type: string;
  size_bytes: number;
  sha256: string;
  status: DocumentStatus;
  progress: number;
  current_stage: string;
  version: number;
  page_count: number | null;
  section_count: number;
  chunk_count: number;
  embedding_count: number;
  storage_backend: "gridfs" | "local_fs";
  gridfs_file_id: string;
  error?: string | null;
  analysis?: DocumentAnalysis | null;
  last_processed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DocumentSection {
  id: string;
  document_id: string;
  section_key: string;
  heading: string;
  heading_path: string;
  content: string;
  content_hash: string;
  section_type: "prose" | "table" | "code" | "faq" | "list";
  order: number;
  page?: number | null;
}

export interface ChunkRecord {
  id: string;
  project_id: string;
  document_id: string;
  document_version: number;
  section_id?: string | null;
  heading_path: string;
  chunk_index: number;
  text: string;
  content_hash: string;
  token_count: number;
  char_count: number;
  chunking_strategy: string;
  embedding_model: string;
  embedding_dimensions: number;
  vector_id: string;
  metadata: Record<string, unknown>;
  is_active: boolean;
}

export interface DocumentVersionDiff {
  version: number;
  previous_version?: number | null;
  sha256: string;
  unchanged_sections: number;
  changed_sections: number;
  added_sections: number;
  removed_sections: number;
  reused_chunks: number;
  reembedded_chunks: number;
  reason: string;
  status: string;
  created_at: string;
}

export interface DocumentAnalysis {
  content_types: string[];
  has_tables: boolean;
  has_code_blocks: boolean;
  has_faq: boolean;
  heading_depth: number;
  section_count: number;
  avg_section_length: number;
  complexity_score: number;
  estimated_tokens: number;
  recommended_strategy: string;
  summary: string;
}

export interface JobRecord {
  id: string;
  project_id: string;
  job_type: string;
  status: "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";
  progress: number;
  current_stage: string;
  metadata: Record<string, unknown>;
  error?: string | null;
  retry_count: number;
  created_at: string;
  started_at?: string | null;
  completed_at?: string | null;
}

export interface PipelineConfig {
  chunking_strategy:
    | "recursive"
    | "semantic"
    | "structure_aware"
    | "heading_based"
    | "table_aware"
    | "code_aware"
    | "parent_child"
    | "faq_aware";
  chunk_size: number;
  chunk_overlap: number;
  embedding_model: string;
  embedding_dimensions: number;
  vector_namespace: string;
  retrieval_strategy: "dense" | "hybrid";
  top_k: number;
  reranking_enabled: boolean;
  rerank_top_n: number;
  metadata_filters: Record<string, string>;
  llm_model: string;
  temperature: number;
  max_tokens: number;
  system_instructions?: string;
}

export interface PipelineStageInfo {
  id: string;
  name: string;
  category: string;
  status: string;
  duration_ms: number;
  config_summary: string;
  metrics: Record<string, string | number>;
  agent_decision?: string | null;
  error?: string | null;
}

export interface PipelineVersion {
  id: string;
  pipeline_id: string;
  project_id: string;
  version_number: number;
  label: string;
  lifecycle_state: "draft" | "evaluated" | "selected" | "active" | "archived";
  config: PipelineConfig;
  stages: PipelineStageInfo[];
  metrics?: EvaluationMetrics | null;
  reasoning: string;
  mode: ModeType;
  created_at: string;
}

export interface Pipeline {
  id: string;
  project_id: string;
  status: string;
  active_version_id?: string | null;
  active_version?: PipelineVersion | null;
  version_count: number;
  updated_at: string;
}

export interface AgentProfile {
  key: string;
  code: string;
  name: string;
  role: string;
  description: string;
  status: string;
  last_run_at?: string | null;
  last_summary?: string | null;
}

export interface AgentDecision {
  id: string;
  agent_key: string;
  stage: string;
  title: string;
  rationale: string;
  parameters: Record<string, unknown>;
  confidence: number;
  created_at: string;
}

export interface AgentRun {
  id: string;
  project_id: string;
  job_id?: string | null;
  agent_key: string;
  agent_name: string;
  role: string;
  status: "IDLE" | "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED" | "WAITING";
  current_task: string;
  summary: string;
  decisions: AgentDecision[];
  logs: string[];
  error?: string | null;
  mode: ModeType;
  started_at: string;
  completed_at?: string | null;
}

export interface EvaluationMetrics {
  recall_at_k: number;
  precision_at_k: number;
  mrr: number;
  ndcg: number;
  context_relevance: number;
  answer_relevance: number;
  faithfulness: number;
  avg_latency_ms: number;
  total_tokens: number;
  estimated_cost_usd: number;
  k: number;
  metric_basis: {
    deterministic: string[];
    model_based: string[];
  };
}

export interface EvaluationCaseResult {
  id: string;
  question: string;
  expected_doc_ids: string[];
  expected_keywords: string[];
  retrieved_chunk_ids: string[];
  retrieved_doc_names: string[];
  retrieved_scores: number[];
  generated_answer: string;
  recall_at_k: number;
  precision_at_k: number;
  reciprocal_rank: number;
  ndcg: number;
  context_relevance: number;
  answer_relevance: number;
  faithfulness: number;
  latency_ms: number;
  tokens_used: number;
  passed: boolean;
}

export interface EvaluationRun {
  id: string;
  project_id: string;
  pipeline_version_id: string;
  pipeline_label: string;
  dataset_id: string;
  dataset_name: string;
  total_cases: number;
  passed_cases: number;
  status: "RUNNING" | "COMPLETED" | "FAILED";
  metrics: EvaluationMetrics;
  cases: EvaluationCaseResult[];
  mode: ModeType;
  created_at: string;
  completed_at?: string | null;
}

export interface EvaluationDataset {
  id: string;
  project_id: string;
  name: string;
  version: number;
  question_count: number;
  items: {
    id: string;
    question: string;
    expected_doc_ids: string[];
    expected_doc_names: string[];
    expected_keywords: string[];
    expected_answer_hint: string;
  }[];
  created_at: string;
}

export interface ExperimentCandidate {
  id: string;
  label: string;
  pipeline_version_id?: string | null;
  config: PipelineConfig;
  metrics?: EvaluationMetrics | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  score: number;
  delta_recall_pp?: number | null;
  execution_ms: number;
  error?: string | null;
}

export interface Experiment {
  id: string;
  project_id: string;
  name: string;
  description: string;
  dataset_id?: string | null;
  status: "DRAFT" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  baseline_config: PipelineConfig;
  candidates: ExperimentCandidate[];
  winner_candidate_id?: string | null;
  agent_recommendations: string[];
  mode: ModeType;
  created_at: string;
  completed_at?: string | null;
}

export interface Citation {
  index: number;
  chunk_id: string;
  document_id: string;
  document_name: string;
  heading_path: string;
  excerpt: string;
  score: number;
}

export interface QueryTrace {
  query_id: string;
  original_query: string;
  embedding_model: string;
  embedding_status: string;
  retrieved_candidates: {
    chunk_id: string;
    document_id: string;
    document_name: string;
    heading_path: string;
    text: string;
    vector_score: number;
    rerank_score?: number | null;
  }[];
  reranking_enabled: boolean;
  context_preview: string;
  answer: string;
  citations: Citation[];
  pipeline_version_id: string;
  pipeline_label: string;
  latency_ms: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  estimated_cost_usd: number;
  grounded: boolean;
  mode: ModeType;
}

export interface ConversationMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  trace?: QueryTrace | null;
  feedback?: "up" | "down" | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  project_id: string;
  title: string;
  messages: ConversationMessage[];
  created_at: string;
  updated_at: string;
}

export type DeploymentStatus =
  | "DRAFT"
  | "TESTING"
  | "PUBLISHED"
  | "PAUSED"
  | "FAILED"
  | "REVOKED";

export type DeploymentAccessMode =
  | "private"
  | "shareable"
  | "password"
  | "public";

export interface Deployment {
  id: string;
  project_id: string;
  name: string;
  slug: string;
  chatbot_url: string;
  api_endpoint: string;
  pipeline_version_id: string;
  pipeline_label: string;
  status: DeploymentStatus;
  access_mode: DeploymentAccessMode;
  welcome_message: string;
  rate_limit_per_min: number;
  total_queries: number;
  history: { action: string; pipeline_version_id: string; at: string; note: string }[];
  created_at: string;
  updated_at: string;
}

export interface ApiKeyRecord {
  id: string;
  project_id: string;
  name: string;
  prefix: string;
  rate_limit_per_min: number;
  request_count: number;
  last_used_at?: string | null;
  revoked: boolean;
  created_at: string;
}

export interface QueryLog {
  id: string;
  project_id: string;
  deployment_id?: string | null;
  source: "playground" | "hosted_chat" | "api";
  query: string;
  answer_preview: string;
  status: "SUCCESS" | "FAILED" | "UNANSWERED";
  latency_ms: number;
  tokens_used: number;
  estimated_cost_usd: number;
  pipeline_version_id: string;
  pipeline_label: string;
  retrieved_docs: string[];
  feedback?: "up" | "down" | null;
  error?: string | null;
  trace?: QueryTrace | null;
  created_at: string;
}

export interface AnalyticsResponse {
  total_queries: number;
  unique_sessions: number;
  failed_queries: number;
  unanswered_queries: number;
  avg_latency_ms: number;
  p50_latency_ms: number;
  p95_latency_ms: number;
  total_tokens: number;
  estimated_cost_usd: number;
  cost_basis: string;
  positive_feedback: number;
  negative_feedback: number;
  volume_series: { date: string; queries: number; avg_latency_ms: number; failed: number }[];
  common_queries: { query: string; count: number }[];
  unanswered_list: { query: string; created_at: string }[];
  deployment_usage: { name: string; slug: string; queries: number; status: string }[];
  mode: ModeType;
}

/**
 * Proposed v2 domain contracts. Design material, not a deployed API or runtime schema.
 * Validate JSON, permissions, IDs, limits and invariants at runtime as well.
 */
export type Id = string;
export type IsoTimestamp = string;
export type Revision = string;
export type ContentKind =
  | 'release' | 'resource' | 'developer-anatomy' | 'concept-lesson'
  | 'playground' | 'project' | 'decision-pattern' | 'research-reading';
export type ReviewState = 'candidate' | 'draft' | 'needs-review' | 'published' | 'archived';

export interface SourceBase {
  id: Id;
  retrievedAt: IsoTimestamp;
  contentHash: string;
}
export type SourceReference =
  | (SourceBase & { kind: 'web'; url: string; publishedAt?: IsoTimestamp; locator?: string })
  | (SourceBase & { kind: 'code'; repository: string; commitSha: string; path: string;
      symbol?: string; startLine?: number; endLine?: number })
  | (SourceBase & { kind: 'run'; runId: Id; artifactId: Id; environmentId: Id; locator: string });

export interface SupportedClaim {
  id: Id;
  text: string;
  basis: 'vendor-statement' | 'documentation' | 'code-inspection' | 'observed-run' | 'inference';
  sourceReferenceIds: readonly Id[];
  uncertainty?: string;
  reviewedAt?: IsoTimestamp;
}

export interface ContentFacets {
  topicIds: readonly Id[];
  goalIds: readonly Id[];
  depth: 'introductory' | 'applied' | 'implementation' | 'research';
  estimatedMinutes?: number; // editorial estimate, not a guarantee
  setup: 'none' | 'light' | 'substantial' | 'unknown';
  access: 'free-software' | 'free-tier' | 'paid' | 'mixed' | 'unknown';
  runtime: readonly ('browser' | 'local' | 'api' | 'hosted-service')[];
}

export interface ContentBase {
  id: Id;
  kind: ContentKind;
  revision: Revision;
  title: string;
  summary: string;
  reviewState: ReviewState;
  facets: ContentFacets;
  sources: readonly SourceReference[];
  claims: readonly SupportedClaim[];
  discoveredAt: IsoTimestamp;
  checkedAt?: IsoTimestamp;
  relatedContentIds: readonly Id[];
}

export interface Release extends ContentBase {
  kind: 'release';
  subjectId: Id; // resource/model/product identity, separate from this release
  releasedAt?: IsoTimestamp;
  availability: 'announced' | 'preview' | 'rolling-out' | 'available' | 'unknown';
  changes: readonly { summary: string; claimIds: readonly Id[] }[];
  previousReleaseId?: Id;
}

export interface Resource extends ContentBase {
  kind: 'resource';
  resourceType: 'repository' | 'skill' | 'model' | 'tool' | 'protocol' | 'service';
  homepage: string;
  repository?: string;
  license?: string;
  developerAnatomyIds: readonly Id[];
  setupInstructionsContentId?: Id;
}

export interface SymbolReference {
  sourceReferenceId: Id;
  symbol: string;
  role: string;
}
export interface ExecutionExplanationStep {
  id: Id;
  title: string;
  explanation: string;
  symbols: readonly SymbolReference[];
  claimIds: readonly Id[];
  edgeBasis: 'statically-observed' | 'observed-in-run' | 'inferred';
}
export interface DeveloperAnatomy extends ContentBase {
  kind: 'developer-anatomy';
  resourceId: Id;
  snapshotReferenceId: Id;
  outcome: string;
  entryPoints: readonly SymbolReference[];
  executionPath: readonly ExecutionExplanationStep[];
  decisions: readonly { question: string; observedMechanism: string; analysis: string;
    alternatives: readonly string[]; claimIds: readonly Id[] }[];
  rebuildLessonId: Id;
  failureLabId?: Id;
  testedEnvironmentIds: readonly Id[];
}

export type LessonBlock =
  | { id: Id; kind: 'prose'; markdown: string; claimIds: readonly Id[] }
  | { id: Id; kind: 'diagram'; diagramId: Id; textAlternative: string }
  | { id: Id; kind: 'code'; language: string; sourceReferenceId?: Id; snippet: string; explanation: string }
  | { id: Id; kind: 'worked-example'; input: string; expectedOutput: string; reasoning: string }
  | { id: Id; kind: 'prediction'; prompt: string; feedback: string }
  | { id: Id; kind: 'exercise'; playgroundId: Id; objective: string; assessmentId: Id }
  | { id: Id; kind: 'recall'; prompt: string; feedback: string; assessmentId: Id }
  | { id: Id; kind: 'evidence'; artifactTypes: readonly ArtifactType[]; rubricId: Id };

export interface Lesson extends ContentBase {
  kind: 'concept-lesson';
  outcome: string;
  prerequisiteConceptIds: readonly Id[];
  teachesConceptIds: readonly Id[];
  blocks: readonly LessonBlock[];
  misconceptionIds: readonly Id[];
  nextLessonIds: readonly Id[];
}

export type ArtifactType = 'explanation' | 'code' | 'test-result' | 'diagram' | 'experiment' | 'case-study';
export interface Artifact {
  id: Id;
  ownerId: Id;
  type: ArtifactType;
  storageReference: string; // opaque authorized storage reference, not a public URL by default
  contentHash: string;
  createdAt: IsoTimestamp;
  relatedLessonId?: Id;
  relatedRunId?: Id;
  visibility: 'private' | 'explicitly-published';
}

export type ProgressPayload =
  | { kind: 'encountered'; blockId?: Id }
  | { kind: 'response-submitted'; assessmentId: Id; responseArtifactId: Id }
  | { kind: 'assessment-recorded'; assessmentId: Id;
      assessor: 'self-report' | 'deterministic-check' | 'human' | 'model-assisted';
      result: 'needs-work' | 'meets-rubric' | 'inconclusive'; evidenceArtifactIds: readonly Id[] }
  | { kind: 'artifact-attached'; artifactId: Id }
  | { kind: 'review-scheduled'; dueAt: IsoTimestamp; reason: string };
export interface ProgressEvent {
  id: Id; // idempotency identity, not an array index
  actorId: Id;
  lessonId: Id;
  lessonRevision: Revision;
  occurredAt: IsoTimestamp;
  receivedAt?: IsoTimestamp;
  deviceId: Id;
  payload: ProgressPayload;
}

export interface Concept {
  id: Id;
  title: string;
  prerequisiteIds: readonly Id[]; // validate references and DAG invariant
  lessonIds: readonly Id[];
}
export interface RoadmapNode {
  id: Id;
  lessonId: Id;
  requiredNodeIds: readonly Id[];
  completionRule: 'self-report-allowed' | 'assessment' | 'artifact-rubric';
  optional: boolean;
}
export interface Roadmap {
  id: Id;
  revision: Revision;
  goal: string;
  nodes: readonly RoadmapNode[];
}

export type RunScope =
  | { kind: 'personal'; userId: Id }
  | { kind: 'team'; tenantId: Id; teamId: Id; userId: Id }
  | { kind: 'organization'; tenantId: Id; userId: Id };
export interface RunBudget {
  maximumSteps: number;
  maximumWallClockMs: number;
  maximumInputTokens?: number;
  maximumOutputTokens?: number;
  maximumCostMinorUnits?: number;
  currency?: string;
}
export interface ToolPermission {
  id: Id;
  toolId: Id;
  connectionReference?: Id; // server-side reference, never a serialized credential
  operations: readonly ('read' | 'draft' | 'propose-write')[];
  resourceSelectors: readonly string[];
}
export type WorkflowNode =
  | { id: Id; kind: 'retrieve'; corpusId: Id }
  | { id: Id; kind: 'transform'; transformId: Id }
  | { id: Id; kind: 'model'; promptRevisionId: Id; modelPolicyId: Id }
  | { id: Id; kind: 'branch'; conditionId: Id }
  | { id: Id; kind: 'review'; rubricId: Id }
  | { id: Id; kind: 'approval'; proposedActionSchemaId: Id }
  | { id: Id; kind: 'tool'; permissionId: Id; argumentSchemaId: Id };
export interface WorkflowDefinition {
  id: Id;
  revision: Revision;
  mode: 'simulation' | 'bounded-real-run';
  nodes: readonly WorkflowNode[];
  edges: readonly { from: Id; to: Id; conditionId?: Id }[];
  permissions: readonly ToolPermission[];
  budget: RunBudget;
  // Execution must additionally validate scope, permissions, approvals and bounded loops.
}
export interface WorkflowRun {
  id: Id;
  definitionId: Id;
  definitionRevision: Revision;
  scope: RunScope;
  state: 'queued' | 'running' | 'paused' | 'succeeded' | 'failed' | 'cancelled';
  budget: RunBudget;
  traceArtifactId?: Id;
}

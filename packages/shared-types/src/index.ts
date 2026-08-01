export type EntityType =
  | 'PERSON'
  | 'DYNASTY'
  | 'KINGDOM'
  | 'EVENT'
  | 'PLACE'
  | 'DOCUMENT'
  | 'PARTY'
  | 'GOVERNMENT'
  | 'ARCHAEOLOGY'
  | 'INSCRIPTION'
  | 'TREATY'
  | 'CONSTITUTION'
  | 'BOOK'
  | 'RELIGION'
  | 'IDEOLOGY';

export type RelationshipType =
  | 'FATHER_OF'
  | 'MOTHER_OF'
  | 'CHILD_OF'
  | 'SPOUSE_OF'
  | 'SIBLING_OF'
  | 'FOUNDED'
  | 'FOUNDED_BY'
  | 'RULED'
  | 'RULED_BY'
  | 'MEMBER_OF'
  | 'LED'
  | 'LED_BY'
  | 'PARTICIPATED_IN'
  | 'HAPPENED_IN'
  | 'LOCATED_IN'
  | 'LOCATED_AT'
  | 'BORN_IN'
  | 'DIED_IN'
  | 'SIGNED'
  | 'SIGNED_BY'
  | 'CREATED'
  | 'CREATED_BY'
  | 'REFERENCES'
  | 'PRECEDED_BY'
  | 'SUCCEEDED_BY'
  | 'ALLIED_WITH'
  | 'OPPOSED'
  | 'BELONGS_TO'
  | 'INCLUDES'
  | 'DISCOVERED_AT'
  | 'DATED_TO_PERIOD'
  | 'CAUSED'
  | 'RESULTED_IN'
  | 'CAPITAL_OF'
  | 'INFLUENCED'
  | 'INFLUENCED_BY';

export type EvidenceLevel =
  | 'MYTHOLOGY'
  | 'ORAL_TRADITION'
  | 'ARCHAEOLOGICAL'
  | 'EPIGRAPHIC'
  | 'CONTEMPORARY_DOCUMENT'
  | 'HISTORICAL_CONSENSUS'
  | 'MODERN_SCHOLARSHIP'
  | 'OPINION';

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CERTAIN';

export type DatePrecision = 'MILLENNIUM' | 'CENTURY' | 'DECADE' | 'YEAR' | 'MONTH' | 'DAY';

export interface HistoricalDate {
  year?: number;
  month?: number;
  day?: number;
  approximate?: boolean;
  precision: DatePrecision;
  bc?: boolean;
  displayText: string;
}

export interface Citation {
  id: string;
  author?: string;
  title: string;
  publisher?: string;
  year?: number;
  bc?: boolean;
  page?: string;
  url?: string;
  archiveUrl?: string;
  evidenceLevel: EvidenceLevel;
  confidence: ConfidenceLevel;
  notes?: string;
}

export interface ScholarlyView {
  id: string;
  scholar: string;
  position: string;
  evidence: string;
  citationId: string;
}

export interface DisputedFact {
  id: string;
  topic: string;
  views: ScholarlyView[];
  consensusViewId?: string;
}

export interface BaseEntity {
  id: string;
  type: EntityType;
  name: string;
  alternateNames?: string[];
  nepaliName?: string;
  summary: string;
  description?: string;
  startDate?: HistoricalDate;
  endDate?: HistoricalDate;
  citations: string[];
  disputes?: DisputedFact[];
  tags?: string[];
  imageUrl?: string;
}

export interface Person extends BaseEntity {
  type: 'PERSON';
  birthDate?: HistoricalDate;
  deathDate?: HistoricalDate;
  birthPlaceId?: string;
  deathPlaceId?: string;
  education?: string[];
  occupations?: string[];
  ideologies?: string[];
  quotes?: { text: string; context?: string; citationId: string }[];
  achievements?: string[];
  controversies?: string[];
}

export interface Dynasty extends BaseEntity {
  type: 'DYNASTY';
  founderId?: string;
  capitalId?: string;
  language?: string;
  religion?: string;
  rulerIds: string[];
}

export interface Kingdom extends BaseEntity {
  type: 'KINGDOM';
  capitalId?: string;
  dynastyIds?: string[];
  territoryDescription?: string;
}

export interface Event extends BaseEntity {
  type: 'EVENT';
  eventDate: HistoricalDate;
  endDate?: HistoricalDate;
  locationIds: string[];
  participants?: { entityId: string; role: string }[];
  causes?: string[];
  consequences?: string[];
  casualties?: { count?: number; description: string; citationId: string }[];
}

export interface Place extends BaseEntity {
  type: 'PLACE';
  latitude?: number;
  longitude?: number;
  placeType: 'CITY' | 'REGION' | 'RIVER' | 'MOUNTAIN' | 'MONUMENT' | 'TEMPLE' | 'ARCHAEOLOGICAL_SITE' | 'OTHER';
  currentName?: string;
  ancientNames?: string[];
  kingdomIds?: string[];
}

export interface Document extends BaseEntity {
  type: 'DOCUMENT' | 'TREATY' | 'CONSTITUTION' | 'BOOK';
  documentType: 'CONSTITUTION' | 'TREATY' | 'PROCLAMATION' | 'LAW' | 'REPORT' | 'LETTER' | 'SPEECH' | 'BOOK' | 'JOURNAL_ARTICLE' | 'NEWSPAPER';
  language?: string;
  authorIds?: string[];
  signatoryIds?: string[];
  fullTextUrl?: string;
  archiveUrl?: string;
}

export interface Party extends BaseEntity {
  type: 'PARTY';
  foundingDate?: HistoricalDate;
  dissolvedDate?: HistoricalDate;
  ideology?: string[];
  founderIds?: string[];
  headquartersPlaceId?: string;
  electionHistory?: { year: number; result: string; seats?: number; citationId: string }[];
  coalitionMemberOf?: string[];
}

export interface Archaeology extends BaseEntity {
  type: 'ARCHAEOLOGY';
  artifactType: 'EXCAVATION_SITE' | 'ANCIENT_CITY' | 'TEMPLE' | 'COIN' | 'POTTERY' | 'STATUE' | 'INSCRIPTION' | 'MUSEUM';
  discoveryDate?: HistoricalDate;
  discovererIds?: string[];
  material?: string;
  dimensions?: string;
  carbonDating?: { date: string; method: string; citationId: string };
  locationId?: string;
}

export interface Relationship {
  id: string;
  fromEntityId: string;
  toEntityId: string;
  type: RelationshipType;
  startDate?: HistoricalDate;
  endDate?: HistoricalDate;
  description?: string;
  citations: string[];
  evidenceLevel: EvidenceLevel;
}

export type Entity =
  | Person
  | Dynasty
  | Kingdom
  | Event
  | Place
  | Document
  | Party
  | Archaeology;

export interface KnowledgeGraphData {
  entities: Entity[];
  relationships: Relationship[];
  citations: Record<string, Citation>;
}

export interface TimelineItem {
  id: string;
  entityId: string;
  title: string;
  date: HistoricalDate;
  endDate?: HistoricalDate;
  type: EntityType;
  color: string;
  summary: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: EntityType;
  sublabel?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: RelationshipType;
}

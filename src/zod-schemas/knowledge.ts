import { zid } from "convex-helpers/server/zod4";
import * as z from "zod";
import { zodTable } from "./helpers";

/**
 * Document types for knowledge base
 */
export const documentTypeSchema = z.enum([
  "pdf",
  "docx",
  "txt",
  "url",
  "faq",
]);

/**
 * Document processing status
 */
export const documentStatusSchema = z.enum([
  "processing",
  "ready",
  "error",
]);

/**
 * Knowledge documents table - Source documents for RAG
 */
export const knowledgeDocumentsTable = zodTable("knowledgeDocuments", {
  botId: zid("bots"),
  name: z.string().min(1),
  type: documentTypeSchema,
  sourceUrl: z.string().url().optional().describe("For URL-type documents"),
  storageId: z.string().optional().describe("Convex storage ID for uploaded files"),
  status: documentStatusSchema.default("processing"),
  chunkCount: z.number().optional(),
  lastSyncedAt: z.number().optional(),
  errorMessage: z.string().optional(),
});

/**
 * Chunk metadata
 */
export const chunkMetadataSchema = z.object({
  pageNumber: z.number().optional(),
  section: z.string().optional(),
  heading: z.string().optional(),
});

/**
 * Knowledge chunks table - Embedded text chunks for vector search
 */
export const knowledgeChunksTable = zodTable("knowledgeChunks", {
  documentId: zid("knowledgeDocuments"),
  botId: zid("bots").describe("Denormalized for efficient filtering"),
  content: z.string(),
  embedding: z.array(z.number()).describe("Vector embedding (1536 dimensions for OpenAI ada-002)"),
  metadata: chunkMetadataSchema.default({}),
});

export type DocumentType = z.infer<typeof documentTypeSchema>;
export type DocumentStatus = z.infer<typeof documentStatusSchema>;
export type KnowledgeDocument = z.infer<typeof knowledgeDocumentsTable.schema>;
export type InsertKnowledgeDocument = z.infer<typeof knowledgeDocumentsTable.insertSchema>;
export type UpdateKnowledgeDocument = z.infer<typeof knowledgeDocumentsTable.updateSchema>;
export type ChunkMetadata = z.infer<typeof chunkMetadataSchema>;
export type KnowledgeChunk = z.infer<typeof knowledgeChunksTable.schema>;
export type InsertKnowledgeChunk = z.infer<typeof knowledgeChunksTable.insertSchema>;
export type UpdateKnowledgeChunk = z.infer<typeof knowledgeChunksTable.updateSchema>;

import { zodTable } from "./helpers";
import * as z from "zod";

/**
 * Users table - Core user identity linked to WorkOS
 */
export const usersTable = zodTable("users", {
  workosUserId: z.string().describe("WorkOS user identifier"),
  email: z.string().email(),
  name: z.string(),
  avatarUrl: z.string().url().optional(),
});

export type User = z.infer<typeof usersTable.schema>;
export type InsertUser = z.infer<typeof usersTable.insertSchema>;
export type UpdateUser = z.infer<typeof usersTable.updateSchema>;

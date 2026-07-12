import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as bcrypt from "bcryptjs";
import * as schema from "./schema";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function run() {
  console.log("Seeding database...");
  const sql = neon(process.env.DATABASE_URL!);
  const db = drizzle(sql, { schema });

  const email = process.env.ADMIN_EMAIL || "rizdian31@gmail.com";
  const password = process.env.ADMIN_PASSWORD || "supersecurepassword123";

  const passwordHash = await bcrypt.hash(password, 10);
  await db.delete(schema.admins);
  await db.insert(schema.admins).values({
    email,
    passwordHash,
  });

  console.log("Admin seeded successfully!");
}

run().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});

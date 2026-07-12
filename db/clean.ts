import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function run() {
  console.log("Cleaning database...");
  const sql = neon(process.env.DATABASE_URL!);
  await sql`DROP TABLE IF EXISTS admins, certificates, experiences, blog_posts, __drizzle_migrations CASCADE;`;
  console.log("Database cleaned successfully!");
}

run().catch((err) => {
  console.error("Cleaning failed:", err);
  process.exit(1);
});

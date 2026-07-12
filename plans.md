# 🚀 Full Plan: Portfolio Website — icaluwu.site

**Owner:** Teuku Vaickal Rizki Irdian (Ical)
**Stack:** Next.js 16 + Vercel + Neon Postgres
**Domain:** icaluwu.site
**Repo:** GitHub Private
**Tema Desain:** Bright, tema visual terinspirasi Kitagawa Marin (My Dress-Up Darling) — dibuat **maskulin**, bukan feminim

---

## 1. Ringkasan Proyek

Website portfolio pribadi dengan:
- Landing page (Hero, About, Skills, Projects showcase)
- CRUD **Certificate** (sertifikasi BNSP, Dicoding, dll)
- CRUD **Experience** (riwayat kerja/organisasi/proyek)
- CRUD **Blog** (artikel teknis, catatan belajar, dsb)
- Full SEO (metadata dinamis, JSON-LD, OG image, sitemap otomatis)
- Admin dashboard dengan auth (hanya Ical yang bisa CRUD)
- Deploy di Vercel dengan Neon sebagai database

---

## 2. Tech Stack

| Layer | Teknologi | Alasan |
|---|---|---|
| Framework | **Next.js 16** (App Router, React Server Components) | SSR/SSG native, SEO-friendly, integrasi Vercel mulus |
| Hosting | **Vercel** | Auto-deploy dari GitHub, edge functions, image optimization |
| Database | **Neon Postgres** (serverless) | Free tier cukup, branching DB utk staging, native Vercel integration |
| ORM | **Drizzle ORM** (lebih ringan & type-safe dibanding Prisma untuk serverless/edge) | Cold start lebih cepat di Vercel edge |
| Auth | **NextAuth.js v5 (Auth.js)** dengan Credentials Provider (email+password admin only) | Simple, aman, tidak perlu OAuth kompleks utk 1 admin |
| Styling | **Tailwind CSS v4** + **shadcn/ui** | Cepat vibecoding, konsisten, gampang di-custom sesuai tema |
| Rich Text Editor | **Tiptap** (untuk blog CRUD) | Editor WYSIWYG modern, markdown-friendly |
| Image Hosting | **Vercel Blob Storage** | Native integration, gampang untuk upload gambar sertifikat/blog cover |
| SEO Tools | `next-sitemap` atau native `app/sitemap.ts` + `app/robots.ts` (Next 16 native) | Auto-generate sitemap tiap build/update |
| Analytics | **Vercel Analytics** + **Google Search Console** | Monitoring traffic & indexing |
| Deployment CI/CD | Vercel Git Integration | Auto-deploy on push ke `main` |

---

## 3. Desain System (Tema "Kitagawa Marin" — versi Maskulin)

Karena kamu cowok dan gak mau kesan feminim, ambil **esensi karakter Marin** (energik, bold, penuh warna cerah, passion terhadap hobi/craft) tapi diterjemahkan ke bahasa desain yang maskulin:

### 3.1 Palet Warna
Base terang, aksen warna dari signature Marin (pink-orange hair, biru mata) tapi didominasi warna kontras kuat + neutral gelap agar tetap terasa "cowok":

```
--background: #FAFAF7        /* off-white, bright */
--foreground: #1A1A1D        /* hampir hitam, teks utama */
--primary: #FF5A36           /* oranye-merah terang (dari gradasi rambut Marin), dominan CTA */
--secondary: #2E86FF          /* biru elektrik (mata Marin), aksen link/hover */
--accent: #FFC93C            /* kuning cerah, highlight/badge */
--muted: #E8E6DF              /* abu hangat untuk card background */
--border: #D8D5CC
```
Prinsip: warna cerah dipakai sebagai **aksen tajam** (button, badge, garis underline, ikon), bukan sebagai warna dominan penuh layar — supaya tetap terlihat clean & professional, bukan playful/kawaii.

### 3.2 Tipografi
- Heading: **Space Grotesk** atau **Clash Display** — bold, modern, sedikit "geometric" (kesan craft/precision seperti hobi cosplay Marin yang detail)
- Body: **Inter** atau **Geist Sans** — clean, sangat readable
- Monospace (untuk code snippet blog): **JetBrains Mono**

### 3.3 Elemen Visual
- Hero section: foto/ilustrasi custom (bukan fanart berlisensi — pakai gaya "line-art energik" abstrak terinspirasi motion garis cosplay/kain, dibuat sendiri via AI image gen atau vector custom, hindari reproduksi karakter berhak cipta langsung)
- Card dengan **border tajam 2px + shadow offset** (gaya neo-brutalist ringan) → kesan bold, bukan soft/rounded penuh
- Radius sedang (8–12px), bukan full-rounded (biar gak kesan "cute")
- Micro-interaction: hover scale + shift warna primary saat hover card/button
- Grain/noise texture halus di background section tertentu → nuansa "craft/handmade" (seperti proses jahit kostum) tapi subtle

> ⚠️ Catatan penting: Jangan gunakan gambar/asset karakter Marin atau screenshot anime secara langsung di production (hak cipta). Gunakan sebagai **mood board / inspirasi warna & vibe saja**. Untuk gambar hero, pakai foto pribadi, ilustrasi custom, atau abstract graphic yang terinspirasi dari palette & energi karakter tsb.

### 3.4 Referensi Layout
- Navbar sticky, minimal, dengan CTA "Hire Me" / "Contact" pakai warna primary
- Hero: headline besar + subtext + 2 CTA (Lihat Project / Download CV)
- Section Experience: timeline vertikal
- Section Certificate: grid card dengan badge & link verifikasi
- Section Blog: card grid, tag filter
- Footer: social links, quick nav, copyright

---

## 4. Arsitektur Folder (Next.js 16 App Router)

```
icaluwu-portfolio/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                  # Landing/Home
│   │   ├── about/page.tsx
│   │   ├── experience/page.tsx
│   │   ├── certificate/page.tsx
│   │   ├── blog/
│   │   │   ├── page.tsx              # List blog
│   │   │   └── [slug]/page.tsx       # Detail blog (SSG/ISR)
│   │   └── contact/page.tsx
│   ├── (admin)/
│   │   ├── login/page.tsx
│   │   └── dashboard/
│   │       ├── page.tsx
│   │       ├── certificate/
│   │       │   ├── page.tsx          # list + delete
│   │       │   ├── new/page.tsx
│   │       │   └── [id]/edit/page.tsx
│   │       ├── experience/ (sama pola)
│   │       └── blog/ (sama pola, + editor Tiptap)
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── certificate/route.ts      # GET, POST
│   │   ├── certificate/[id]/route.ts # PUT, DELETE
│   │   ├── experience/... (sama pola)
│   │   ├── blog/... (sama pola)
│   │   └── revalidate/route.ts       # trigger revalidate sitemap/ISR
│   ├── sitemap.ts                    # dynamic sitemap
│   ├── robots.ts
│   ├── layout.tsx                    # global metadata, JSON-LD Person schema
│   └── opengraph-image.tsx           # dynamic OG image generator
├── components/
│   ├── ui/                           # shadcn components
│   ├── sections/                     # Hero, About, Timeline, dst
│   └── admin/                        # Form, DataTable, RichEditor
├── db/
│   ├── schema.ts                     # Drizzle schema
│   ├── index.ts                      # Neon connection
│   └── migrations/
├── lib/
│   ├── auth.ts
│   ├── seo.ts                        # helper generate metadata & JSON-LD
│   └── utils.ts
├── drizzle.config.ts
├── next.config.ts
├── .env.local
└── README.md
```

---

## 5. Database Schema (Drizzle + Neon Postgres)

```ts
// db/schema.ts
import { pgTable, serial, varchar, text, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const certificates = pgTable("certificates", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  issuer: varchar("issuer", { length: 255 }).notNull(),
  issueDate: timestamp("issue_date").notNull(),
  credentialUrl: text("credential_url"),
  imageUrl: text("image_url"),
  description: text("description"),
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const experiences = pgTable("experiences", {
  id: serial("id").primaryKey(),
  role: varchar("role", { length: 255 }).notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),               // null = masih berjalan
  isCurrent: boolean("is_current").default(false),
  description: text("description"),
  techStack: text("tech_stack"),                 // comma-separated atau JSON
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).unique().notNull(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),             // HTML/Markdown dari Tiptap
  coverImageUrl: text("cover_image_url"),
  tags: text("tags"),                              // comma-separated
  metaTitle: varchar("meta_title", { length: 255 }),
  metaDescription: text("meta_description"),
  published: boolean("published").default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

---

## 6. Fitur CRUD — Detail

Untuk ketiga entitas (**Certificate, Experience, Blog**), pola sama:

1. **Create** — form di `/dashboard/{entity}/new`, validasi via `zod`, submit via server action atau API route → `revalidatePath` halaman publik terkait
2. **Read** — list publik (SSG/ISR, revalidate 3600s atau on-demand) + list admin (real-time, no cache)
3. **Update** — form pre-filled, PATCH/PUT ke API, trigger revalidate
4. **Delete** — konfirmasi modal (shadcn `AlertDialog`), soft-delete opsional (kolom `deletedAt`) atau hard delete

**Auth Guard:** middleware.ts cek session NextAuth untuk semua route `/dashboard/*` dan `/api/{entity}` method POST/PUT/DELETE. Route GET publik tetap terbuka tanpa auth.

```ts
// middleware.ts (contoh pola)
export const config = { matcher: ["/dashboard/:path*", "/api/:path*"] };
```

---

## 7. Full SEO Plan

### 7.1 Metadata Dinamis
Setiap halaman pakai `generateMetadata()` Next.js:
- Title template: `%s | Ical — Fullstack Developer`
- Meta description custom per halaman/blog post
- Canonical URL otomatis dari `metadataBase: new URL("https://icaluwu.site")`

### 7.2 Structured Data (JSON-LD)
- `Person` schema di homepage (nama, jobTitle, sameAs → LinkedIn/GitHub)
- `Article` schema di tiap blog post (headline, datePublished, author)
- `BreadcrumbList` di halaman blog/detail
- `EducationalOccupationalCredential` schema untuk sertifikat (bagus utk rich snippet)

### 7.3 Sitemap Otomatis
```ts
// app/sitemap.ts
import { MetadataRoute } from "next";
import { db } from "@/db";
import { blogPosts } from "@/db/schema";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await db.select().from(blogPosts).where(/* published = true */);

  const blogEntries = posts.map((post) => ({
    url: `https://icaluwu.site/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    { url: "https://icaluwu.site", lastModified: new Date(), priority: 1 },
    { url: "https://icaluwu.site/about", lastModified: new Date(), priority: 0.8 },
    { url: "https://icaluwu.site/experience", lastModified: new Date(), priority: 0.8 },
    { url: "https://icaluwu.site/certificate", lastModified: new Date(), priority: 0.7 },
    { url: "https://icaluwu.site/blog", lastModified: new Date(), priority: 0.8 },
    ...blogEntries,
  ];
}
```
✅ **Otomatis update**: karena `sitemap.ts` fetch langsung dari Neon setiap kali di-generate, tiap kali Google/crawler request `/sitemap.xml`, Next.js akan render ulang (dengan revalidate cache singkat, mis. `export const revalidate = 3600`). Setiap kali kamu tambah/edit/hapus blog post baru → otomatis muncul/hilang dari sitemap tanpa perlu deploy manual.

### 7.4 Robots.txt
```ts
// app/robots.ts
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/api", "/login"] },
    sitemap: "https://icaluwu.site/sitemap.xml",
  };
}
```

### 7.5 OG Image Dinamis
Pakai `next/og` (`ImageResponse`) untuk generate OG image otomatis per blog post (judul + tema warna brand) → bagus untuk share di social media.

### 7.6 Checklist SEO Tambahan
- [ ] Semua gambar pakai `next/image` + `alt` text deskriptif
- [ ] Core Web Vitals optimal (lazy load, font optimization via `next/font`)
- [ ] Submit sitemap ke Google Search Console & Bing Webmaster
- [ ] Setup `next-seo` config global (opsional, atau custom `lib/seo.ts` helper)
- [ ] Internal linking antar blog post (related posts)
- [ ] Semantic HTML (`<article>`, `<time>`, heading hierarchy benar)
- [ ] GEO (Generative Engine Optimization): structured FAQ schema, konten jelas & terstruktur agar mudah dirangkum AI (relevan dengan pengalamanmu di novitasari.site)

---

## 8. Setup GitHub Repo (Private)

```bash
# 1. Buat repo lewat GitHub CLI
gh repo create icaluwu/icaluwu-portfolio --private --source=. --remote=origin

# 2. Init project
npx create-next-app@latest icaluwu-portfolio --typescript --tailwind --app --src-dir=false

cd icaluwu-portfolio
git init
git add .
git commit -m "chore: initial commit"
git branch -M main
git remote add origin https://github.com/icaluwu/icaluwu-portfolio.git
git push -u origin main
```

**Branch strategy:**
- `main` → production (auto-deploy Vercel)
- `dev` → staging (preview deployment Vercel + Neon DB branch terpisah)
- Feature branch per fitur: `feat/crud-certificate`, `feat/seo-sitemap`, dst

---

## 9. Setup Vercel + Neon

### 9.1 Neon
1. Buat project di [neon.tech](https://neon.tech) → region terdekat (Singapore)
2. Buat database `icaluwu_portfolio`
3. Aktifkan **Neon-Vercel Integration** langsung dari Vercel Marketplace → otomatis inject `DATABASE_URL` ke env Vercel
4. Buat **branch DB** terpisah untuk `dev`/preview (fitur branching Neon, gratis di free tier)

### 9.2 Vercel
1. Import repo GitHub (private) ke Vercel
2. Environment Variables:
```
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=https://icaluwu.site
BLOB_READ_WRITE_TOKEN=
ADMIN_EMAIL=
```
3. Domain → Settings → Domains → tambahkan `icaluwu.site`, arahkan DNS (A record / CNAME) sesuai instruksi Vercel dari registrar domain kamu
4. Aktifkan **Vercel Analytics** & **Speed Insights**

---

## 10. Roadmap / Fase Pengerjaan (Vibecoding-friendly)

| Fase | Task | Estimasi |
|---|---|---|
| 1 | Setup project, Tailwind+shadcn, struktur folder, deploy hello-world ke Vercel | 1 hari |
| 2 | Setup Neon + Drizzle schema + migration, connect ke Vercel | 0.5 hari |
| 3 | Build landing page statis (Hero, About) sesuai desain tema | 1-2 hari |
| 4 | Setup NextAuth admin login + middleware protection | 0.5 hari |
| 5 | CRUD Experience (form + API + list publik) | 1 hari |
| 6 | CRUD Certificate (form + upload gambar via Vercel Blob) | 1 hari |
| 7 | CRUD Blog + Tiptap editor + slug generator | 1.5 hari |
| 8 | SEO: metadata dinamis, JSON-LD, sitemap.ts, robots.ts, OG image | 1 hari |
| 9 | Polish UI/UX (animasi, responsive, dark mode opsional) | 1-2 hari |
| 10 | Testing, Lighthouse audit, submit sitemap ke GSC, final deploy domain | 0.5 hari |

**Total estimasi: ~9–11 hari kerja santai (vibecoding pace).**

---

## 11. Prompt Starter untuk AI Coding Tool (Cursor/TRAE/ZCode)

Contoh prompt awal yang bisa langsung kamu pakai:

> "Buatkan Next.js 16 App Router project dengan Tailwind v4 + shadcn/ui. Setup koneksi Drizzle ORM ke Neon Postgres sesuai schema berikut: [paste schema section 5]. Buat struktur folder sesuai [paste section 4]. Tema desain bright, warna primary #FF5A36, secondary #2E86FF, accent #FFC93C, font heading Space Grotesk, font body Inter. Style card neo-brutalist ringan (border 2px + shadow offset)."

---

## 12. Checklist Final Sebelum Launch

- [ ] Semua CRUD teruji (create/edit/delete tiap entity)
- [ ] Admin login aman (rate limit login attempt, password hashing bcrypt/argon2)
- [ ] Sitemap.xml & robots.txt accessible & valid
- [ ] Meta tags & OG image tampil benar saat share (test via metatags.io)
- [ ] Lighthouse score >90 di Performance, SEO, Accessibility
- [ ] Domain icaluwu.site terhubung SSL aktif (otomatis via Vercel)
- [ ] Google Search Console + sitemap submitted
- [ ] Backup schema/migration Drizzle tersimpan di repo
- [ ] `.env` tidak ke-commit (cek `.gitignore`)
- [ ] Repo GitHub tetap **private**

---

*Plan ini siap dipakai sebagai acuan vibecoding step-by-step. Tinggal jalankan tiap fase secara berurutan bareng AI coding assistant favoritmu.*

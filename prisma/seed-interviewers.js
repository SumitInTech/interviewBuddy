import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const db = new PrismaClient({ adapter });

const DEMO_INTERVIEWERS = [
  {
    clerkUserId: "demo_interviewer_arjun",
    email: "arjun.mehta@interviewbuddy.demo",
    name: "Arjun Mehta",
    imageUrl: "https://randomuser.me/api/portraits/men/32.jpg",
    title: "Staff Frontend Engineer",
    company: "Google",
    yearsExp: 8,
    creditRate: 1,
    categories: ["FRONTEND", "FULLSTACK", "SYSTEM_DESIGN"],
    bio: "8+ years building high-scale React and TypeScript web apps at Google. I focus on rendering performance, state architecture, and frontend system design rounds.",
  },
  {
    clerkUserId: "demo_interviewer_ananya",
    email: "ananya.sharma@interviewbuddy.demo",
    name: "Ananya Sharma",
    imageUrl: "https://randomuser.me/api/portraits/women/44.jpg",
    title: "Senior Backend Engineer",
    company: "Amazon",
    yearsExp: 7,
    creditRate: 2,
    categories: ["BACKEND", "SYSTEM_DESIGN", "DSA"],
    bio: "Distributed systems & high-throughput API architect. Conducted 150+ SDE-2 and SDE-3 loops covering databases, caching, queues, and algorithmic problem solving.",
  },
  {
    clerkUserId: "demo_interviewer_rohan",
    email: "rohan.kapoor@interviewbuddy.demo",
    name: "Rohan Kapoor",
    imageUrl: "https://randomuser.me/api/portraits/men/76.jpg",
    title: "Principal Software Engineer",
    company: "Meta",
    yearsExp: 10,
    creditRate: 3,
    categories: ["SYSTEM_DESIGN", "DSA", "BEHAVIORAL"],
    bio: "10+ years scaling social feeds and real-time messaging. Expect realistic L5/L6 architecture drills, crisp trade-off analysis, and behavioral STAR coaching.",
  },
  {
    clerkUserId: "demo_interviewer_priya",
    email: "priya.nair@interviewbuddy.demo",
    name: "Priya Nair",
    imageUrl: "https://randomuser.me/api/portraits/women/68.jpg",
    title: "Lead Full Stack Engineer",
    company: "Atlassian",
    yearsExp: 6,
    creditRate: 1,
    categories: ["FULLSTACK", "FRONTEND", "BACKEND"],
    bio: "Full-stack product engineer specializing in Next.js, Node.js, PostgreSQL, and clean API contracts. Great fit for startup & growth-stage engineering interviews.",
  },
  {
    clerkUserId: "demo_interviewer_kabir",
    email: "kabir.verma@interviewbuddy.demo",
    name: "Kabir Verma",
    imageUrl: "https://randomuser.me/api/portraits/men/12.jpg",
    title: "Senior DevOps & Cloud Architect",
    company: "Microsoft",
    yearsExp: 7,
    creditRate: 2,
    categories: ["DEVOPS", "BACKEND", "SYSTEM_DESIGN"],
    bio: "Kubernetes, Terraform, CI/CD pipelines, and observability specialist. I run practical troubleshooting scenarios and cloud infrastructure design interviews.",
  },
  {
    clerkUserId: "demo_interviewer_meera",
    email: "meera.iyer@interviewbuddy.demo",
    name: "Meera Iyer",
    imageUrl: "https://randomuser.me/api/portraits/women/22.jpg",
    title: "Staff Mobile Engineer",
    company: "Uber",
    yearsExp: 7,
    creditRate: 2,
    categories: ["MOBILE", "FRONTEND", "BEHAVIORAL"],
    bio: "Mobile architecture lead across React Native, iOS, and offline-first sync engines. Let's sharpen your mobile system design and behavioral storytelling.",
  },
];

async function main() {
  for (const data of DEMO_INTERVIEWERS) {
    const interviewer = await db.user.upsert({
      where: { clerkUserId: data.clerkUserId },
      update: {
        role: "INTERVIEWER",
        name: data.name,
        imageUrl: data.imageUrl,
        title: data.title,
        company: data.company,
        yearsExp: data.yearsExp,
        creditRate: data.creditRate,
        categories: data.categories,
        bio: data.bio,
      },
      create: {
        ...data,
        role: "INTERVIEWER",
      },
    });

    // Clear old demo availabilities and create fresh 10-day calendar dates
    await db.availability.deleteMany({
      where: { interviewerId: interviewer.id, status: "AVAILABLE" },
    });

    const windows = [];
    const now = new Date();
    for (let offset = 0; offset < 10; offset++) {
      const start = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + offset,
        10,
        0,
        0,
        0
      );
      const end = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + offset,
        18,
        0,
        0,
        0
      );
      windows.push({
        interviewerId: interviewer.id,
        startTime: start,
        endTime: end,
        status: "AVAILABLE",
      });
    }

    await db.availability.createMany({ data: windows });
    console.log(`Seeded interviewer: ${interviewer.name} (${windows.length} open dates)`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());

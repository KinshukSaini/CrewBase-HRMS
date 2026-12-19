// Twelve fictional candidates. Text and profile are generated from the same data so they always agree.
import type { Candidate, HiringState } from "./hiring-types";

export const HIRING_VERSION = 1;

type Role = { title: string; company: string; years: number; bullets: string[] };
type Seed = { name: string; headline: string; years: number; skills: string[]; education: string; summary: string; roles: Role[] };

const seeds: Seed[] = [
  {
    name: "Aarav Mehta", headline: "Senior Backend Engineer", years: 6, education: "B.Tech, Computer Science, NIT Trichy",
    skills: ["Node.js", "TypeScript", "PostgreSQL", "AWS (Lambda, SQS, RDS)", "Redis", "Docker", "GraphQL"],
    summary: "Backend engineer focused on payments and high-throughput APIs, mostly in Node.js on AWS.",
    roles: [
      { title: "Senior Backend Engineer", company: "PayLoop", years: 3.5, bullets: ["Built a Node.js and TypeScript payments API handling 2M requests a day on AWS Lambda and SQS", "Cut p95 latency from 900 ms to 220 ms by moving hot queries to Redis"] },
      { title: "Backend Engineer", company: "Zomplex", years: 2.5, bullets: ["Designed PostgreSQL schemas and migrations for a multi-tenant order system", "Mentored two junior engineers"] },
    ],
  },
  {
    name: "Diya Raghavan", headline: "Full-stack Engineer", years: 4, education: "B.E., Information Technology, PICT Pune",
    skills: ["React", "Node.js", "MongoDB", "AWS (EC2, S3)", "Jest", "REST APIs"],
    summary: "Full-stack engineer who ships product features end to end for early-stage startups.",
    roles: [
      { title: "Full-stack Engineer", company: "Kiraya", years: 2.5, bullets: ["Built the landlord dashboard in React with a Node.js and MongoDB backend used by 4,000 landlords", "Set up S3 uploads and background jobs on EC2"] },
      { title: "Software Engineer", company: "Webnest", years: 1.5, bullets: ["Delivered 30+ client websites using React and Express"] },
    ],
  },
  {
    name: "Kabir Sethi", headline: "Backend Engineer (Python)", years: 5, education: "B.Tech, Computer Science, IIIT Hyderabad",
    skills: ["Python", "Django", "FastAPI", "PostgreSQL", "Kafka", "GCP", "Docker"],
    summary: "Python backend engineer with experience in event-driven systems and data-heavy services.",
    roles: [
      { title: "Backend Engineer", company: "Streamly", years: 3, bullets: ["Built Kafka-based event pipelines processing 50M events a day with FastAPI services on GCP", "Reduced infrastructure cost by 28% by right-sizing GKE workloads"] },
      { title: "Software Engineer", company: "Learnwise", years: 2, bullets: ["Developed Django REST APIs for a learning platform with 300k users"] },
    ],
  },
  {
    name: "Ishaan Bhat", headline: "Junior Web Developer", years: 1.5, education: "B.Sc., Computer Science, Christ University",
    skills: ["JavaScript", "React", "Node.js (basics)", "Firebase", "HTML/CSS", "Git"],
    summary: "Early-career developer who has built small web apps and is looking to grow into backend work.",
    roles: [
      { title: "Junior Web Developer", company: "Pixelhive Studio", years: 1.5, bullets: ["Built and maintained marketing sites and a small booking app in React and Firebase", "Wrote simple Express endpoints under senior guidance"] },
    ],
  },
  {
    name: "Neha Kulkarni", headline: "DevOps / Platform Engineer", years: 5, education: "B.Tech, Electronics and Computer Engineering, VJTI Mumbai",
    skills: ["AWS", "Terraform", "Kubernetes", "CI/CD (GitHub Actions)", "Go", "Python", "Prometheus"],
    summary: "Platform engineer who builds the infrastructure and pipelines other engineers deploy on.",
    roles: [
      { title: "Platform Engineer", company: "Cloudkart", years: 3, bullets: ["Moved 40 services to Kubernetes on AWS EKS with Terraform, cutting deploy time from 40 to 6 minutes", "Built on-call dashboards in Prometheus and Grafana"] },
      { title: "DevOps Engineer", company: "Infrawave", years: 2, bullets: ["Automated CI/CD with GitHub Actions for 15 teams"] },
    ],
  },
  {
    name: "Rahul Nambiar", headline: "Staff Engineer", years: 9, education: "M.Tech, Computer Science, IIT Madras",
    skills: ["Java", "Spring Boot", "Node.js", "AWS", "System design", "Kafka", "Team leadership"],
    summary: "Staff engineer who has led teams and designed backend platforms for fintech products.",
    roles: [
      { title: "Staff Engineer", company: "Finora", years: 4, bullets: ["Led a team of 8 engineers rebuilding the lending platform on Java, Spring Boot and AWS", "Introduced Node.js BFF services that halved mobile app load times"] },
      { title: "Senior Software Engineer", company: "Bankly", years: 5, bullets: ["Designed Kafka-based transaction processing for 1.2M daily payments"] },
    ],
  },
  {
    name: "Sana Qureshi", headline: "Frontend Engineer", years: 3, education: "B.Tech, Computer Science, VIT Vellore",
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Figma", "Accessibility"],
    summary: "Frontend engineer who cares about design systems, performance and accessibility.",
    roles: [
      { title: "Frontend Engineer", company: "Dashly", years: 3, bullets: ["Built a React and Next.js design system used by 6 product teams", "Improved Lighthouse performance from 54 to 92 on the main dashboard"] },
    ],
  },
  {
    name: "Vivek Anand", headline: "Data Engineer", years: 4, education: "B.Tech, Information Technology, DTU Delhi",
    skills: ["Python", "Apache Spark", "Airflow", "Snowflake", "AWS (S3, Glue)", "SQL"],
    summary: "Data engineer building reliable pipelines and warehouse models for analytics teams.",
    roles: [
      { title: "Data Engineer", company: "Retailo", years: 4, bullets: ["Built Airflow and Spark pipelines loading 800 GB a day into Snowflake", "Cut warehouse costs by 35% through partitioning and query tuning"] },
    ],
  },
  {
    name: "Pooja Deshpande", headline: "Backend Engineer", years: 3, education: "B.E., Computer Engineering, COEP Pune",
    skills: ["Node.js", "NestJS", "TypeScript", "MySQL", "AWS (ECS, S3)", "Docker", "Jest"],
    summary: "Backend engineer who writes well-tested Node.js services and cares about clean APIs.",
    roles: [
      { title: "Backend Engineer", company: "Medilink", years: 3, bullets: ["Built NestJS and TypeScript services for appointment booking, deployed on AWS ECS", "Raised unit test coverage from 35% to 85% across five services"] },
    ],
  },
  {
    name: "Manav Choudhary", headline: "Mobile Engineer", years: 4, education: "B.Tech, Computer Science, BITS Pilani",
    skills: ["Kotlin", "Flutter", "Firebase", "REST APIs", "Android SDK"],
    summary: "Mobile engineer who has shipped consumer Android and Flutter apps to millions of users.",
    roles: [
      { title: "Android Engineer", company: "Snapbite", years: 4, bullets: ["Shipped a Flutter food-ordering app with 1.5M downloads", "Reduced app crash rate from 2.1% to 0.4%"] },
    ],
  },
  {
    name: "Tanvi Joshi", headline: "Product Designer", years: 5, education: "B.Des., NID Ahmedabad",
    skills: ["Figma", "User research", "Design systems", "Prototyping", "Usability testing"],
    summary: "Product designer who runs research and builds design systems for B2B software.",
    roles: [
      { title: "Senior Product Designer", company: "Ledgerly", years: 3, bullets: ["Redesigned the invoicing flow, lifting task completion from 61% to 88%", "Built the company design system in Figma"] },
      { title: "Product Designer", company: "Orbit Labs", years: 2, bullets: ["Ran 40+ user interviews for a logistics dashboard"] },
    ],
  },
  {
    name: "Rohit Bansal", headline: "Senior Backend Engineer (Go and Node.js)", years: 7, education: "B.Tech, Computer Science, Delhi Technological University",
    skills: ["Go", "Node.js", "Kubernetes", "AWS", "PostgreSQL", "gRPC", "Payments"],
    summary: "Backend engineer with deep payments experience, mostly Go services and some Node.js, on AWS and Kubernetes.",
    roles: [
      { title: "Senior Backend Engineer", company: "Payzen", years: 4, bullets: ["Built Go and gRPC payment services on AWS EKS processing 5M transactions a month", "Led migration of two legacy Node.js services to Go"] },
      { title: "Backend Engineer", company: "Shopdeck", years: 3, bullets: ["Developed Node.js APIs and PostgreSQL schemas for a marketplace with 200k sellers"] },
    ],
  },
];

function renderText(s: Seed) {
  const exp = s.roles.map((r) => `${r.title}, ${r.company} (${r.years} yrs)\n${r.bullets.map((b) => `- ${b}`).join("\n")}`).join("\n\n");
  return `${s.name}\n${s.headline}\n\nSUMMARY\n${s.summary}\n\nEXPERIENCE\n${exp}\n\nSKILLS\n${s.skills.join(", ")}\n\nEDUCATION\n${s.education}`;
}

export function createHiringSeed(): HiringState {
  const addedAt = new Date().toISOString();
  const candidates: Candidate[] = seeds.map((s, i) => ({
    id: `c${i + 1}`,
    name: s.name,
    text: renderText(s),
    addedAt,
    profile: {
      headline: s.headline,
      yearsExperience: s.years,
      skills: s.skills,
      roles: s.roles.map(({ title, company, years }) => ({ title, company, years })),
      education: s.education,
      highlights: s.roles.map((r) => r.bullets[0]).slice(0, 3),
      summary: s.summary,
    },
  }));
  return { version: HIRING_VERSION, candidates };
}

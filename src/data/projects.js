import { GraduationCap, House } from "lucide-react";

export const projects = [
  {
    file: "case-001",
    title: "PHP Master",
    kind: "Learning platform",
    desc: "An AI-powered PHP learning platform.",
    stack: ["PHP", "Laravel" , "CSS", "JavaScript" , "HTML" , "PostgreSQL"],
    cover: "from-indigo-950 via-purple-900 to-purple-700",
    Icon: GraduationCap,
    live: "https://phpmaster.netlify.app/haha.html",
    source: "https://github.com/zyynnn2/PHPMaster",
  },
  {
    file: "case-002",
    title: "HomeSync",
    kind: "Dashboard",
    desc: "Your smart home dashboard.",
    stack: ["Next.js", "Firebase"],
    cover: "from-indigo-950 via-violet-900 to-violet-700",
    Icon: House,
    live: "https://homesyncfurniture.netlify.app/",
    source: "https://github.com/zyynnn2/HomeSync",
  },
];

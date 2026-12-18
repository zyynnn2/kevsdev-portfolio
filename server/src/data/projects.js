import { GraduationCap, House } from "lucide-react";

export const projects = [
  {
    file: "case-001",
    title: "PHP Master",
    kind: "Learning platform",
    desc: "An AI-powered PHP learning platform.",
    stack: ["PHP", "Laravel" , "CSS", "JavaScript" , "HTML" , "PostgreSQL"],
    cover: "from-indigo-950 via-purple-900 to-purple-700",
    // Optional screenshots of the live project, up to 3. Put the files in
    // public/projects/ and list them here, e.g. ["/projects/a.png", ...].
    // Leave it [] (or delete this line) to keep the plain gradient + icon look.
    images: ["/projects/php-master-1.png", "/projects/php-master-2.png", "/projects/php-master-3.png"], // placeholders - replace with your own screenshots
    Icon: GraduationCap,
    live: "https://phpmaster.netlify.app/haha.html",
    source: "https://github.com/zyynnn2/PHPMaster",
  },
  {
    file: "case-002",
    title: "HomeSync",
    kind: "Dashboard",
    desc: "Your smart home dashboard.",
    stack: ["HTML", "CSS", "JavaScript"],
    cover: "from-indigo-950 via-violet-900 to-violet-700",
    images: ["/projects/homesync-1.png", "/projects/homesync-2.png", "/projects/homesync-3.png"], // placeholders - replace with your own screenshots
    Icon: House,
    live: "https://homesyncfurniture.netlify.app/",
    source: "https://github.com/zyynnn2/HomeSync",
  },
];

import { FaGithub, FaLinkedinIn, FaFacebookF } from "react-icons/fa6";
import { profile } from "@/data/profile";

function JobStreetIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm1.7 5.2v7.1c0 2.6-1.7 4.1-4.2 4.1-1.1 0-2-.2-2.8-.6l.7-2c.5.3 1.1.5 1.7.5 1 0 1.6-.6 1.6-1.9V6.7h3Z" />
    </svg>
  );
}

// Adds https:// when a link was pasted without it, so it never turns into a path on your own site
const fixUrl = (u = "") => (/^(https?:)?\/\//i.test(u.trim()) ? u.trim() : `https://${u.trim()}`);

const socials = [
  ["GitHub", FaGithub, profile.socials.github],
  ["LinkedIn", FaLinkedinIn, profile.socials.linkedin],
  ["JobStreet", JobStreetIcon, profile.socials.jobstreet],
  ["Facebook", FaFacebookF, profile.socials.facebook],
];

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background/95">
      <div className="container flex flex-col items-center justify-between gap-4 pb-28 pt-8 sm:flex-row sm:pb-24">
        <div className="text-center sm:text-left">
          <p className="font-hand text-2xl leading-none text-primary">thanks for scrolling all the way down</p>
          <p className="mt-2 text-xs text-muted-foreground">© 2026 Kevs. All rights reserved.</p>
        </div>
        <ul className="flex items-center gap-5 text-lg">
          {socials.map(([label, Icon, href]) => (
            <li key={label}>
              <a href={fixUrl(href)} aria-label={label} target="_blank" rel="noreferrer" className="rounded transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Icon />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}

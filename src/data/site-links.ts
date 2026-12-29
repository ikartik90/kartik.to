import LinkedInIcon from "@/assets/icons/linkedin.svg";
import OctocatIcon from "@/assets/icons/octocat.svg";
import ResumeIcon from "@/assets/icons/resume.svg";
import TwitterIcon from "@/assets/icons/twitter.svg";
import { SOCIAL_PROFILES } from "@/data/site";
import { RESUME_PATH } from "@/data/site-paths";

/** The resume and the profiles elsewhere, as the command palette and the side rail list them. */
export const SITE_LINKS = [
  { label: "Resume", href: RESUME_PATH, Icon: ResumeIcon },
  { label: "X", href: SOCIAL_PROFILES.twitter, Icon: TwitterIcon },
  { label: "GitHub", href: SOCIAL_PROFILES.github, Icon: OctocatIcon },
  { label: "LinkedIn", href: SOCIAL_PROFILES.linkedin, Icon: LinkedInIcon },
];

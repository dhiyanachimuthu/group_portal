import { User, Channel } from './types';

export const predefinedUsers: User[] = [
  { id: "u1", name: "Selvakarshan C K", email: "selvakarshanck.cs25@bitsathy.ac.in", role: "captain", initials: "SC" },
  { id: "u2", name: "Santhosh S", email: "santhoshs.cs25@bitsathy.ac.in", role: "vice_captain", initials: "SS" },
  { id: "u3", name: "Yalini Sri T", email: "yalinisrit.cs25@bitsathy.ac.in", role: "manager", initials: "YS" },
  { id: "u4", name: "Tharun M", email: "tharunm.ad25@bitsathy.ac.in", role: "strategist", initials: "TM" },
  { id: "u5", name: "Sudhir S", email: "sudhirs@bitsathy.ac.in", role: "member", initials: "SS" },
  { id: "u6", name: "Naveen Karthi M", email: "naveenkarthim@bitsathy.ac.in", role: "member", initials: "NK" },
  { id: "u7", name: "Nandhakishore L", email: "nandhakishorel@bitsathy.ac.in", role: "member", initials: "NL" },
  { id: "u8", name: "Akilesh G", email: "akileshg@bitsathy.ac.in", role: "member", initials: "AG" },
  { id: "u9", name: "Nandhini K", email: "nandhinik@bitsathy.ac.in", role: "member", initials: "NK" },
  { id: "u10", name: "Dhiya K N", email: "dhiyakn@bitsathy.ac.in", role: "member", initials: "DK" },
];

export const predefinedSkills = [
  "React Development", "Node.js Backend", "UI/UX Design", "Data Analysis",
  "Python", "Machine Learning", "DevOps", "Database Design",
  "API Integration", "Mobile Development", "System Architecture", "Project Management"
];

export const defaultChannels: Channel[] = [
  { id: "global", name: "General", createdBy: "system", createdAt: new Date().toISOString() },
];

export const defaultFileCategories = ["Documents", "Images", "Resources", "Other"];

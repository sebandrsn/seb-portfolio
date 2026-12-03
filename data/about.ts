export const BIO =
  "I'm Sebastian, a full-stack developer based in Östersund. I spent years in C# and .NET, and these days I mostly work in Node.js and TypeScript, with a lot of my time going into tooling for AI agents.";

// Words in the bio drawn with the brand gradient, as they appear in BIO.
export const BIO_HIGHLIGHTS = ["Östersund.", "agents."];

export const MARQUEE = [
  "full-stack",
  "node.js",
  "typescript",
  "ai agents",
  "östersund",
];

export const JOB = {
  title: "Tinkering with AI agents",
  role: "Full-stack developer",
  description:
    "Outside my day job I tinker with AI agents for development. A lot of people get faster at writing code with AI, then hit a wall on everything around it: planning, tests, review. So I'm building a setup where agents take an issue in Linear all the way to a pull request, boring bits included. Always up for talking about it over a beer.",
  tags: ["Node.js", "TypeScript", "AI agents", "Linear"],
};

export const HOBBIES = [
  {
    id: "snow",
    title: "Snowboard & skis",
    text: "Winters go to the slopes, on a board or on skis.",
  },
  {
    id: "bike",
    title: "Downhill",
    text: "Once the snow is gone, it's downhill on the bike instead.",
  },
  {
    id: "tools",
    title: "Building things",
    text: "Motorcycles, woodwork and anything else that needs fixing or building.",
  },
  {
    id: "gaming",
    title: "Computers & gaming",
    text: "Computers were a hobby long before they were a job, and gaming still is.",
  },
  {
    id: "camper",
    title: "Campervan trips",
    text: "Trips with my girlfriend, our dog and our cat in the campervan I built.",
  },
] as const;

// The count-up numbers. The section is hidden while this is empty.
export const STATS: { value: number; suffix: string; label: string }[] = [];

import { Product, Persona, region, categories } from "./data";
export const cuts = ["Crop", "Curls", "Bob", "Bun"];
export const extras = ["Glasses", "Scarf", "Cap", "Backpack", "None"];
export function look(p: Partial<Product>) {
  const n = (p.slot ?? 0) + region(p) * 6;
  return {
    outfit: p.outfit || ["Hoodie", "Shirt", "Jacket", "Suit"][n % 4],
    skin:
      p.skin || ["#f4ab75", "#985339", "#e6a572", "#b7724d", "#ffd1a2"][n % 5],
    hair:
      p.hair || ["#442638", "#302633", "#a34125", "#efae38", "#603836"][n % 5],
    cut: p.cut || cuts[n % 4],
    shirt:
      p.shirt ||
      [
        "#228388",
        "#e9654f",
        "#8f60bb",
        "#eb9534",
        "#447acd",
        "#489657",
        "#d35a83",
      ][n % 7],
    accessory: p.accessory || extras[Math.floor(n / 2) % 5],
  };
}
const stories = [
  [
    "people juggling too many tasks",
    "Pick three priorities, drop them into time blocks and check them off as you go.",
  ],
  [
    "design teams working across time zones",
    "Open a shared canvas, pin the latest designs and leave feedback right on the artwork.",
  ],
  [
    "developers who review pull requests",
    "Connect a repository and every branch gets its own temporary preview link.",
  ],
  [
    "teams who lose track of meeting decisions",
    "Paste in your notes, review the suggested tasks and assign each one to a teammate.",
  ],
  [
    "independent newsletter writers",
    "Draft an issue, choose a subscriber group and schedule a send.",
  ],
  [
    "founders managing several accounts",
    "Import transactions, tag your expenses and see what changed each month.",
  ],
  [
    "busy learners with just a few minutes a day",
    "Choose a topic, take a bite-sized lesson and practice with a quick quiz.",
  ],
  [
    "creators sharing video highlights",
    "Trim a clip, add a caption and share a link with your audience.",
  ],
];
export type Exchange = { label: string; answer: string };
export type Script = { intro: string; choices: Exchange[] };
export interface DialogueProvider {
  script: (product: Product) => Script;
}
export const scripted: DialogueProvider = {
  script(p) {
    if(p.status==='Editorial pick')return {
      intro:"Hi! I’m "+p.founder+", a Valley guide. This is "+p.name+", one of our editorial picks. "+p.description,
      choices:[
        {label:"How does it work?",answer:p.explanation||p.description},
        {label:"Why is it here?",answer:"We picked this tool to show you around the valley. This placement isn’t sponsored. The building style doesn’t represent revenue."},
        {label:"Are you the founder?",answer:"I’m a fictional guide. I don’t represent "+p.name+" or its creators."}
      ]
    }
    const sample =
      p.status === "Demo" ? stories[categories.indexOf(p.category)] : undefined;
    const revenue =
      p.mrr == null
        ? "I haven’t shared monthly revenue."
        : "Monthly recurring revenue is $" + p.mrr.toLocaleString() + ".";
    const users =
      p.users == null
        ? "I haven’t shared an active user count."
        : "We have " + p.users.toLocaleString() + " active users.";
    return {
      intro:
        p.pitch?.trim() ||
        "Hey, I’m " +
          p.founder.split(" ")[0] +
          ". Welcome to " +
          p.name +
          "! " +
          p.description,
      choices: [
        {
          label: "What are you building?",
          answer:
            "I’m building " +
            p.name +
            ", a " +
            p.category.toLowerCase() +
            " product. " +
            p.description,
        },
        {
          label: "Who is your product for?",
          answer:
            p.audience?.trim() ||
            (sample
              ? "I made it for " + sample[0] + "."
              : "I haven’t added a specific audience yet. It’s listed under " +
                p.category +
                "."),
        },
        {
          label: "How does it work?",
          answer:
            p.explanation?.trim() ||
            sample?.[1] ||
            "I haven’t added a walkthrough yet. You can visit " +
              p.name +
              " to explore it.",
        },
        {
          label: "How is your startup doing?",
          answer:
            (sample ? "These are fictional demo figures. " : "") +
            revenue +
            " " +
            users,
        },
        ...(p.faq || [])
          .filter((v) => v.q.trim() && v.a.trim())
          .map((v) => ({ label: v.q, answer: v.a })),
      ],
    };
  },
};

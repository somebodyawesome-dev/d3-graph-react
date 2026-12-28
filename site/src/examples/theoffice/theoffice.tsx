type RelationshipType = "Romance" | "Work" | "Friends" | "Rivals" | "Family";

interface Character {
  id: number;
  name: string;
  image: string;
}

interface Relationship {
  source: number; // character id (mapped to array index in the Playground)
  target: number; // character id
  type: RelationshipType;
  color: string;
  label: string; // follows both names in the tooltip, source first
}

const COLORS: Record<RelationshipType, string> = {
  Romance: "#e0245e",
  Work: "#3b82f6",
  Friends: "#0a9396",
  Rivals: "#d97706",
  Family: "#8b46c9",
};

const characters: Character[] = [
  { id: 0, name: "Jim Halpert", image: "jim-halpert.jpg" },
  { id: 1, name: "Pam Beesly", image: "Pam-Beesly.jpg" },
  { id: 2, name: "Dwight Schrute", image: "Dwight-Schrute.jpg" },
  { id: 3, name: "Angela Martin", image: "Angela-Martin.jpg" },
  { id: 4, name: "Michael Scott", image: "Michael-Scott.jpg" },
  { id: 5, name: "Holly Flax", image: "Holly-Flax.jpg" },
  { id: 6, name: "Kelly Kapoor", image: "Kelly-Kapoor.jpg" },
  { id: 7, name: "Ryan Howard", image: "Ryan-Howard.jpg" },
  { id: 8, name: "Andy Bernard", image: "Andy-Bernard.jpg" },
  { id: 9, name: "Jan Levinson", image: "Jan-Levinson.jpg" },
  { id: 10, name: "Helene Beesly", image: "Helene-Beesly.jpg" },
  { id: 11, name: "Erin Hannon", image: "Erin-Hannon.jpg" },
  { id: 12, name: "Darryl Philbin", image: "Darryl-Philbin.jpg" },
  { id: 13, name: "Stanley Hudson", image: "Stanley-Hudson.jpg" },
  { id: 14, name: "Cynthia", image: "Cynthia.jpg" },
  { id: 15, name: "Phyllis Vance", image: "Phyllis-Vance.jpg" },
  { id: 16, name: "Bob Vance", image: "Bob-Vance.jpg" },
  { id: 17, name: "Oscar Martinez", image: "Oscar-Martinez.jpg" },
  { id: 18, name: "Gil", image: "Gil.jpg" },
  { id: 19, name: "Meredith Palmer", image: "Meredith-Palmer.jpg" },
  { id: 20, name: "Creed Bratton", image: "Creed-Bratton.jpg" },
  { id: 21, name: "Senator Robert Lipton", image: "The-Senator.jpg" },
  { id: 22, name: "Jessica", image: "Jessica.jpg" },
  { id: 23, name: "Roy Anderson", image: "Roy-Anderson.jpg" },
  { id: 24, name: "Karen Filippelli", image: "Karen-Filippelli.jpg" },
  { id: 25, name: "Danny Cordray", image: "Danny-Cordray.jpg" },
  { id: 26, name: "Donna Newton", image: "Donna-Newton.jpg" },
  { id: 27, name: "Isabel Poreba", image: "Isabel.jpg" },
  { id: 28, name: "Val Johnson", image: "Val-Johnson.jpg" },
  { id: 29, name: "Pete Miller", image: "Pete-Miller.jpg" },
  { id: 30, name: "Esther Bruegger", image: "Esther.jpg" },
  { id: 31, name: "Gabe Lewis", image: "Gabe-Lewis.jpg" },
  { id: 32, name: "Charles Miner", image: "Charles-Miner.jpg" },
  { id: 33, name: "Jo Bennett", image: "Jo-Bennett.jpg" },
  { id: 34, name: "Robert California", image: "Robert-California.jpg" },
  { id: 35, name: "Nellie Bertram", image: "Nellie-Bertram.jpg" },
  { id: 36, name: "Deangelo Vickers", image: "Deangelo-Vickers.jpg" },
  { id: 37, name: "Clark Green", image: "Clark-Green.jpg" },
];

const rel = (
  source: number,
  target: number,
  type: RelationshipType,
  label: string
): Relationship => ({ source, target, type, color: COLORS[type], label });

// only what happens between the characters in the aired show, one link per pair
const relationships: Relationship[] = [
  // Michael and the people he manages
  rel(4, 2, "Work", "regional manager and his devoted salesman and assistant"), // Michael — Dwight
  rel(4, 0, "Work", "boss and salesman, later co-managers"), // Michael — Jim
  rel(4, 1, "Friends", "boss and receptionist who become friends"), // Michael — Pam
  rel(4, 7, "Work", "boss and temp, who is later promoted above him"), // Michael — Ryan
  rel(4, 11, "Friends", "boss and receptionist, who sees him as a father figure"), // Michael — Erin
  rel(4, 13, "Work", "boss and salesman, who barely hides his dislike of him"), // Michael — Stanley
  rel(4, 19, "Work", "he hits her with his car and starts a charity run"), // Michael — Meredith
  rel(4, 20, "Work", "boss and employee, who talks him out of firing him"), // Michael — Creed
  rel(4, 5, "Romance", "get engaged, move to Colorado and have children"), // Michael — Holly
  rel(9, 4, "Romance", "his boss at corporate, who also becomes his girlfriend"), // Jan — Michael
  rel(4, 10, "Romance", "dated briefly, to the horror of her daughter Pam"), // Michael — Helene
  rel(4, 26, "Romance", "an affair, he learns she is married"), // Michael — Donna

  // Corporate and the managers after Michael
  rel(32, 4, "Rivals", "new vice president whose strict oversight leads Michael to quit"), // Charles — Michael
  rel(32, 0, "Rivals", "new vice president who takes an instant dislike to him"), // Charles — Jim
  rel(33, 4, "Work", "Sabre CEO and branch manager"), // Jo — Michael
  rel(33, 31, "Work", "CEO and her representative in Scranton"), // Jo — Gabe
  rel(33, 20, "Work", "CEO who makes him acting manager"), // Jo — Creed
  rel(36, 4, "Work", "the first manager hired to replace Michael"), // Deangelo — Michael
  rel(34, 33, "Work", "he talks her into giving him her job as CEO"), // Robert California — Jo
  rel(34, 8, "Work", "CEO who makes Andy regional manager"), // Robert California — Andy
  rel(35, 8, "Rivals", "she takes his job as manager while he is away"), // Nellie — Andy
  rel(35, 1, "Friends", "start off badly but become friends"), // Nellie — Pam

  // Jim and Pam's circle
  rel(0, 1, "Romance", "colleagues who become a couple and marry"), // Jim — Pam
  rel(0, 24, "Romance", "dated after meeting at the Stamford branch"), // Jim — Karen
  rel(24, 1, "Rivals", "friendly colleagues who both want to be with Jim"), // Karen — Pam
  rel(23, 1, "Romance", "engaged for years, she calls off the wedding"), // Roy — Pam
  rel(23, 0, "Rivals", "Roy tries to attack Jim at the office for kissing Pam"), // Roy — Jim
  rel(1, 25, "Romance", "went on a couple of dates before she was with Jim"), // Pam — Danny
  rel(10, 1, "Family", "mother and daughter"), // Helene — Pam
  rel(27, 1, "Friends", "friends, Isabel is a bridesmaid at Pam's wedding"), // Isabel — Pam
  rel(0, 2, "Rivals", "prankster and target who end up as friends"), // Jim — Dwight
  rel(1, 2, "Friends", "unlikely friends"), // Pam — Dwight
  rel(0, 12, "Work", "work together at the sports startup Athlead"), // Jim — Darryl

  // Dwight, Angela and Andy
  rel(2, 3, "Romance", "secret couple who marry in the finale"), // Dwight — Angela
  rel(2, 27, "Romance", "a fling that starts at Jim and Pam's wedding"), // Dwight — Isabel
  rel(2, 30, "Romance", "dated in the last season"), // Dwight — Esther
  rel(2, 37, "Work", "salesman and the new hire nicknamed Dwight Jr."), // Dwight — Clark
  rel(2, 8, "Rivals", "compete for Michael's favor and for Angela"), // Dwight — Andy
  rel(8, 3, "Romance", "engaged until he learns of her affair with Dwight"), // Andy — Angela
  rel(8, 22, "Romance", "dated until he leaves her for Erin"), // Andy — Jessica
  rel(3, 21, "Romance", "married, then divorced"), // Angela — the Senator
  rel(3, 15, "Rivals", "fight over the Party Planning Committee"), // Angela — Phyllis
  rel(3, 17, "Friends", "fellow accountants and friends, despite his affair with her husband"), // Angela — Oscar
  rel(17, 21, "Romance", "a secret affair"), // Oscar — the Senator
  rel(17, 18, "Romance", "a couple in the early seasons, later broken up"), // Oscar — Gil

  // Erin, Kelly, the warehouse and the sales desks
  rel(8, 11, "Romance", "dated twice, broke up for good in the last season"), // Andy — Erin
  rel(31, 11, "Romance", "dated until she breaks up with him in public"), // Gabe — Erin
  rel(31, 8, "Rivals", "rivals for Erin, whom they both date"), // Gabe — Andy
  rel(11, 29, "Romance", "colleagues who become a couple"), // Erin — Pete
  rel(29, 37, "Work", "hired together in customer service"), // Pete — Clark
  rel(6, 11, "Friends", "friends in the office"), // Kelly — Erin
  rel(6, 7, "Romance", "on and off couple"), // Kelly — Ryan
  rel(12, 6, "Romance", "dated"), // Darryl — Kelly
  rel(12, 28, "Romance", "he falls for her when she joins the warehouse, and they date"), // Darryl — Val
  rel(12, 23, "Work", "warehouse foreman and dock worker who are good friends"), // Darryl — Roy
  rel(13, 15, "Work", "salespeople who sit together and often have lunch"), // Stanley — Phyllis
  rel(13, 14, "Romance", "have an affair while he is married"), // Stanley — Cynthia
  rel(15, 16, "Romance", "married, he owns Vance Refrigeration"), // Phyllis — Bob
];

export { characters, relationships, COLORS };

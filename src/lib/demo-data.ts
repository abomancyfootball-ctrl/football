export const demoTournament = {
  name: "دورة قرية أبومنسي الرمضانية",
  year: 2027,
  status: "جارية",
  system: "مجموعات ثم خروج مغلوب",
  venue: "ملعب قرية أبومنسي",
  teams: 8,
  matches: 12,
  goals: 27
};

export const teams = [
  { id: "t1", name: "أبومنسي", group: "A", played: 2, won: 2, drawn: 0, lost: 0, gf: 6, ga: 2, points: 6 },
  { id: "t2", name: "الشباب", group: "A", played: 2, won: 1, drawn: 0, lost: 1, gf: 4, ga: 3, points: 3 },
  { id: "t3", name: "النجوم", group: "A", played: 2, won: 0, drawn: 1, lost: 1, gf: 2, ga: 4, points: 1 },
  { id: "t4", name: "الأبطال", group: "A", played: 2, won: 0, drawn: 1, lost: 1, gf: 2, ga: 5, points: 1 },
  { id: "t5", name: "الصقور", group: "B", played: 2, won: 2, drawn: 0, lost: 0, gf: 7, ga: 1, points: 6 },
  { id: "t6", name: "الاتحاد", group: "B", played: 2, won: 1, drawn: 0, lost: 1, gf: 3, ga: 3, points: 3 },
  { id: "t7", name: "الفرسان", group: "B", played: 2, won: 0, drawn: 1, lost: 1, gf: 2, ga: 4, points: 1 },
  { id: "t8", name: "النسور", group: "B", played: 2, won: 0, drawn: 1, lost: 1, gf: 1, ga: 5, points: 1 }
];

export const matches = [
  { id: "m1", home: "أبومنسي", away: "الشباب", score: "3 - 1", date: "2027-02-18", time: "09:30 م", status: "انتهت" },
  { id: "m2", home: "الصقور", away: "الاتحاد", score: "2 - 0", date: "2027-02-18", time: "10:30 م", status: "انتهت" },
  { id: "m3", home: "النجوم", away: "الأبطال", score: "1 - 1", date: "2027-02-19", time: "09:30 م", status: "انتهت" },
  { id: "m4", home: "الفرسان", away: "النسور", score: "1 - 1", date: "2027-02-19", time: "10:30 م", status: "انتهت" },
  { id: "m5", home: "أبومنسي", away: "النجوم", score: "—", date: "2027-02-21", time: "09:30 م", status: "قادمة" },
  { id: "m6", home: "الصقور", away: "الفرسان", score: "—", date: "2027-02-21", time: "10:30 م", status: "قادمة" }
];

export const scorers = [
  { name: "محمد أحمد", team: "أبومنسي", goals: 4 },
  { name: "عمر خالد", team: "الصقور", goals: 3 },
  { name: "أحمد محمود", team: "الشباب", goals: 2 }
];

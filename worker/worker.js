/**
 * BEHIND THE PLATE: the kitchen.
 *
 * A Cloudflare Worker that answers questions about three fictional dishes.
 * The recipe data below is the only source of every answer on the website.
 * It is a structured lookup, not an AI model.
 */

export const DISHES = {
  1: {
    id: 1,
    name: "בוראטה בגינת השף",
    course: "מנה ראשונה",
    ingredients: ["בוראטה", "עלי רוקט", "עגבניות שרי", "בזיליקום", "נענע", "פיסטוקים", "שמן זית", "מלח ים"],
    nuts: ["פיסטוקים"],
    gluten: [],
    dairy: ["בוראטה"],
    vegetarian: true,
    vegetarianNote: "בגרסת ההדגמה הגבינה מיוצרת עם מקבה לא מן החי.",
    preparationMinutes: 10,
    recommendation: "לצד לימונדת עשבים קרה ופרוסת לחם שאינה חלק מהמנה (הלחם מכיל גלוטן).",
    story: "המנה נולדה בערוגת עשבי התיבול שמאחורי המטבח הדמיוני שלנו: קוטפים, קורעים בוראטה ביד, ומוסיפים פיסטוקים רק ברגע ההגשה כדי שיישארו פריכים.",
  },
  2: {
    id: 2,
    name: "ריזוטו פטריות יער",
    course: "מנה עיקרית",
    ingredients: ["אורז ארבוריו", "פטריות עונתיות", "ציר ירקות", "חמאה", "גבינה קשה בסגנון פרמזן (מקבה לא מן החי)", "בצל שאלוט", "תימין טרי", "שמן זית"],
    nuts: [],
    gluten: [],
    dairy: ["חמאה", "גבינה קשה בסגנון פרמזן"],
    vegetarian: true,
    vegetarianNote: "ציר ירקות בלבד, וגבינה עם מקבה לא מן החי.",
    preparationMinutes: 30,
    recommendation: "עם סלט עלים חריף ולימון טרי, שחותכים את העושר של החמאה.",
    story: "את הציר מתחילים בבוקר, והאורז מקבל אותו מצקת אחרי מצקת. הפטריות נצרבות בנפרד, כדי שישמרו על טעם היער ועל המרקם.",
  },
  3: {
    id: 3,
    name: "שוקולד בחצות",
    course: "קינוח",
    ingredients: ["שוקולד מריר", "שמנת", "ביצים", "סוכר", "קרם וניל", "אגוזי לוז מקורמלים", "פתיתי וופל", "מלח ים"],
    nuts: ["אגוזי לוז"],
    gluten: ["פתיתי וופל"],
    dairy: ["שמנת", "קרם וניל", "שוקולד מריר"],
    vegetarian: true,
    vegetarianNote: "ללא ג׳לטין. המנה מכילה ביצים.",
    preparationMinutes: 25,
    recommendation: "עם אספרסו קצר או תה נענע, אחרי הפסקה קטנה מהמנה העיקרית.",
    story: "השם נולד מהשעה הדמיונית שבה צוות המטבח מתיישב אחרי משמרת: כפית מוס, משהו פריך מלוז, ושקט.",
  },
};

export const SAFETY_NOTE = "נתוני הדגמה למתכון בדיוני. לא נבדקו זיהום צולב או תנאי הכנה, ואין להסתמך על כך לבטיחות אלרגנים.";

const list = (items) => items.join(", ");

/** One entry per supported question: a Hebrew label and how to answer it from the data. */
export const QUESTIONS = {
  nuts: {
    label: "יש בזה אגוזים?",
    answer: (d) => (d.nuts.length ? `כן, במתכון יש ${list(d.nuts)}.` : "מתכון ההדגמה של המנה אינו מכיל אגוזים."),
    data: (d) => ({ nutIngredients: d.nuts }),
  },
  vegetarian: {
    label: "האם המנה צמחונית?",
    answer: (d) => `${d.vegetarian ? "כן, המנה צמחונית." : "לא, המנה אינה צמחונית."} ${d.vegetarianNote}`,
    data: (d) => ({ vegetarian: d.vegetarian }),
  },
  gluten: {
    label: "האם המנה מכילה גלוטן?",
    answer: (d) => (d.gluten.length ? `כן, המנה מכילה גלוטן: ${list(d.gluten)}.` : "במתכון ההדגמה אין מרכיבים המכילים גלוטן."),
    data: (d) => ({ containsGluten: d.gluten.length > 0, glutenIngredients: d.gluten }),
  },
  dairy: {
    label: "האם המנה מכילה מוצרי חלב?",
    answer: (d) => (d.dairy.length ? `כן, יש בה מוצרי חלב: ${list(d.dairy)}.` : "במתכון ההדגמה אין מוצרי חלב."),
    data: (d) => ({ containsDairy: d.dairy.length > 0, dairyIngredients: d.dairy }),
  },
  ingredients: {
    label: "מהם מרכיבי המנה?",
    answer: (d) => `במנה: ${list(d.ingredients)}.`,
    data: (d) => ({ ingredients: d.ingredients }),
  },
  preparation_time: {
    label: "כמה זמן לוקח להכין אותה?",
    answer: (d) => `כ־${d.preparationMinutes} דקות מרגע ההזמנה.`,
    data: (d) => ({ preparationMinutes: d.preparationMinutes }),
  },
  recommendation: {
    label: "מה השף ממליץ לשלב עם המנה?",
    answer: (d) => d.recommendation,
    data: () => ({}),
  },
  story: {
    label: "מה הסיפור מאחורי המנה?",
    answer: (d) => d.story,
    data: () => ({}),
  },
};

const CORS = { "Access-Control-Allow-Origin": "*" };
const ALLOWED_METHODS = "GET, HEAD, POST, OPTIONS";
const COUNT_KEY = "visits";

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...CORS,
      ...headers,
    },
  });
}

const fail = (status, code, error, extra = {}, headers = {}) => json({ error, code, ...extra }, status, headers);

function answerDish(params) {
  const rawDish = params.get("dish");
  const question = params.get("question") ?? "nuts";

  if (rawDish === null) return fail(400, "missing_dish", "חסר מספר מנה. נסו ?dish=1");
  if (!/^[0-9]{1,3}$/.test(rawDish)) return fail(400, "invalid_dish", "מספר המנה צריך להיות 1, 2 או 3.");
  if (!Object.hasOwn(DISHES, rawDish)) return fail(404, "unknown_dish", "אין מנה כזאת בתפריט.");
  if (!Object.hasOwn(QUESTIONS, question)) {
    return fail(400, "unknown_question", "השף לא מכיר את השאלה הזאת.", { supported: Object.keys(QUESTIONS) });
  }

  const dish = DISHES[rawDish];
  const q = QUESTIONS[question];
  return json({
    dish: dish.name,
    nuts: dish.nuts.length > 0,
    answer: q.answer(dish),
    dishId: dish.id,
    question,
    questionLabel: q.label,
    data: q.data(dish),
    note: SAFETY_NOTE,
  });
}

/**
 * Visit counter kept in Workers KV. GET reads, POST adds one.
 * KV is eventually consistent and this read-then-write is not atomic,
 * so two visits at the same moment can be counted once.
 */
async function count(request, env) {
  if (!env?.VISITS) return fail(503, "counter_unavailable", "מונה הביקורים אינו מוגדר.");
  let visits = Number(await env.VISITS.get(COUNT_KEY)) || 0;
  if (request.method === "POST") {
    // KV accepts about one write per second per key; a refused write keeps the stored number.
    try {
      await env.VISITS.put(COUNT_KEY, String(visits + 1));
      visits += 1;
    } catch {}
  }
  return json({ visits, counted: "טעינות של אתר המסעדה, לא מבקרים ייחודיים" });
}

function menu() {
  return json({
    restaurant: "BEHIND THE PLATE",
    message: "המטבח פתוח. שאלו על מנה.",
    dishes: Object.values(DISHES).map(({ id, name, course }) => ({ id, name, course })),
    questions: Object.entries(QUESTIONS).map(([id, q]) => ({ id, label: q.label })),
    examples: ["/?dish=1", "/?dish=2&question=ingredients", "/count"],
    note: SAFETY_NOTE,
  });
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const isCount = url.pathname === "/count";
      if (url.pathname !== "/" && !isCount) return fail(404, "not_found", "הנתיב לא קיים.");

      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: { ...CORS, "Access-Control-Allow-Methods": ALLOWED_METHODS, "Access-Control-Max-Age": "86400" },
        });
      }

      const allowed = isCount ? ["GET", "HEAD", "POST"] : ["GET", "HEAD"];
      if (!allowed.includes(request.method)) {
        const allow = [...allowed, "OPTIONS"].join(", ");
        return fail(405, "method_not_allowed", "השיטה הזאת לא נתמכת כאן.", {}, { Allow: allow });
      }

      const response = isCount
        ? await count(request, env)
        : url.searchParams.has("dish") || url.searchParams.has("question")
          ? answerDish(url.searchParams)
          : menu();

      return request.method === "HEAD"
        ? new Response(null, { status: response.status, headers: response.headers })
        : response;
    } catch (error) {
      console.error(error);
      return fail(500, "internal_error", "תקלה במטבח. נסו שוב.");
    }
  },
};

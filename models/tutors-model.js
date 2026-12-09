import database from '../database.js';

export const readTutorLanguages = async (tutorId) => {
  const sql = `
    SELECT Languages.LanguageID, Languages.LanguageName
    FROM TutorLanguages
    INNER JOIN Languages ON TutorLanguages.TutorLanguageLanguageID = Languages.LanguageID
    WHERE TutorLanguages.TutorLanguageTutorID = ?
    ORDER BY Languages.LanguageName`;
  const [rows] = await database.query(sql, [tutorId]);
  return rows;
};

export const tutorTeachesLanguage = async (tutorId, languageId, db = database) => {
  const sql = `
    SELECT COUNT(*) AS LanguageCount FROM TutorLanguages
    WHERE TutorLanguageTutorID = ? AND TutorLanguageLanguageID = ?`;
  const [rows] = await db.query(sql, [tutorId, languageId]);
  return rows[0].LanguageCount > 0;
};

// ---------- SEARCH ----------

// Builds the WHERE part of the search. The language is always given; the level and prices
// are only added if the learner chose them. Every value is still sent as a ? placeholder.
const searchConditions = (search) => {
  const conditions = [
    'TutorLanguages.TutorLanguageLanguageID = ?',
    "Users.UserType = 'Tutor'",
    'Users.UserApproved = 1',
  ];
  const values = [search.languageId];

  if (search.level) {
    conditions.push(
      '? BETWEEN TutorLanguages.TutorLanguageLowestLevel AND TutorLanguages.TutorLanguageHighestLevel',
    );
    values.push(search.level);
  }
  if (search.minPrice !== null) {
    conditions.push('Users.UserPricePerHour >= ?');
    values.push(search.minPrice);
  }
  if (search.maxPrice !== null) {
    conditions.push('Users.UserPricePerHour <= ?');
    values.push(search.maxPrice);
  }
  return { where: conditions.join(' AND '), values };
};

const FROM_TUTORS = `
  FROM TutorLanguages
  INNER JOIN Users ON TutorLanguages.TutorLanguageTutorID = Users.UserID
  INNER JOIN Languages ON TutorLanguages.TutorLanguageLanguageID = Languages.LanguageID`;

export const countTutors = async (search) => {
  const { where, values } = searchConditions(search);
  const sql = `SELECT COUNT(*) AS TutorCount ${FROM_TUTORS} WHERE ${where}`;
  const [rows] = await database.query(sql, values);
  return rows[0].TutorCount;
};

// Lowest price first. Tutors with the same price are in order of last name, then first name.
export const searchTutors = async (search, limit, offset) => {
  const { where, values } = searchConditions(search);
  const sql = `
    SELECT Users.UserID,
           Users.UserFirstName,
           Users.UserLastName,
           Users.UserPricePerHour,
           Languages.LanguageID,
           Languages.LanguageName,
           TutorLanguages.TutorLanguageLowestLevel,
           TutorLanguages.TutorLanguageHighestLevel
    ${FROM_TUTORS}
    WHERE ${where}
    ORDER BY Users.UserPricePerHour, Users.UserLastName, Users.UserFirstName
    LIMIT ? OFFSET ?`;
  const [rows] = await database.query(sql, [...values, limit, offset]);
  return rows;
};

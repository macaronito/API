import database from '../database.js';

export const readLanguages = async () => {
  const sql = 'SELECT LanguageID, LanguageName FROM Languages ORDER BY LanguageName';
  const [rows] = await database.query(sql);
  return rows;
};

export const readLanguage = async (languageId) => {
  const sql = 'SELECT LanguageID, LanguageName FROM Languages WHERE LanguageID = ?';
  const [rows] = await database.query(sql, [languageId]);
  return rows[0];
};

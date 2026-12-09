import { conformTutor, conformSearchResult } from '../utils/conformance.js';
import { LEVELS, toWholeNumber, toPrice, validatePaging } from '../utils/validation.js';
import { readApprovedTutor } from '../models/users-model.js';
import { readTutorLanguages, countTutors, searchTutors } from '../models/tutors-model.js';
import { readLanguage } from '../models/languages-model.js';

// ---------- VALIDATION ----------

// GET /api/tutors?languageId=2&level=B1&minPrice=10&maxPrice=25&page=1&limit=10
// languageId is needed. level, minPrice and maxPrice can be left out.
const validateSearch = (query) => {
  const languageId = toWholeNumber(query.languageId);
  if (languageId === null) return { error: 'languageId must be a whole number of 1 or more.' };

  const level = query.level === undefined || query.level === '' ? null : query.level;
  if (level !== null && !LEVELS.includes(level)) {
    return { error: `level must be one of ${LEVELS.join(', ')}.` };
  }

  const prices = {};
  for (const name of ['minPrice', 'maxPrice']) {
    const value = query[name];
    prices[name] = value === undefined || value === '' ? null : toPrice(value);
    if (value !== undefined && value !== '' && prices[name] === null) {
      return { error: `${name} must be a price in pounds of 0 or more, e.g. 20 or 12.50.` };
    }
  }
  if (prices.minPrice !== null && prices.maxPrice !== null && prices.minPrice > prices.maxPrice) {
    return { error: 'minPrice cannot be higher than maxPrice.' };
  }

  return { languageId, level, ...prices };
};

// ---------- CONTROLLERS ----------

export const getTutors = async (req, res) => {
  const search = validateSearch(req.query);
  if (search.error) return res.status(400).json({ message: search.error });
  const paging = validatePaging(req.query);
  if (paging.error) return res.status(400).json({ message: paging.error });
  const { page, limit } = paging;

  try {
    if (!(await readLanguage(search.languageId))) {
      return res.status(404).json({ message: `No language found with ID ${search.languageId}.` });
    }
    const totalTutors = await countTutors(search);
    const records = await searchTutors(search, limit, (page - 1) * limit);

    return res.status(200).json({
      page,
      limit,
      totalTutors,
      totalPages: Math.ceil(totalTutors / limit),
      tutors: records.map(conformSearchResult),
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: 'Could not search for tutors. Please try again later.' });
  }
};

export const getTutorLanguages = async (req, res) => {
  const { tutorId } = req;
  try {
    const tutor = await readApprovedTutor(tutorId);
    if (!tutor) {
      return res.status(404).json({ message: `No approved tutor found with ID ${tutorId}.` });
    }
    const languages = await readTutorLanguages(tutorId);
    return res.status(200).json(conformTutor(tutor, languages));
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: 'Could not retrieve the tutor. Please try again later.' });
  }
};

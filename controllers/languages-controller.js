import { conformLanguage } from '../utils/conformance.js';
import { readLanguages } from '../models/languages-model.js';

// For the Language drop-down list on the search form.
export const getLanguages = async (req, res) => {
  try {
    const languages = await readLanguages();
    return res.status(200).json(languages.map(conformLanguage));
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ message: 'Could not retrieve the languages. Please try again later.' });
  }
};

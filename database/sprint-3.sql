-- SPRINT 3: "As a learner, I would like to search for tutors by language, price and level."
--           "As a learner, I would like to cancel a lesson."
-- Cancelling a lesson only changes LessonStatus to 'Cancelled', which the CKLessonStatus check
-- already allows, so only the search needs changes to the tables.

-- // TUTOR PRICE //
-- One price per hour for each tutor, in pounds. Learners have no price, so it is NULL for them.
ALTER TABLE `Users`
  ADD `UserPricePerHour` decimal(5,2) DEFAULT NULL,
  ADD CONSTRAINT `CKUserPricePerHour` CHECK (`UserPricePerHour` >= 0);

-- (Test data: prices between £12 and £35, worked out from the tutor's ID so they are the same every time)
UPDATE `Users` SET `UserPricePerHour` = 12 + (`UserID` * 7) % 24
WHERE `UserType` = 'Tutor';

-- // LEVELS TAUGHT FOR EACH LANGUAGE //
-- A tutor teaches a range of levels for each language, e.g. A1 to B2.
-- The levels sort A1 < A2 < B1 < B2 < C1 < C2 as text, so a range can be checked with BETWEEN.
ALTER TABLE `TutorLanguages`
  ADD `TutorLanguageLowestLevel` varchar(2) NOT NULL DEFAULT 'A1',
  ADD `TutorLanguageHighestLevel` varchar(2) NOT NULL DEFAULT 'C2',
  ADD CONSTRAINT `CKTutorLanguageLowestLevel`
    CHECK (`TutorLanguageLowestLevel` IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  ADD CONSTRAINT `CKTutorLanguageHighestLevel`
    CHECK (`TutorLanguageHighestLevel` IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  ADD CONSTRAINT `CKTutorLanguageLevelRange`
    CHECK (`TutorLanguageLowestLevel` <= `TutorLanguageHighestLevel`);

-- (Test data: the lowest and highest level each tutor has taught in that language so far.
--  Tutors with no lessons keep the defaults, A1 to C2.)
UPDATE `TutorLanguages`
INNER JOIN (
  SELECT `LessonTutorID`, `LessonLanguageID`,
         MIN(`LessonLevel`) AS `LowestLevel`, MAX(`LessonLevel`) AS `HighestLevel`
  FROM `Lessons`
  GROUP BY `LessonTutorID`, `LessonLanguageID`
) AS `Taught`
  ON `Taught`.`LessonTutorID` = `TutorLanguages`.`TutorLanguageTutorID`
  AND `Taught`.`LessonLanguageID` = `TutorLanguages`.`TutorLanguageLanguageID`
SET `TutorLanguages`.`TutorLanguageLowestLevel` = `Taught`.`LowestLevel`,
    `TutorLanguages`.`TutorLanguageHighestLevel` = `Taught`.`HighestLevel`;

const lessonService = require("../services/lesson.service");
const asyncHandler = require("../utils/asyncHandler");

const showCourseLessons = asyncHandler(async (req, res) => {
  const result = await lessonService.showCourseLessons(req.params.courseId, req.user);
  res.status(200).json({ success: true, data: result });
});

const showLesson = asyncHandler(async (req, res) => {
  const result = await lessonService.showLesson(req.params.id, req.user);
  res.status(200).json({ success: true, data: result });
});

const createLesson = asyncHandler(async (req, res) => {
  const result = await lessonService.createLesson(
    req.params.courseId,
    req.body,
    req.user,
  );
  res.status(201).json({ success: true, data: result });
});

const updateLesson = asyncHandler(async (req, res) => {
    const result = await lessonService.updateLesson(req.params.id, req.body, req.user);
    res.status(200).json({success : true, data : result});
});

const deleteLesson = asyncHandler(async (req, res) => {
    const result = await lessonService.deleteLesson(req.params.id, req.user);
    res.status(200).json({success : true});
})

module.exports = { showCourseLessons, showLesson, createLesson, updateLesson, deleteLesson };

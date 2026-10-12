const courseService = require("../services/course.service");
const asyncHandler = require("../utils/asyncHandler");

const createCourse = asyncHandler(async (req, res) => {
  const result = await courseService.createCourse(req.user, req.body);
  res.status(201).json({ success: true, data: result });
});

const showCourse = asyncHandler(async (req, res) => {
  const result = await courseService.showCourse(req.params.id, req.user);
  res.status(200).json({ success: true, data: result });
});

const showAllCourses = asyncHandler(async (req, res) => {
  const result = await courseService.showAllCourses(req.query);
  res.status(200).json({ success: true, data: result });
});

const ownCourses = asyncHandler(async (req, res) => {
  const result = await courseService.ownCourses(req.user);
  res.status(200).json({ success: true, data: result });
});

const updateCourse = asyncHandler(async (req, res) => {
  const result = await courseService.updateCourse(req.params.id, req.body, req.user);
  res.status(200).json({success : true, data : result});
})

const deleteCourse = asyncHandler(async (req, res) => {
  const result = await courseService.deleteCourse(req.params.id, req.user);
  res.status(200).json({success : true});
})

const enrolledStudents = asyncHandler(async (req, res) => {
  const result = await courseService.enrolledStudents(req.params.id, req.user);
  res.status(200).json({success: true, data: result});
})

module.exports = { createCourse, showCourse, showAllCourses, ownCourses, updateCourse, deleteCourse, enrolledStudents};

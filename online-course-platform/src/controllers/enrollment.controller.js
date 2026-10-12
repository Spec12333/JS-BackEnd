const enrollmentService = require("../services/enrollment.service");
const asyncHandler = require("../utils/asyncHandler");

const enrollCourse = asyncHandler(async (req, res) => {
  const result = await enrollmentService.enrollCourse(req.body, req.user);
  res.status(201).json({ success: true, data: result });
});

const ownEnrollments = asyncHandler(async (req, res) => {
    const result = await enrollmentService.ownEnrollments(req.user);
    res.status(200).json({success : true, data : result});
});

const updateProgress = asyncHandler(async (req, res) => {
    const result = await enrollmentService.updateProgress(req.params.id, req.body.progress, req.user);
    res.status(200).json({success : true, data : result});
})

const deleteEnrollment = asyncHandler(async (req, res) => {
    const result = await enrollmentService.deleteEnrollment(req.params.id, req.user);
    res.status(200).json({success : true, data : result});
})

const showAllEnrollments = asyncHandler(async (req, res) => {
    const result = await enrollmentService.showAllEnrollments();
    res.status(200).json({success : true, data : result});
});

module.exports = { enrollCourse, ownEnrollments, updateProgress, deleteEnrollment, showAllEnrollments };

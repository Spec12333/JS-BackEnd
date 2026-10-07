const router = require("express").Router();
router.use("/auth", require("./auth.routes"));
router.use("/users", require("./user.routes"));
router.use("/courses", require("./course.routes"));
router.use("/lessons", require("./lesson.routes"));
router.use("/enrollments", require("./enrollment.routes"));
module.exports = router;

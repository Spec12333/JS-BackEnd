const router = require("express").Router();
const authRoute = require("./auth.routes");
const userRoute = require("./user.routes");
const courseRoute = require("./course.routes");
const lessonRoute = require("./lesson.routes");
const enrollmentRoute = require("./enrollment.routes");

router.use("/auth", authRoute);
router.use("/users", userRoute);
router.use("/courses", courseRoute);
router.use("/lessons", lessonRoute);
router.use("/enrollments", enrollmentRoute);

module.exports = router;

const bcrypt = require("bcrypt");
const ROLES = require("../constants/roles");
const { sequelize, ensureDatabaseExists } = require("../config/database");
const { User, Course, Lesson, Enrollment } = require("../models");

const PASSWORD = "123456";

const seedUsers = async (hashedPassword) => {
  const data = [
    { fullName: "Admin User", email: "admin@test.com", role: ROLES.ADMIN },
    {
      fullName: "Instructor One",
      email: "i1@test.com",
      role: ROLES.INSTRUCTOR,
    },
    { fullName: "Student One", email: "s1@test.com", role: ROLES.STUDENT },
  ];

  const users = {};

  for (const item of data) {
    const [user, created] = await User.findOrCreate({
      where: { email: item.email },
      defaults: { ...item, password: hashedPassword },
    });

    users[item.email] = user;
    console.log(
      `  ${created ? "created" : "exists "}  ${item.role.padEnd(10)} ${item.email}`,
    );
  }

  return users;
};

const seedCourses = async (users) => {
  const instructorId = users["i1@test.com"].id;

  const data = [
    {
      title: "Node.js Basics",
      description: "Build a REST API with Express and Sequelize from scratch.",
      category: "Programming",
      level: "beginner",
      price: 49.99,
      isPublished: true,
      instructorId,
    },
    {
      title: "Advanced PostgreSQL",
      description: "Indexes, joins, transactions and query planning in depth.",
      category: "Databases",
      level: "advanced",
      price: 79.99,
      isPublished: true,
      instructorId,
    },
    {
      title: "Unpublished Draft Course",
      description:
        "Still being written — visible only to its owner and admins.",
      category: "Design",
      level: "intermediate",
      price: 0,
      isPublished: false,
      instructorId,
    },
  ];

  const courses = {};

  for (const item of data) {
    const [course, created] = await Course.findOrCreate({
      where: { title: item.title, instructorId: item.instructorId },
      defaults: item,
    });

    courses[item.title] = course;
    console.log(
      `  ${created ? "created" : "exists "}  ${item.isPublished ? "published" : "draft    "}  ${item.title}`,
    );
  }

  return courses;
};

const seedLessons = async (courses) => {
  const data = [
    {
      courseTitle: "Node.js Basics",
      lessons: [
        {
          title: "Introduction",
          content: "What we will build and why.",
          duration: 10,
          order: 1,
        },
        {
          title: "Express Routing",
          content: "Routers, params and middleware.",
          duration: 25,
          order: 2,
          videoUrl: "https://example.com/videos/routing",
        },
        {
          title: "Sequelize Models",
          content: "Defining models and associations.",
          duration: 35,
          order: 3,
        },
      ],
    },
    {
      courseTitle: "Advanced PostgreSQL",
      lessons: [
        {
          title: "How Indexes Work",
          content: "B-trees and when they help.",
          duration: 30,
          order: 1,
        },
        {
          title: "Joins in Practice",
          content: "Inner, left and the planner's choices.",
          duration: 40,
          order: 2,
        },
      ],
    },
    {
      courseTitle: "Unpublished Draft Course",
      lessons: [
        {
          title: "Spacing and Rhythm",
          content: "Why consistent spacing matters.",
          duration: 15,
          order: 1,
        },
      ],
    },
  ];

  for (const group of data) {
    const course = courses[group.courseTitle];
    let createdCount = 0;

    for (const item of group.lessons) {
      const [, created] = await Lesson.findOrCreate({
        where: { courseId: course.id, order: item.order },
        defaults: { ...item, courseId: course.id },
      });

      if (created) createdCount += 1;
    }

    const existed = group.lessons.length - createdCount;
    console.log(
      `  ${createdCount} created, ${existed} existed   "${group.courseTitle}"`,
    );
  }
};

const seedEnrollments = async (users, courses) => {
  const studentId = users["s1@test.com"].id;

  const data = [
    { courseTitle: "Node.js Basics", status: "active", progress: 30 },
    { courseTitle: "Advanced PostgreSQL", status: "completed", progress: 100 },
    {
      courseTitle: "Unpublished Draft Course",
      status: "cancelled",
      progress: 10,
    },
  ];

  for (const item of data) {
    const course = courses[item.courseTitle];

    const [, created] = await Enrollment.findOrCreate({
      where: { userId: studentId, courseId: course.id },
      defaults: {
        userId: studentId,
        courseId: course.id,
        status: item.status,
        progress: item.progress,
        enrolledAt: new Date(),
      },
    });

    console.log(
      `  ${created ? "created" : "exists "}  ${item.status.padEnd(9)} ${String(item.progress).padStart(3)}%  "${item.courseTitle}"`,
    );
  }
};

const seed = async () => {
  try {
    await ensureDatabaseExists();
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log("Database ready\n");

    const hashedPassword = await bcrypt.hash(PASSWORD, 10);

    console.log("Users:");
    const users = await seedUsers(hashedPassword);

    console.log("\nCourses:");
    const courses = await seedCourses(users);

    console.log("\nLessons:");
    await seedLessons(courses);

    console.log("\nEnrollments:");
    await seedEnrollments(users, courses);

    console.log(
      `\nSeed finished. Test accounts (password for all: ${PASSWORD}):`,
    );
    console.log(
      "  admin@test.com   admin       — manages users, courses and enrollments",
    );
    console.log(
      "  i1@test.com      instructor  — owns 3 courses, one of them unpublished",
    );
    console.log(
      "  s1@test.com      student     — 3 enrollments: active, completed, cancelled",
    );
  } catch (err) {
    console.error("\nSeed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

seed();

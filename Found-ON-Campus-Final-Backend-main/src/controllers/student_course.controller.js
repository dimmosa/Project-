const StudentCourse = require('../models/student_course.model');
const CourseContent = require('../models/course_content.model');
const Notification = require('../models/notification.model');

const studentCourseController = {
  // Course Management
  createCourse: async (req, res) => {
    try {
      const { name, description } = req.body;
      const course = await StudentCourse.create({ userId: req.user.id, name, description });

      await Notification.create({
        userId: req.user.id,
        type: 'study',
        title: 'New Course Created',
        message: `Your course "${name}" has been created successfully.`,
        priority: 'regular'
      });

      res.status(201).json(course);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  getCourses: async (req, res) => {
    try {
      const courses = await StudentCourse.findAllByUserId(req.user.id);
      res.json(courses);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  updateCourse: async (req, res) => {
    try {
      const course = await StudentCourse.update(req.params.id, req.user.id, req.body);
      if (!course) return res.status(404).json({ message: 'Course not found' });
      res.json(course);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  deleteCourse: async (req, res) => {
    try {
      await StudentCourse.delete(req.params.id, req.user.id);
      res.json({ message: 'Course deleted' });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  // Content Management
  addContent: async (req, res) => {
    try {
      const { type, title, content } = req.body;
      const courseId = req.params.courseId;
      
      // Verify ownership
      const course = await StudentCourse.findById(courseId, req.user.id);
      if (!course) return res.status(404).json({ message: 'Course not found' });

      let fileUrl = null;
      if (req.file) {
        fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      }

      const newContent = await CourseContent.create({
        courseId, type, title, content, fileUrl
      });

      await Notification.create({
        userId: req.user.id,
        type: 'study',
        title: 'Material Added to Course',
        message: `New material "${title}" has been added to your course: ${course.name}.`,
        priority: 'regular'
      });

      res.status(201).json(newContent);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  getCourseContent: async (req, res) => {
    try {
      const courseId = req.params.courseId;
      // Verify ownership
      const course = await StudentCourse.findById(courseId, req.user.id);
      if (!course) return res.status(404).json({ message: 'Course not found' });

      const content = await CourseContent.findAllByCourseId(courseId);
      res.json(content);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  updateContent: async (req, res) => {
    try {
      const { title, content } = req.body;
      let fileUrl = req.body.fileUrl;

      if (req.file) {
        fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      }

      const updated = await CourseContent.update(req.params.id, { title, content, fileUrl });
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  },

  deleteContent: async (req, res) => {
    try {
      await CourseContent.delete(req.params.id);
      res.json({ message: 'Content deleted' });
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
};

module.exports = studentCourseController;
 

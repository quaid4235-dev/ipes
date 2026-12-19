
import { Router } from 'express';
import { login, logout, me, changePassword } from '../controllers/authController.js';
import * as certs from '../controllers/admin/certificatesController.js';
import * as posts from '../controllers/admin/postsController.js';
import * as instructors from '../controllers/admin/instructorsController.js';
import * as courses from '../controllers/admin/coursesController.js';
import * as applications from '../controllers/admin/applicationsController.js';
import * as settings from '../controllers/admin/settingsController.js';
import { getDashboard } from '../controllers/admin/dashboardController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireCsrf } from '../middleware/csrf.js';
import { uploadPostMedia, uploadInstructorPhoto } from '../middleware/upload.js';

const router = Router();

// Authentication
router.post('/login', login);
router.post('/logout', requireAdmin, logout);
router.get('/me', me);
router.post('/password', requireAdmin, requireCsrf, changePassword);

// All routes below require admin authentication
router.use(requireAdmin);

// Dashboard
router.get('/dashboard', getDashboard);

// Certificates
router.get('/certificates', certs.listCertificates);
router.get('/certificates/new', certs.getCertificate);
router.get('/certificates/:id', certs.getCertificate);
router.post('/certificates', requireCsrf, certs.createCertificate);
router.put('/certificates/:id', requireCsrf, certs.updateCertificate);
router.post('/certificates/:id/:action(revoke|restore)', requireCsrf, certs.setCertificateStatus);
router.delete('/certificates/:id', requireCsrf, certs.deleteCertificate);

// Posts
router.get('/posts', posts.listPosts);
router.get('/posts/:id', posts.getPost);
router.post('/posts', requireCsrf, uploadPostMedia.single('media'), posts.createPost);
router.put('/posts/:id', requireCsrf, uploadPostMedia.single('media'), posts.updatePost);
router.delete('/posts/:id', requireCsrf, posts.deletePost);

// Instructors
router.get('/instructors', instructors.listInstructors);
router.get('/instructors/:id', instructors.getInstructor);
router.post('/instructors', requireCsrf, uploadInstructorPhoto.single('photo'), instructors.createInstructor);
router.put('/instructors/:id', requireCsrf, uploadInstructorPhoto.single('photo'), instructors.updateInstructor);
router.post('/instructors/:id/move', requireCsrf, instructors.moveInstructor);
router.delete('/instructors/:id', requireCsrf, instructors.deleteInstructor);

// Categories
router.get('/categories', courses.listCategories);
router.post('/categories', requireCsrf, courses.createCategory);
router.put('/categories/:id', requireCsrf, courses.updateCategory);
router.delete('/categories/:id', requireCsrf, courses.deleteCategory);

// Courses
router.get('/courses', courses.listCoursesAdmin);
router.get('/courses/:id', courses.getCourseAdmin);
router.post('/courses', requireCsrf, courses.createCourse);
router.put('/courses/:id', requireCsrf, courses.updateCourse);
router.delete('/courses/:id', requireCsrf, courses.deleteCourse);

// Applications
router.get('/applications', applications.listApplications);
router.get('/applications/:id', applications.getApplication);
router.get('/applications/:id/photo', applications.getApplicationPhoto);
router.put('/applications/:id', requireCsrf, applications.updateApplicationStatus);

// Settings
router.get('/settings', settings.getAllSettings);
router.put('/settings', requireCsrf, settings.updateSettings);

export default router;

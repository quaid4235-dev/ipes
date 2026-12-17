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

// --- auth (login has no session yet, so no CSRF requirement; logout/password do) ---
router.post('/login', login);
router.post('/logout', requireAdmin, logout);
router.get('/me', me);
router.post('/password', requireAdmin, requireCsrf, changePassword);

// Everything below requires an admin session.
router.use(requireAdmin);

// --- dashboard ---
router.get('/dashboard', getDashboard);

// --- certificates (the headline feature) ---
router.get('/certificates', certs.listCertificates);
router.get('/certificates/new', certs.getCertificate); // :id is empty here — returns courses + suggested next number
router.get('/certificates/:id', certs.getCertificate);
router.post('/certificates', requireCsrf, certs.createCertificate);
router.put('/certificates/:id', requireCsrf, certs.updateCertificate);
router.post('/certificates/:id/:action(revoke|restore)', requireCsrf, certs.setCertificateStatus);
router.delete('/certificates/:id', requireCsrf, certs.deleteCertificate);

// --- posts ---
router.get('/posts', posts.listPosts);
router.get('/posts/:id', posts.getPost);
router.post('/posts', requireCsrf, uploadPostMedia.single('media'), posts.createPost);
router.put('/posts/:id', requireCsrf, uploadPostMedia.single('media'), posts.updatePost);
router.delete('/posts/:id', requireCsrf, posts.deletePost);

// --- instructors ---
router.get('/instructors', instructors.listInstructors);
router.get('/instructors/:id', instructors.getInstructor);
router.post('/instructors', requireCsrf, uploadInstructorPhoto.single('photo'), instructors.createInstructor);
router.put('/instructors/:id', requireCsrf, uploadInstructorPhoto.single('photo'), instructors.updateInstructor);
router.post('/instructors/:id/move', requireCsrf, instructors.moveInstructor);
router.delete('/instructors/:id', requireCsrf, instructors.deleteInstructor);

// --- categories & courses ---
router.get('/categories', courses.listCategories);
router.post('/categories', requireCsrf, courses.createCategory);
router.put('/categories/:id', requireCsrf, courses.updateCategory);
router.get('/courses', courses.listCoursesAdmin);
router.get('/courses/:id', courses.getCourseAdmin);
router.post('/courses', requireCsrf, courses.createCourse);
router.put('/courses/:id', requireCsrf, courses.updateCourse);
router.delete('/courses/:id', requireCsrf, courses.deleteCourse);

// --- applications ---
router.get('/applications', applications.listApplications);
router.get('/applications/:id', applications.getApplication);
router.get('/applications/:id/photo', applications.getApplicationPhoto);
router.put('/applications/:id', requireCsrf, applications.updateApplicationStatus);

// --- settings ---
router.get('/settings', settings.getAllSettings);
router.put('/settings', requireCsrf, settings.updateSettings);

export default router;

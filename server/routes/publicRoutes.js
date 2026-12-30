import { Router } from 'express';
import * as pub from '../controllers/publicController.js';
import { verifyCertificate } from '../controllers/certificateController.js';
import { applyCourseOptions, issueApplyToken, submitApplication } from '../controllers/applicationController.js';
import { uploadApplicantPhoto } from '../middleware/upload.js';
import { requireCsrf } from '../middleware/csrf.js';

const router = Router();

router.get('/settings', pub.getSettingsPublic);
router.get('/categories', pub.listCategories);
router.get('/courses', pub.listCourses);
router.get('/courses/:slug', pub.getCourse);
router.get('/instructors', pub.listInstructors);
router.get('/posts', pub.listPosts);
router.get('/posts/:slug', pub.getPost);

router.post('/verify-certificate', requireCsrf, verifyCertificate);

router.get('/apply/courses', applyCourseOptions);
router.get('/apply/token', issueApplyToken);
router.post('/apply', requireCsrf, uploadApplicantPhoto.single('photo'), submitApplication);

export default router;

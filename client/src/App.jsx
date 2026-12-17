import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import RequireAuth from './components/RequireAuth.jsx';

import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Courses from './pages/Courses.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import Instructors from './pages/Instructors.jsx';
import Apply from './pages/Apply.jsx';
import Updates from './pages/Updates.jsx';
import PostDetail from './pages/PostDetail.jsx';
import Contact from './pages/Contact.jsx';
import Privacy from './pages/Privacy.jsx';
import StudyAbroad from './pages/StudyAbroad.jsx';
import VerifyCertificate from './pages/VerifyCertificate.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminLogin from './pages/admin/Login.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminPosts from './pages/admin/Posts.jsx';
import AdminPostEdit from './pages/admin/PostEdit.jsx';
import AdminInstructors from './pages/admin/Instructors.jsx';
import AdminInstructorEdit from './pages/admin/InstructorEdit.jsx';
import AdminCourses from './pages/admin/Courses.jsx';
import AdminApplications from './pages/admin/Applications.jsx';
import AdminApplicationDetail from './pages/admin/ApplicationDetail.jsx';
import AdminCertificates from './pages/admin/Certificates.jsx';
import AdminCertificateEdit from './pages/admin/CertificateEdit.jsx';
import AdminSettings from './pages/admin/Settings.jsx';
import AdminPassword from './pages/admin/Password.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:slug" element={<CourseDetail />} />
        <Route path="/study-abroad" element={<StudyAbroad />} />
        <Route path="/instructors" element={<Instructors />} />
        <Route path="/apply" element={<Apply />} />
        <Route path="/updates" element={<Updates />} />
        <Route path="/updates/:slug" element={<PostDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/verify-certificate" element={<VerifyCertificate />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<RequireAuth />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="applications" element={<AdminApplications />} />
          <Route path="applications/:id" element={<AdminApplicationDetail />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="instructors" element={<AdminInstructors />} />
          <Route path="instructors/new" element={<AdminInstructorEdit />} />
          <Route path="instructors/:id" element={<AdminInstructorEdit />} />
          <Route path="posts" element={<AdminPosts />} />
          <Route path="posts/new" element={<AdminPostEdit />} />
          <Route path="posts/:id" element={<AdminPostEdit />} />
          <Route path="certificates" element={<AdminCertificates />} />
          <Route path="certificates/new" element={<AdminCertificateEdit />} />
          <Route path="certificates/:id" element={<AdminCertificateEdit />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="password" element={<AdminPassword />} />
        </Route>
      </Route>
    </Routes>
  );
}

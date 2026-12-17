import { useEffect, useState } from 'react';
import api from '../../api/client.js';

const BLANK_COURSE = { name: '', categoryId: '', summary: '', details: '', sortOrder: 99, isActive: true };
const BLANK_CATEGORY = { name: '', description: '', sortOrder: 99, isActive: true };

export default function Courses() {
  const [categories, setCategories] = useState([]);
  const [courses, setCourses] = useState([]);
  const [message, setMessage] = useState(null);
  const [tab, setTab] = useState('courses');
  const [search, setSearch] = useState('');
  const [newCourse, setNewCourse] = useState(BLANK_COURSE);
  const [newCategory, setNewCategory] = useState(BLANK_CATEGORY);

  function load() {
    Promise.all([api.get('/admin/categories'), api.get('/admin/courses')])
      .then(([catData, courseData]) => { setCategories(catData.categories); setCourses(courseData.courses); });
  }
  useEffect(load, []);

  function flash(type, text) { setMessage({ type, text }); setTimeout(() => setMessage(null), 4000); }
  function updateCourse(id, patch) { setCourses((items) => items.map((item) => item._id === id ? { ...item, ...patch } : item)); }
  function updateCategory(id, patch) { setCategories((items) => items.map((item) => item._id === id ? { ...item, ...patch } : item)); }

  async function addCourse(e) {
    e.preventDefault();
    try { await api.post('/admin/courses', newCourse); setNewCourse(BLANK_COURSE); flash('success', 'Course added.'); load(); }
    catch (err) { flash('error', err.message); }
  }
  async function saveCourse(course) {
    try {
      await api.put(`/admin/courses/${course._id}`, { categoryId: course.category?._id || course.category, name: course.name, summary: course.summary, details: course.details, sortOrder: course.sortOrder, isActive: course.isActive });
      flash('success', 'Course saved.'); load();
    } catch (err) { flash('error', err.message); }
  }
  async function deleteCourse(course) {
    if (!window.confirm('Delete this course? Courses with applications cannot be deleted.')) return;
    try { await api.del(`/admin/courses/${course._id}`); flash('success', 'Course deleted.'); load(); }
    catch (err) { flash('error', err.data?.error || err.message); }
  }
  async function addCategory(e) {
    e.preventDefault();
    try { await api.post('/admin/categories', newCategory); setNewCategory(BLANK_CATEGORY); flash('success', 'Category added.'); load(); }
    catch (err) { flash('error', err.message); }
  }
  async function saveCategory(category) {
    try {
      await api.put(`/admin/categories/${category._id}`, { name: category.name, description: category.description, sortOrder: category.sortOrder, isActive: category.isActive });
      flash('success', 'Category saved.'); load();
    } catch (err) { flash('error', err.message); }
  }
  async function deleteCategory(category) {
    if (!window.confirm('Delete this category? Courses must be moved or deleted first.')) return;
    try { await api.del(`/admin/categories/${category._id}`); flash('success', 'Category deleted.'); load(); }
    catch (err) { flash('error', err.data?.error || err.message); }
  }

  const query = search.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => `${course.name} ${course.summary || ''}`.toLowerCase().includes(query));
  const filteredCategories = categories.filter((category) => `${category.name} ${category.description || ''}`.toLowerCase().includes(query));

  return (
    <div className="courses-simple">
      <header className="simple-page-head">
        <div><h1>Courses</h1><p>Add, edit, and show or hide courses and categories.</p></div>
        <div className="simple-counts"><span><strong>{courses.length}</strong> courses</span><span><strong>{categories.length}</strong> categories</span></div>
      </header>
      {message && <p className={`alert alert-${message.type}`} role="status">{message.text}</p>}

      <div className="simple-tabs" role="tablist" aria-label="Course management">
        <button type="button" role="tab" aria-selected={tab === 'courses'} className={tab === 'courses' ? 'active' : ''} onClick={() => { setTab('courses'); setSearch(''); }}>Courses</button>
        <button type="button" role="tab" aria-selected={tab === 'categories'} className={tab === 'categories' ? 'active' : ''} onClick={() => { setTab('categories'); setSearch(''); }}>Categories</button>
      </div>

      {tab === 'courses' ? (
        <>
          <details className="simple-add" open>
            <summary>+ Add new course</summary>
            <form className="simple-add-form" onSubmit={addCourse}>
              <div className="field"><label htmlFor="course-name">Course name</label><input id="course-name" required value={newCourse.name} onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })} /></div>
              <div className="field"><label htmlFor="course-category">Category</label><select id="course-category" required value={newCourse.categoryId} onChange={(e) => setNewCourse({ ...newCourse, categoryId: e.target.value })}><option value="">Choose category</option>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></div>
              <div className="field field-wide"><label htmlFor="course-summary">Short summary</label><input id="course-summary" maxLength="300" value={newCourse.summary} onChange={(e) => setNewCourse({ ...newCourse, summary: e.target.value })} /></div>
              <div className="simple-add-actions"><button className="btn btn-teal" type="submit">Add course</button></div>
            </form>
          </details>

          <div className="simple-list-head">
            <h2>All courses</h2>
            <input type="search" aria-label="Search courses" placeholder="Search courses…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="simple-list">
            {filteredCourses.length === 0 ? <p className="simple-empty">No courses found.</p> : filteredCourses.map((course) => (
              <details className="simple-row" key={course._id}>
                <summary>
                  <span><strong>{course.name}</strong><small>{course.category?.name || categories.find((category) => category._id === course.category)?.name || 'No category'}</small></span>
                  <span className={`simple-status ${course.isActive ? 'active' : 'hidden'}`}>{course.isActive ? 'Visible' : 'Hidden'}</span>
                </summary>
                <form className="simple-edit" onSubmit={(e) => { e.preventDefault(); saveCourse(course); }}>
                  <div className="field"><label>Name</label><input required value={course.name} onChange={(e) => updateCourse(course._id, { name: e.target.value })} /></div>
                  <div className="field"><label>Category</label><select value={course.category?._id || course.category || ''} onChange={(e) => updateCourse(course._id, { category: { _id: e.target.value } })}>{categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}</select></div>
                  <div className="field field-wide"><label>Short summary</label><input value={course.summary || ''} onChange={(e) => updateCourse(course._id, { summary: e.target.value })} /></div>
                  <div className="field field-wide"><label>Details</label><textarea value={course.details || ''} onChange={(e) => updateCourse(course._id, { details: e.target.value })} /></div>
                  <label className="check"><input type="checkbox" checked={course.isActive} onChange={(e) => updateCourse(course._id, { isActive: e.target.checked })} /> Visible publicly</label>
                  <div className="simple-edit-actions"><button className="btn btn-teal btn-sm" type="submit">Save</button><button className="btn btn-danger btn-sm" type="button" onClick={() => deleteCourse(course)}>Delete</button></div>
                </form>
              </details>
            ))}
          </div>
        </>
      ) : (
        <>
          <details className="simple-add" open>
            <summary>+ Add new category</summary>
            <form className="simple-add-form category-add" onSubmit={addCategory}>
              <div className="field"><label htmlFor="category-name">Category name</label><input id="category-name" required value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} /></div>
              <div className="field field-wide"><label htmlFor="category-description">Description</label><input id="category-description" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} /></div>
              <div className="simple-add-actions"><button className="btn btn-teal" type="submit">Add category</button></div>
            </form>
          </details>

          <div className="simple-list-head">
            <h2>All categories</h2>
            <input type="search" aria-label="Search categories" placeholder="Search categories…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="simple-list">
            {filteredCategories.length === 0 ? <p className="simple-empty">No categories found.</p> : filteredCategories.map((category) => (
              <details className="simple-row" key={category._id}>
                <summary><span><strong>{category.name}</strong><small>{courses.filter((course) => (course.category?._id || course.category) === category._id).length} courses</small></span><span className={`simple-status ${category.isActive ? 'active' : 'hidden'}`}>{category.isActive ? 'Visible' : 'Hidden'}</span></summary>
                <form className="simple-edit" onSubmit={(e) => { e.preventDefault(); saveCategory(category); }}>
                  <div className="field"><label>Name</label><input required value={category.name} onChange={(e) => updateCategory(category._id, { name: e.target.value })} /></div>
                  <div className="field field-wide"><label>Description</label><input value={category.description || ''} onChange={(e) => updateCategory(category._id, { description: e.target.value })} /></div>
                  <label className="check"><input type="checkbox" checked={category.isActive} onChange={(e) => updateCategory(category._id, { isActive: e.target.checked })} /> Visible publicly</label>
                  <div className="simple-edit-actions"><button className="btn btn-teal btn-sm" type="submit">Save</button><button className="btn btn-danger btn-sm" type="button" onClick={() => deleteCategory(category)}>Delete</button></div>
                </form>
              </details>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

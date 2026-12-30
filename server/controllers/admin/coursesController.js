
import Course from '../../models/Course.js';
import Category from '../../models/Category.js';
import { slugify } from '../../utils/helpers.js';

export async function listCategories(req, res, next) {
  try {
    const categories = await Category.find().sort('sortOrder').lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name = '', description = '', sortOrder = 0 } = req.body;

    if (!name.trim()) {
      return res.status(422).json({ errors: { name: 'Name is required.' } });
    }

    const category = await Category.create({
      slug: slugify(name),
      name: name.trim(),
      description,
      sortOrder: parseInt(sortOrder, 10) || 0
    });

    res.status(201).json({ ok: true, category });
  } catch (err) {
    next(err);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const { name, description, sortOrder, isActive } = req.body;
    const update = {};

    if (name !== undefined) {
      update.name = name.trim();
      update.slug = slugify(name);
    }

    if (description !== undefined) update.description = description;
    if (sortOrder !== undefined) {
      update.sortOrder = parseInt(sortOrder, 10) || 0;
    }
    if (isActive !== undefined) {
      update.isActive = isActive === '1' || isActive === true;
    }

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      update,
      { returnDocument: 'after' }
    );

    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    res.json({ ok: true, category });
  } catch (err) {
    next(err);
  }
}

// Delete category safely
export async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const courseCount = await Course.countDocuments({
      category: category._id
    });

    if (courseCount > 0) {
      return res.status(409).json({
        error: `This category has ${courseCount} course(s). Remove or reassign those courses first.`
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.json({ ok: true, message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

export async function listCoursesAdmin(req, res, next) {
  try {
    const courses = await Course.find()
      .populate('category', 'name')
      .sort('sortOrder')
      .lean();

    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

export async function getCourseAdmin(req, res, next) {
  try {
    const course = req.params.id
      ? await Course.findById(req.params.id).lean()
      : null;

    if (req.params.id && !course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    const categories = await Category.find().sort('sortOrder').lean();

    res.json({ course, categories });
  } catch (err) {
    next(err);
  }
}

export async function createCourse(req, res, next) {
  try {
    const {
      categoryId = '',
      name = '',
      summary = '',
      details = '',
      sortOrder = 0
    } = req.body;

    if (!name.trim() || !categoryId) {
      return res.status(422).json({
        errors: { name: 'Name and category are required.' }
      });
    }

    const course = await Course.create({
      category: categoryId,
      slug: slugify(name),
      name: name.trim(),
      summary,
      details,
      sortOrder: parseInt(sortOrder, 10) || 0
    });

    res.status(201).json({ ok: true, course });
  } catch (err) {
    next(err);
  }
}

export async function updateCourse(req, res, next) {
  try {
    const {
      categoryId,
      name,
      summary,
      details,
      sortOrder,
      isActive
    } = req.body;

    const update = {};

    if (categoryId !== undefined) update.category = categoryId;

    if (name !== undefined) {
      update.name = name.trim();
      update.slug = slugify(name);
    }

    if (summary !== undefined) update.summary = summary;
    if (details !== undefined) update.details = details;

    if (sortOrder !== undefined) {
      update.sortOrder = parseInt(sortOrder, 10) || 0;
    }

    if (isActive !== undefined) {
      update.isActive = isActive === '1' || isActive === true;
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      update,
      { returnDocument: 'after' }
    );

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    res.json({ ok: true, course });
  } catch (err) {
    next(err);
  }
}

export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

import Gallery from '../models/Gallery.js';

export const getGalleryItems = async (req, res) => {
  try {
    const gallery = await Gallery.find().sort({ id: 1 });
    res.status(200).json(gallery);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch gallery items', error: error.message });
  }
};
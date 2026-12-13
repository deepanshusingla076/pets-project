import Pet from "../models/Pet.js";

function getDefaultPetImage(species = "") {
  const normalized = species.toLowerCase();
  const speciesImageMap = {
    dog: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600",
    cat: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=600",
    bird: "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&q=80&w=600",
    rabbit:
      "https://images.unsplash.com/photo-1535241749838-299277b6305f?auto=format&fit=crop&q=80&w=600",
    hamster:
      "https://images.unsplash.com/photo-1425082661705-1834bfd09dca?auto=format&fit=crop&q=80&w=600",
    fish: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&q=80&w=600",
    reptile:
      "https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&q=80&w=600",
  };

  return speciesImageMap[normalized] || "/image.png";
}

// @route   GET /api/pets
// @desc    Get all pets for the currently logged in user
export const getMyPets = async (req, res) => {
  try {
    const pets = await Pet.find({ owner: req.user.userId }).sort({
      createdAt: -1,
    });
    res.json(pets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error retrieving pets" });
  }
};

// @route   POST /api/pets
// @desc    Add a new pet
export const addPet = async (req, res) => {
  const {
    name,
    species,
    breed,
    age,
    healthStatus,
    imageUrl,
    weight,
    height,
    dietaryPreferences,
    vaccinationStatus,
    notes,
  } = req.body;

  if (!name || !species) {
    return res.status(400).json({ message: "Name and species are required" });
  }

  try {
    const newPet = new Pet({
      owner: req.user.userId,
      name,
      species,
      breed: breed || "Unknown",
      age: age || 0,
      healthStatus: healthStatus || "HEALTHY",
      imageUrl: imageUrl || getDefaultPetImage(species),
      weight: weight || null,
      height: height || null,
      dietaryPreferences: dietaryPreferences || "Standard diet",
      vaccinationStatus: vaccinationStatus || "PENDING",
      notes: notes || "",
    });

    const savedPet = await newPet.save();
    res.status(201).json(savedPet);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error creating pet" });
  }
};

// @route   PUT /api/pets/:id
// @desc    Update a pet
export const updatePet = async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ message: "Pet not found" });

    if (pet.owner.toString() !== req.user.userId) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const allowed = [
      "name",
      "species",
      "breed",
      "age",
      "healthStatus",
      "imageUrl",
      "weight",
      "height",
      "dietaryPreferences",
      "vaccinationStatus",
      "notes",
    ];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) pet[field] = req.body[field];
    });

    const updated = await pet.save();
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error updating pet" });
  }
};

// @route   DELETE /api/pets/:id
// @desc    Delete a pet
export const deletePet = async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ message: "Pet not found" });

    if (pet.owner.toString() !== req.user.userId) {
      return res.status(401).json({ message: "Not authorized" });
    }

    await pet.deleteOne();
    res.json({ message: "Pet removed" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error deleting pet" });
  }
};

// @route   POST /api/pets/upload-photo
// @desc    Upload a local JPG/JPEG photo for a pet
export const uploadPetPhoto = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No image file uploaded" });
  }
  res.status(201).json({
    imageUrl: `/uploads/${req.file.filename}`,
  });
};

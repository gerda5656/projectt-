import Dev from '../models/programuotojas.js'

const handleErrors = (err) => {
    let errors = {vardas: '', tech: '', laisvas: '', location: ''}
    if(err.message.includes('user validation failed')) {
        Object.values(err.errors).forEach(({properties}) => {
            errors[properties.path] = properties.message
        })
    }
    return errors
}

// Testavimui: Vilnius - http://localhost:3002/api/programuotojai/?lng=54.68916&lat=25.2798
export const prog_get = (req, res) => {
    const lng = parseFloat(req.query.lng)
    const lat = parseFloat(req.query.lat)

    console.log('Parsed Coordinates:', lng, lat)

    Dev.aggregate([
        {
            $geoNear: {
                near: {
                    type: 'Point',
                    coordinates: [lng, lat],
                },
                distanceField: 'distance',
                spherical: true,
                maxDistance: 100000, 
            },
        }, {
            $project: { vardas: 1, tech: 1, laisvas: 1, location: 1, distance: 1 }
            }
    ])
        .then(devs => {
            console.log('Found Developers:', devs)
            res.send(devs)
        })
        .catch(error => {
            console.error('Error:', error)
            res.status(500).send(error.message)
        })
}

export const prog_post = async (req, res) => {
    const {vardas, tech, laisvas, location} = req.body 
    try {
        const dev = await Dev.create({vardas, tech, laisvas, location})
        res.status(201).json(dev)
    } catch(err) {
        const errors = handleErrors(err)
        res.status(400).json({errors})
    }
}

export const prog_put = async (req, res) => {
  try {
    const updated = await Dev.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Programuotojas nerastas' });
    }

    const lng = parseFloat(req.query.lng);
    const lat = parseFloat(req.query.lat);

    if (isNaN(lng) || isNaN(lat)) {

      return res.json(updated);
    }

    const [withDistance] = await Dev.aggregate([
      {
        $geoNear: {
          near: { type: "Point", coordinates: [lng, lat] },
          distanceField: "distance",
          spherical: true,
        },
      },
      { $match: { _id: updated._id } }
    ]);

    res.json(withDistance || updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message });
  }
};



export const prog_delete = async (req, res) => {
    try {
        const deleted = await Dev.findByIdAndDelete(req.params.id)

        if (!deleted) {
            return res.status(404).json({ message: 'Programuotojas nerastas' })
        }

        res.json({ message: 'Programuotojas ištrintas' })
    } catch (err) {
        res.status(400).json({ message: err.message })
    }
}

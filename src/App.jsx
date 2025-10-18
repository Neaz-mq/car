import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";

function App() {
  const [car, setCar] = useState({ name: "", price: "", image: null });
  const [cars, setCars] = useState([]);
  const [preview, setPreview] = useState(null); // For image preview

  const fetchCars = async () => {
    const res = await axios.get("http://localhost:5000/api/cars");
    setCars(res.data);
  };

  useEffect(() => {
    fetchCars();
  }, []);

  // Handle file drop
  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setCar({ ...car, image: file });
      setPreview(URL.createObjectURL(file));
    }
  }, [car]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!car.image) return;

    const reader = new FileReader();
    reader.readAsDataURL(car.image);
    reader.onloadend = async () => {
      const imageBase64 = reader.result;

      await axios.post("http://localhost:5000/api/cars", {
        name: car.name,
        price: car.price,
        imageBase64,
      });

      setCar({ name: "", price: "", image: null });
      setPreview(null);
      fetchCars();
    };
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-10">
      <h1 className="text-4xl font-bold mb-8 text-blue-700">🚗 Car Showroom</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-3xl shadow-xl w-80 space-y-4 transition-transform transform hover:scale-105"
      >
        <input
          type="text"
          placeholder="Car Name"
          value={car.name}
          onChange={(e) => setCar({ ...car, name: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />
        <input
          type="text"
          placeholder="Price"
          value={car.price}
          onChange={(e) => setCar({ ...car, price: e.target.value })}
          className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
        />

        {/* Drag and Drop Zone */}
        <div
          {...getRootProps()}
          className={`w-full p-6 border-2 border-dashed rounded-xl text-center cursor-pointer transition-colors ${
            isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
          }`}
        >
          <input {...getInputProps()} />
          {isDragActive ? (
            <p className="text-gray-700">Drop the image here...</p>
          ) : (
            <p className="text-gray-500">
              Drag & drop an image here, or click to select
            </p>
          )}
          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="mt-4 w-full h-40 object-cover rounded-xl"
            />
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold shadow-md hover:bg-blue-700 transition-colors"
        >
          Add Car
        </button>
      </form>

      {/* Display Cars */}
      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-11/12">
        {cars.map((c) => (
          <div
            key={c._id}
            className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300 max-w-xs mx-auto"
          >
            <img
              src={c.image}
              alt={c.name}
              className="w-full h-40 object-cover"
            />
            <div className="p-4 flex flex-col items-center">
              <h2 className="text-lg font-semibold text-gray-800">{c.name}</h2>
              <p className="text-gray-600 mt-1">💰 {c.price}</p>
              <button className="mt-2 px-3 py-1 bg-blue-600 text-white rounded-full text-sm hover:bg-blue-700 transition-colors">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
